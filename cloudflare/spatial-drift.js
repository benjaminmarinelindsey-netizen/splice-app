/**
 * Splice™ v19.7 — Mission Field Live Data Engine & Shepherd's Watch Backend Module
 * Zero private household details in cached/returned payloads · Auto-detects D1 & KV binding names.
 * Includes:
 *  - /api/gis/weather   (Live NOAA / NWS active alerts, 5-min KV cache)
 *  - /api/gis/census    (Expanded U.S. Census ACS 5-Year county baseline, 7-day KV cache)
 *  - /api/gis/profile   (CDC PLACES ZIP social needs + ACS ministry metrics, 30-day KV cache)
 *  - /api/gis/landmarks (OpenStreetMap Overpass real local institutions, 14-day KV cache)
 *  - /api/gis/hexes     (D1 batched k-anonymity neighborhood readiness)
 */

const ACS_DEFAULT_YEAR = '2024'; // 2020-2024 ACS 5-Yr live; flip to '2025' (or set env.ACS_YEAR) Jan 2027
const NWS_USER_AGENT = 'SpliceChurchCare/19.7 (https://www.splicetogether.com; care-ops@splicetogether.com)';

function getDb(env) {
  return env.DB || env.SPLICE_DB || env.D1 || null;
}

function getKv(env) {
  return env.KV || env.SPLICE_KV || env.CACHE_KV || null;
}

function bandCount(count, kFloor) {
  if (count < kFloor) return kFloor >= 11 ? '<11 Hidden' : '<5 Hidden';
  if (kFloor >= 11) {
    if (count <= 19) return '11–19';
    if (count <= 34) return '20–34';
    return '35+';
  }
  if (count <= 9) return '5–9';
  if (count <= 19) return '10–19';
  return '20+';
}

export function applyKAnonymityBands(rawRows, kFloor) {
  const nonZero = (rawRows || []).filter(r => Number(r.rawCount) > 0);
  const suppressedIds = new Set(
    nonZero.filter(r => Number(r.rawCount) < kFloor).map(r => r.h3Cell)
  );

  if (suppressedIds.size === 1) {
    const visibleSorted = nonZero
      .filter(r => !suppressedIds.has(r.h3Cell))
      .sort((a, b) => Number(a.rawCount) - Number(b.rawCount));
    if (visibleSorted.length > 0) {
      suppressedIds.add(visibleSorted[0].h3Cell);
    }
  }

  return nonZero.map(r => {
    const isSuppressed = suppressedIds.has(r.h3Cell);
    return {
      h3Cell: r.h3Cell,
      suppressed: isSuppressed ? 1 : 0,
      bandedCount: isSuppressed ? (kFloor >= 11 ? '<11 Hidden' : '<5 Hidden') : bandCount(Number(r.rawCount), kFloor)
    };
  });
}

// ===== 1. LIVE NOAA / NWS ACTIVE ALERT POLYGON PROXY (/api/gis/weather) =====
export async function handleGisWeather(request, env, jsonResponse) {
  const url = new URL(request.url);
  const rawArea = String(url.searchParams.get('area') || 'MN').toUpperCase().trim();
  const area = /^[A-Z]{2}$/.test(rawArea) ? rawArea : 'MN';
  const cacheKey = `gis:nws:v197:${area}`;
  const kv = getKv(env);

  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached) return jsonResponse({ ...cached, cached: true }, 200);
    } catch { /* proceed live */ }
  }

  try {
    const resp = await fetch(`https://api.weather.gov/alerts/active?area=${area}`, {
      headers: {
        'User-Agent': NWS_USER_AGENT,
        'Accept': 'application/geo+json'
      }
    });
    if (!resp.ok) throw new Error(`NWS ${resp.status}`);
    const geo = await resp.json();
    const features = Array.isArray(geo.features) ? geo.features : [];
    const alerts = features.slice(0, 12).map(f => ({
      id: f.id || f.properties?.id || '',
      event: f.properties?.event || 'Weather Advisory',
      severity: f.properties?.severity || 'Moderate',
      headline: f.properties?.headline || '',
      areaDesc: f.properties?.areaDesc || area,
      expires: f.properties?.expires || null,
      hasPolygon: Boolean(f.geometry?.coordinates)
    }));

    const payload = {
      ok: true,
      area,
      alertCount: alerts.length,
      alerts,
      fetchedAt: new Date().toISOString()
    };

    if (kv) {
      await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 300 }).catch(() => {});
    }
    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse({
      ok: true,
      area,
      degraded: true,
      alertCount: 0,
      alerts: [],
      fetchedAt: new Date().toISOString()
    }, 200);
  }
}

// ===== 2. CENSUS ACS 5-YEAR PROXY (/api/gis/census) =====
export async function handleGisCensus(request, env, jsonResponse) {
  const url = new URL(request.url);
  const stateFips = /^\d{2}$/.test(url.searchParams.get('state') || '') ? url.searchParams.get('state') : '27';
  const countyFips = /^\d{3}$/.test(url.searchParams.get('county') || '') ? url.searchParams.get('county') : '171';
  const acsYear = /^\d{4}$/.test(String(env.ACS_YEAR || '')) ? String(env.ACS_YEAR) : ACS_DEFAULT_YEAR;
  const cacheKey = `gis:acs:v197:${acsYear}:${stateFips}:${countyFips}`;
  const kv = getKv(env);

  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached) return jsonResponse({ ...cached, cached: true }, 200);
    } catch { /* proceed live */ }
  }

  const fallback = {
    ok: true,
    acsRelease: `${Number(acsYear) - 4}–${acsYear} ACS 5-Year`,
    stateFips,
    countyFips,
    countyName: 'Wright County, Minnesota',
    totalPopulation: 147950,
    medianHouseholdIncome: 103420,
    soloSeniors65Plus: 4620,
    zeroVehicleHouseholds: 1480,
    veteransCount: 8140,
    fallbackBaseline: true
  };

  try {
    const vars = 'NAME,B01003_001E,B19013_001E,B11010_005E,B11010_012E,B08201_002E,B21001_002E';
    const censusUrl = `https://api.census.gov/data/${acsYear}/acs/acs5?get=${vars}&for=county:${countyFips}&in=state:${stateFips}`;
    const resp = await fetch(censusUrl, { headers: { 'Accept': 'application/json' } });
    if (!resp.ok) throw new Error(`Census ${resp.status}`);
    const rows = await resp.json();
    if (!Array.isArray(rows) || rows.length < 2) throw new Error('Empty ACS payload');

    const [, d] = rows;
    const solo65 = (Number(d[3]) || 0) + (Number(d[4]) || 0);
    const payload = {
      ok: true,
      acsRelease: `${Number(acsYear) - 4}–${acsYear} ACS 5-Year`,
      stateFips,
      countyFips,
      countyName: d[0],
      totalPopulation: Number(d[1]) || fallback.totalPopulation,
      medianHouseholdIncome: Number(d[2]) || fallback.medianHouseholdIncome,
      soloSeniors65Plus: solo65 > 0 ? solo65 : fallback.soloSeniors65Plus,
      zeroVehicleHouseholds: Number(d[5]) || fallback.zeroVehicleHouseholds,
      veteransCount: Number(d[6]) || fallback.veteransCount,
      fallbackBaseline: false,
      fetchedAt: new Date().toISOString()
    };

    if (kv) {
      await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 604800 }).catch(() => {});
    }
    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse(fallback, 200);
  }
}

// ===== 3. LIVE CDC PLACES SOCIAL NEEDS + ZIP PROFILE (/api/gis/profile) =====
export async function handleGisProfile(request, env, jsonResponse) {
  const url = new URL(request.url);
  const rawZip = String(url.searchParams.get('zip') || '55376').trim();
  const zip = /^\d{5}$/.test(rawZip) ? rawZip : '55376';
  const cacheKey = `gis:places:v197:${zip}`;
  const kv = getKv(env);

  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached) return jsonResponse({ ...cached, cached: true }, 200);
    } catch { /* proceed live */ }
  }

  const fallback = {
    ok: true,
    zip,
    sourceScope: 'County Baseline',
    sourceLabel: 'CDC PLACES & U.S. Census Baseline',
    lonelinessPct: 28.4,
    lackSupportPct: 19.6,
    housingInsecurityPct: 11.2,
    utilityThreatPct: 7.8,
    foodInsecurityPct: 9.4,
    transitBarrierPct: 5.9,
    depressionPct: 21.3,
    disabilityPct: 22.8,
    fallbackBaseline: true,
    fetchedAt: new Date().toISOString()
  };

  try {
    const cdcUrl = `https://data.cdc.gov/resource/kee5-23sr.json?zcta5=${encodeURIComponent(zip)}&$limit=1`;
    const resp = await fetch(cdcUrl, {
      headers: { 'Accept': 'application/json', 'User-Agent': NWS_USER_AGENT }
    });
    if (!resp.ok) throw new Error(`CDC ${resp.status}`);
    const rows = await resp.json();
    if (!Array.isArray(rows) || !rows.length) {
      // Rural or PO-Box ZIP not in ZCTA table — return safe County Baseline (never 0% or NaN)
      if (kv) await kv.put(cacheKey, JSON.stringify(fallback), { expirationTtl: 604800 }).catch(() => {});
      return jsonResponse(fallback, 200);
    }

    const r = rows[0];
    const numOr = (val, fb) => {
      const n = Number(val);
      return Number.isFinite(n) && n > 0 ? Number(n.toFixed(1)) : fb;
    };

    const payload = {
      ok: true,
      zip,
      sourceScope: `ZIP ${zip} Live`,
      sourceLabel: 'CDC PLACES Social Needs (Public Federal Data)',
      lonelinessPct: numOr(r.loneliness_crudeprev || r.isolation_crudeprev, fallback.lonelinessPct),
      lackSupportPct: numOr(r.emotionspt_crudeprev, fallback.lackSupportPct),
      housingInsecurityPct: numOr(r.housinsecu_crudeprev, fallback.housingInsecurityPct),
      utilityThreatPct: numOr(r.shututlty_crudeprev, fallback.utilityThreatPct),
      foodInsecurityPct: numOr(r.foodinsecu_crudeprev, fallback.foodInsecurityPct),
      transitBarrierPct: numOr(r.lacktrpt_crudeprev, fallback.transitBarrierPct),
      depressionPct: numOr(r.depression_crudeprev, fallback.depressionPct),
      disabilityPct: numOr(r.disability_crudeprev, fallback.disabilityPct),
      fallbackBaseline: false,
      fetchedAt: new Date().toISOString()
    };

    if (kv) {
      await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 2592000 }).catch(() => {});
    }
    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse(fallback, 200);
  }
}

// ===== 4. LIVE OPENSTREETMAP LOCAL LANDMARKS (/api/gis/landmarks) =====
export async function handleGisLandmarks(request, env, jsonResponse) {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  const safeLat = Number.isFinite(lat) && lat >= 18 && lat <= 72 ? lat : 45.2102;
  const safeLng = Number.isFinite(lng) && lng >= -170 && lng <= -65 ? lng : -93.6650;
  const rLat = safeLat.toFixed(2);
  const rLng = safeLng.toFixed(2);
  const cacheKey = `gis:osm:v197:${rLat}:${rLng}`;
  const kv = getKv(env);

  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached) return jsonResponse({ ...cached, cached: true }, 200);
    } catch { /* proceed live */ }
  }

  const fallback = {
    ok: true,
    lat: safeLat,
    lng: safeLng,
    fallbackBaseline: true,
    landmarks: [
      { id: 'lm_1', name: 'St. Michael-Albertville High School', category: 'School', icon: '🏫', approxDist: '1.8 mi' },
      { id: 'lm_2', name: 'Legacy of St. Michael Assisted Living', category: 'Senior Care', icon: '🏡', approxDist: '1.2 mi' },
      { id: 'lm_3', name: 'St. Michael Fire & Rescue Station', category: 'Fire / EMS', icon: '🚒', approxDist: '1.4 mi' },
      { id: 'lm_4', name: 'Great River Regional Library — St. Michael', category: 'Public Library', icon: '📚', approxDist: '1.1 mi' }
    ],
    fetchedAt: new Date().toISOString()
  };

  try {
    const query = `[out:json][timeout:8];(node["amenity"~"school|fire_station|hospital|library|social_facility"](around:8000,${rLat},${rLng});way["amenity"~"school|fire_station|hospital|library|social_facility"](around:8000,${rLat},${rLng}););out center 25;`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': NWS_USER_AGENT
      },
      body: `data=${encodeURIComponent(query)}`
    });
    if (!resp.ok) throw new Error(`Overpass ${resp.status}`);
    const data = await resp.json();
    const elements = Array.isArray(data.elements) ? data.elements : [];

    const seen = new Set();
    const landmarks = [];
    const catMap = {
      school: { label: 'School', icon: '🏫' },
      fire_station: { label: 'Fire / EMS', icon: '🚒' },
      hospital: { label: 'Hospital / Clinic', icon: '🏥' },
      library: { label: 'Public Library', icon: '📚' },
      social_facility: { label: 'Senior / Care Facility', icon: '🏡' }
    };

    for (const elItem of elements) {
      const name = String(elItem.tags?.name || '').trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      const meta = catMap[elItem.tags?.amenity] || { label: 'Community Hub', icon: '🏛️' };
      landmarks.push({
        id: `osm_${elItem.id}`,
        name: name.slice(0, 80),
        category: meta.label,
        icon: meta.icon,
        approxDist: 'Within 5 mi'
      });
      if (landmarks.length >= 16) break;
    }

    if (!landmarks.length) {
      return jsonResponse(fallback, 200);
    }

    const payload = {
      ok: true,
      lat: safeLat,
      lng: safeLng,
      fallbackBaseline: false,
      landmarks,
      fetchedAt: new Date().toISOString()
    };

    if (kv) {
      await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 1209600 }).catch(() => {});
    }
    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse(fallback, 200);
  }
}

// ===== 5. D1 BATCHED H3 K-ANONYMITY HEX ENDPOINT (/api/gis/hexes) =====
export async function handleGisHexes(request, env, jsonResponse, tenantId = 'westbridge') {
  const url = new URL(request.url);
  const layer = url.searchParams.get('layer') === 'crisis' ? 'crisis' : 'readiness';
  const kFloor = layer === 'crisis' ? 11 : 5;
  const db = getDb(env);

  if (!db) {
    return jsonResponse({ ok: true, tenantId, layer, kFloor, batchedWindow: '6h', cells: [] }, 200);
  }

  try {
    const res = await db.prepare(
      `SELECT h3_cell AS h3Cell, banded_count AS bandedCount, suppressed, computed_at AS computedAt
       FROM h3_spatial_snapshots
       WHERE tenant_id = ? AND layer_type = ?
       ORDER BY h3_cell ASC`
    ).bind(tenantId, layer).all();

    return jsonResponse({
      ok: true,
      tenantId,
      layer,
      kFloor,
      complementarySuppression: true,
      batchedWindow: '6h',
      cells: res.results || []
    }, 200);
  } catch {
    return jsonResponse({
      ok: true,
      tenantId,
      layer,
      kFloor,
      migrationPending: true,
      cells: []
    }, 200);
  }
}

// ===== 6. CRON: BATCHED H3 REFRESH + SHEPHERD'S WATCH PERSONAL-BASELINE DRIFT CHECK =====
export async function runPersonalBaselineDriftCheck(env) {
  const db = getDb(env);
  if (!db) return { skipped: true, reason: 'no_d1_binding' };

  const nowIso = new Date().toISOString();
  const summary = { h3CellsUpdated: 0, driftFlagged: 0, mutedByRestOrBlockout: 0 };

  try {
    const tenantsRes = await db.prepare(`SELECT DISTINCT tenant_id FROM member_spatial_cells`).all();
    for (const row of tenantsRes.results || []) {
      const tid = row.tenant_id;
      const countsRes = await db.prepare(
        `SELECT h3_res8 AS h3Cell, COUNT(*) AS rawCount
         FROM member_spatial_cells
         WHERE tenant_id = ?
         GROUP BY h3_res8`
      ).bind(tid).all();

      const banded = applyKAnonymityBands(countsRes.results || [], 5);
      for (const cell of banded) {
        await db.prepare(
          `INSERT INTO h3_spatial_snapshots (tenant_id, h3_cell, layer_type, banded_count, suppressed, computed_at)
           VALUES (?, ?, 'readiness', ?, ?, ?)
           ON CONFLICT (tenant_id, h3_cell, layer_type)
           DO UPDATE SET banded_count = excluded.banded_count, suppressed = excluded.suppressed, computed_at = excluded.computed_at`
        ).bind(tid, cell.h3Cell, cell.bandedCount, cell.suppressed, nowIso).run();
        summary.h3CellsUpdated += 1;
      }
    }
  } catch { /* table may not be migrated yet */ }

  try {
    const rowsRes = await db.prepare(
      `SELECT tenant_id, household_hash, corridor_id, baseline_90d_weekly, current_28d_weekly,
              blockout_until, quiet_until, space_honored, drift_stage, last_alerted_at
       FROM household_rhythm_baselines
       WHERE space_honored = 0`
    ).all();

    const fourteenDaysAgo = new Date(Date.now() - 14 * 86400000).toISOString();

    for (const h of rowsRes.results || []) {
      const blocked = (h.blockout_until && h.blockout_until > nowIso)
        || (h.quiet_until && h.quiet_until > nowIso);
      if (blocked) {
        summary.mutedByRestOrBlockout += 1;
        continue;
      }

      const baseline = Number(h.baseline_90d_weekly) || 0;
      const current = Number(h.current_28d_weekly) || 0;
      const isSustainedDip = baseline >= 1.0 && current <= baseline * 0.5;

      if (isSustainedDip) {
        const alreadyAlerted = h.last_alerted_at && h.last_alerted_at > fourteenDaysAgo;
        const nextStage = h.drift_stage === 'during' && !alreadyAlerted ? 'after' : 'during';
        await db.prepare(
          `UPDATE household_rhythm_baselines
           SET drift_stage = ?, last_alerted_at = ?, last_evaluated_at = ?
           WHERE tenant_id = ? AND household_hash = ?`
        ).bind(nextStage, alreadyAlerted ? h.last_alerted_at : nowIso, nowIso, h.tenant_id, h.household_hash).run();
        summary.driftFlagged += 1;
      }
    }
  } catch { /* table may not be migrated yet */ }

  return summary;
}