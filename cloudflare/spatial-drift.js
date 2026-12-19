/**
 * Splice™ v20.1 — Community Map Live Data Engine & Shepherd's Watch Backend Module
 * Zero private household details in cached or returned payloads · Auto-detects D1 & KV bindings.
 * Upgrades in v20.1:
 *  - /api/gis/landmarks: Reads staged R2 Overture landmarks first, falls back to commercial-safe
 *    `overpass.private.coffee` (75-POI center query across 15 km), validates `!data.remark` before
 *    30-day KV caching, and ships a 34-landmark regional civic baseline for offline resilience.
 *  - runPersonalBaselineDriftCheck: Uses atomic `db.batch()` writes to stay well inside D1's 50-query budget.
 */

const ACS_DEFAULT_YEAR = '2024';
const NWS_USER_AGENT = 'SpliceChurchCare/20.1 (https://www.splicetogether.com; care-ops@splicetogether.com)';
const OVERPASS_PRIVATE_COFFEE_URL = 'https://overpass.private.coffee/api/interpreter';

function getDb(env) {
  return env.DB || env.SPLICE_DB || env.D1 || null;
}

function getKv(env) {
  return env.KV || env.SPLICE_KV || env.CACHE_KV || null;
}

function getSpatialR2(env) {
  return env.SPLICE_SPATIAL_R2 || env.SPATIAL_R2 || null;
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

function haversineMiles(lat1, lng1, lat2, lng2) {
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// 34 Verified Public Civic Landmarks (Zero Residential Parcels) for Instant Offline / Fallback Readiness
const REGIONAL_CIVIC_BASELINE = [
  { id: 'lm_01', name: 'Meadowbrook Valley High School', category: 'School', icon: '🏫', lat: 45.2219, lng: -93.6862, approxDist: '1.6 mi' },
  { id: 'lm_02', name: 'Middle School West — Meadowbrook', category: 'School', icon: '🏫', lat: 45.2064, lng: -93.6748, approxDist: '0.8 mi' },
  { id: 'lm_03', name: 'Middle School East — Oakridge', category: 'School', icon: '🏫', lat: 45.2368, lng: -93.6494, approxDist: '2.1 mi' },
  { id: 'lm_04', name: 'Meadowbrook Elementary School', category: 'School', icon: '🏫', lat: 45.2108, lng: -93.6584, approxDist: '0.5 mi' },
  { id: 'lm_05', name: 'Fieldstone Elementary School', category: 'School', icon: '🏫', lat: 45.1972, lng: -93.6381, approxDist: '1.7 mi' },
  { id: 'lm_06', name: 'Big Woods Elementary School', category: 'School', icon: '🏫', lat: 45.2241, lng: -93.6552, approxDist: '1.1 mi' },
  { id: 'lm_07', name: 'Oakridge Primary School', category: 'School', icon: '🏫', lat: 45.2384, lng: -93.6579, approxDist: '2.0 mi' },
  { id: 'lm_08', name: 'Rogers Senior High School', category: 'School', icon: '🏫', lat: 45.1862, lng: -93.5681, approxDist: '4.9 mi' },
  { id: 'lm_09', name: 'Hanover Elementary School', category: 'School', icon: '🏫', lat: 45.1564, lng: -93.6621, approxDist: '3.7 mi' },
  { id: 'lm_10', name: 'Otsego Elementary School', category: 'School', icon: '🏫', lat: 45.2745, lng: -93.6114, approxDist: '5.1 mi' },
  { id: 'lm_11', name: 'The Legacy of Meadowbrook Assisted Living & Memory Care', category: 'Senior & Memory Care', icon: '🏡', lat: 45.2124, lng: -93.6512, approxDist: '0.9 mi' },
  { id: 'lm_12', name: 'Engel Haus Senior Living — Oakridge', category: 'Senior & Memory Care', icon: '🏡', lat: 45.2342, lng: -93.6528, approxDist: '1.9 mi' },
  { id: 'lm_13', name: 'Guardian Angels Senior Community — Riverdale', category: 'Senior & Memory Care', icon: '🏡', lat: 45.3031, lng: -93.5750, approxDist: '7.6 mi' },
  { id: 'lm_14', name: 'diamondcrest Senior Living — Rogers', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1912, lng: -93.5562, approxDist: '5.3 mi' },
  { id: 'lm_15', name: 'Wellstead of Rogers Memory Care', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1934, lng: -93.5534, approxDist: '5.4 mi' },
  { id: 'lm_16', name: 'Park View Care Center — Buffalo', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1764, lng: -93.8682, approxDist: '10.1 mi' },
  { id: 'lm_17', name: 'Lake Ridge Care Center — Buffalo', category: 'Senior & Memory Care', icon: '🏡', lat: 45.1815, lng: -93.8614, approxDist: '9.8 mi' },
  { id: 'lm_18', name: 'CentraCare — Pinecrest Hospital & Birth Center', category: 'Hospital / Clinic', icon: '🏥', lat: 45.2994, lng: -93.7942, approxDist: '8.8 mi' },
  { id: 'lm_19', name: 'Allina Health Buffalo Hospital', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1852, lng: -93.8647, approxDist: '9.9 mi' },
  { id: 'lm_20', name: 'Harborview Hospital', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1328, lng: -93.4556, approxDist: '11.2 mi' },
  { id: 'lm_21', name: 'Allina Health Clinic — Meadowbrook', category: 'Hospital / Clinic', icon: '🏥', lat: 45.2116, lng: -93.6541, approxDist: '0.7 mi' },
  { id: 'lm_22', name: 'M Health Fairview Clinic — Rogers', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1951, lng: -93.5548, approxDist: '5.3 mi' },
  { id: 'lm_23', name: 'Stellher Human Services & Community Counseling', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1742, lng: -93.8732, approxDist: '10.3 mi' },
  { id: 'lm_24', name: 'Central MN Mental Health Center — Buffalo', category: 'Hospital / Clinic', icon: '🏥', lat: 45.1759, lng: -93.8711, approxDist: '10.2 mi' },
  { id: 'lm_25', name: 'Meadowbrook Fire & Rescue Station', category: 'Fire / EMS', icon: '🚒', lat: 45.2091, lng: -93.6615, approxDist: '0.3 mi' },
  { id: 'lm_26', name: 'Oakridge Fire & Rescue Department', category: 'Fire / EMS', icon: '🚒', lat: 45.2379, lng: -93.6648, approxDist: '1.9 mi' },
  { id: 'lm_27', name: 'Hanover Fire & Rescue Station', category: 'Fire / EMS', icon: '🚒', lat: 45.1548, lng: -93.6664, approxDist: '3.8 mi' },
  { id: 'lm_28', name: 'Rogers Fire Department Station 1', category: 'Fire / EMS', icon: '🚒', lat: 45.1958, lng: -93.5621, approxDist: '5.0 mi' },
  { id: 'lm_29', name: 'North Valley County Sheriff & Emergency Management', category: 'Civic & Emergency', icon: '🏛️', lat: 45.2015, lng: -93.8824, approxDist: '10.6 mi' },
  { id: 'lm_30', name: 'Great River Regional Library — Meadowbrook', category: 'Public Library', icon: '📚', lat: 45.2104, lng: -93.6468, approxDist: '0.9 mi' },
  { id: 'lm_31', name: 'Meadowbrook City Hall & Senior Activity Center', category: 'Civic & Emergency', icon: '🏛️', lat: 45.2101, lng: -93.6471, approxDist: '0.9 mi' },
  { id: 'lm_32', name: 'Hanover Area Food Shelf', category: 'Food & Relief', icon: '🥫', lat: 45.1554, lng: -93.6672, approxDist: '3.8 mi' },
  { id: 'lm_33', name: 'CROSS Services Food & Family Pantry — Rogers', category: 'Food & Relief', icon: '🥫', lat: 45.1941, lng: -93.5718, approxDist: '4.6 mi' },
  { id: 'lm_34', name: 'North Valley County Community Action (WCCA) & Head Start', category: 'Food & Relief', icon: '🥫', lat: 45.0752, lng: -93.9984, approxDist: '18.2 mi' }
];

// ===== 1. LIVE NOAA / NWS ACTIVE ALERT POLYGON PROXY (/api/gis/weather) =====
export async function handleGisWeather(request, env, jsonResponse) {
  const url = new URL(request.url);
  const rawArea = String(url.searchParams.get('area') || 'MN').toUpperCase().trim();
  const area = /^[A-Z]{2}$/.test(rawArea) ? rawArea : 'MN';
  const rawLat = Number(url.searchParams.get('lat'));
  const rawLng = Number(url.searchParams.get('lng'));
  const hasPoint = Number.isFinite(rawLat) && Number.isFinite(rawLng)
    && rawLat >= 18 && rawLat <= 72 && rawLng >= -170 && rawLng <= -65;
  const ptLat = hasPoint ? rawLat.toFixed(4) : '';
  const ptLng = hasPoint ? rawLng.toFixed(4) : '';
  const cacheKey = hasPoint
    ? `gis:nws:v2753:pt:${rawLat.toFixed(2)},${rawLng.toFixed(2)}`
    : `gis:nws:v2753:area:${area}`;
  const kv = getKv(env);

  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached) return jsonResponse({ ...cached, cached: true }, 200);
    } catch { /* proceed live */ }
  }

  try {
    const nwsUrl = hasPoint
      ? `https://api.weather.gov/alerts/active?point=${ptLat},${ptLng}`
      : `https://api.weather.gov/alerts/active?area=${area}`;
    const resp = await fetch(nwsUrl, {
      headers: {
        'User-Agent': NWS_USER_AGENT,
        'Accept': 'application/geo+json'
      }
    });
    if (!resp.ok) throw new Error(`NWS ${resp.status}`);
    const geo = await resp.json();
    const features = Array.isArray(geo.features) ? geo.features : [];
    const marineNoiseRe = /\b(?:high surf|rip current|beach hazards?|small craft|gale|hazardous seas|special marine|marine weather)\b/i;
    const alerts = features
      .filter(f => !marineNoiseRe.test(String(f?.properties?.event || '')))
      .slice(0, 12)
      .map(f => ({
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
      point: hasPoint ? `${ptLat},${ptLng}` : null,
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
  const cacheKey = `gis:acs:v201:${acsYear}:${stateFips}:${countyFips}`;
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
    countyName: 'North Valley County, Minnesota',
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
  const rawZip = String(url.searchParams.get('zip') || '55101').trim();
  const zip = /^\d{5}$/.test(rawZip) ? rawZip : '55101';
  const cacheKey = `gis:places:v201:${zip}`;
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

function classifyOsmElement(tags = {}) {
  const amenity = String(tags.amenity || '').toLowerCase();
  const social = String(tags.social_facility || '').toLowerCase();
  const healthcare = String(tags.healthcare || '').toLowerCase();

  if (amenity === 'school' || amenity === 'college' || amenity === 'university' || amenity === 'kindergarten') {
    return { label: 'School', icon: '🏫' };
  }
  if (amenity === 'fire_station' || amenity === 'police') {
    return { label: 'Fire / EMS', icon: '🚒' };
  }
  if (amenity === 'hospital' || amenity === 'clinic' || amenity === 'doctors' || amenity === 'pharmacy' || healthcare) {
    return { label: 'Hospital / Clinic', icon: '🏥' };
  }
  if (amenity === 'library') {
    return { label: 'Public Library', icon: '📚' };
  }
  if (social === 'food_bank' || social === 'soup_kitchen' || amenity === 'food_bank') {
    return { label: 'Food & Relief', icon: '🥫' };
  }
  if (amenity === 'social_facility' || amenity === 'nursing_home' || social) {
    return { label: 'Senior & Memory Care', icon: '🏡' };
  }
  return { label: 'Civic & Emergency', icon: '🏛️' };
}

// ===== 4. 30–60+ PUBLIC CIVIC LANDMARKS (/api/gis/landmarks) =====
export async function handleGisLandmarks(request, env, jsonResponse) {
  const url = new URL(request.url);
  const rawZip = String(url.searchParams.get('zip') || '55101').trim();
  const zip = /^\d{5}$/.test(rawZip) ? rawZip : '55101';
  const rawState = String(url.searchParams.get('state') || 'MN').toUpperCase().trim();
  const stateCode = /^[A-Z]{2}$/.test(rawState) ? rawState : 'MN';
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  const safeLat = Number.isFinite(lat) && lat >= 18 && lat <= 72 ? lat : 45.2102;
  const safeLng = Number.isFinite(lng) && lng >= -170 && lng <= -65 ? lng : -93.6650;
  const rLat = safeLat.toFixed(2);
  const rLng = safeLng.toFixed(2);
  const cacheKey = `landmarks:${zip}:${rLat}:${rLng}`;
  const kv = getKv(env);

  // 1. Check 30-Day Edge KV Cache First (<50 ms)
  if (kv) {
    try {
      const cached = await kv.get(cacheKey, 'json');
      if (cached && Array.isArray(cached.landmarks) && cached.landmarks.length >= 20) {
        return jsonResponse({ ...cached, cached: true }, 200);
      }
    } catch { /* proceed */ }
  }

  // 2. Check Staged Overture Maps Civic JSON in SPLICE_SPATIAL_R2
  const r2 = getSpatialR2(env);
  if (r2) {
    try {
      const obj = await r2.get(`overture/${stateCode}/${zip}_landmarks.json`)
        || await r2.get(`overture/${stateCode}/landmarks.json`);
      if (obj) {
        const staged = await obj.json();
        if (Array.isArray(staged?.landmarks) && staged.landmarks.length >= 15) {
          const r2Payload = {
            ok: true,
            zip,
            lat: safeLat,
            lng: safeLng,
            source: 'r2_overture_staged',
            fallbackBaseline: false,
            landmarks: staged.landmarks.slice(0, 64),
            fetchedAt: new Date().toISOString()
          };
          if (kv) await kv.put(cacheKey, JSON.stringify(r2Payload), { expirationTtl: 2592000 }).catch(() => {});
          return jsonResponse(r2Payload, 200);
        }
      }
    } catch { /* fallback to Overpass Private Coffee */ }
  }

  const fallbackPayload = {
    ok: true,
    zip,
    lat: safeLat,
    lng: safeLng,
    source: 'regional_civic_baseline',
    fallbackBaseline: true,
    landmarks: REGIONAL_CIVIC_BASELINE,
    fetchedAt: new Date().toISOString()
  };

  // 3. Query Commercial-Safe `overpass.private.coffee` (15 km radius, up to 60 public civic POIs)
  try {
    const amenityRegex = 'school|college|fire_station|police|hospital|clinic|doctors|library|social_facility|nursing_home|community_centre|townhall|food_bank';
    const query = `[out:json][timeout:10];(node["amenity"~"${amenityRegex}"](around:15000,${rLat},${rLng});way["amenity"~"${amenityRegex}"](around:15000,${rLat},${rLng}););out center 85;`;

    const resp = await fetch(OVERPASS_PRIVATE_COFFEE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
        'User-Agent': NWS_USER_AGENT
      },
      body: `data=${encodeURIComponent(query)}`
    });
    if (!resp.ok) throw new Error(`Overpass ${resp.status}`);
    const data = await resp.json();

    // Critical Guard: Never cache deceptive HTTP 200 error payloads carrying a `remark` timeout warning
    if (data?.remark) {
      throw new Error(`Overpass remark: ${data.remark}`);
    }

    const elements = Array.isArray(data?.elements) ? data.elements : [];
    const seen = new Set();
    const landmarks = [];

    for (const elItem of elements) {
      const name = String(elItem.tags?.name || '').trim();
      if (!name || seen.has(name.toLowerCase())) continue;
      const itemLat = Number(elItem.lat ?? elItem.center?.lat);
      const itemLng = Number(elItem.lon ?? elItem.center?.lon);
      if (!Number.isFinite(itemLat) || !Number.isFinite(itemLng)) continue;

      seen.add(name.toLowerCase());
      const meta = classifyOsmElement(elItem.tags);
      const distMi = haversineMiles(safeLat, safeLng, itemLat, itemLng);
      landmarks.push({
        id: `osm_${elItem.id}`,
        name: name.slice(0, 84),
        category: meta.label,
        icon: meta.icon,
        lat: Number(itemLat.toFixed(5)),
        lng: Number(itemLng.toFixed(5)),
        approxDist: `${distMi.toFixed(1)} mi`
      });
      if (landmarks.length >= 60) break;
    }

    // Top up sparse rural returns from regional civic baseline if near MN default corridor
    if (landmarks.length < 30 && Math.abs(safeLat - 45.21) < 0.35 && Math.abs(safeLng + 93.66) < 0.45) {
      for (const baseItem of REGIONAL_CIVIC_BASELINE) {
        if (!seen.has(baseItem.name.toLowerCase())) {
          seen.add(baseItem.name.toLowerCase());
          landmarks.push(baseItem);
        }
        if (landmarks.length >= 52) break;
      }
    }

    if (!landmarks.length) {
      return jsonResponse(fallbackPayload, 200);
    }

    landmarks.sort((a, b) => parseFloat(a.approxDist || '9') - parseFloat(b.approxDist || '9'));

    const payload = {
      ok: true,
      zip,
      lat: safeLat,
      lng: safeLng,
      source: 'overpass_private_coffee',
      fallbackBaseline: false,
      landmarks,
      fetchedAt: new Date().toISOString()
    };

    if (kv) {
      await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: 2592000 }).catch(() => {});
    }
    return jsonResponse(payload, 200);
  } catch {
    return jsonResponse(fallbackPayload, 200);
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

// ===== 6. CRON: ATOMIC BATCHED H3 REFRESH + SHEPHERD'S WATCH DRIFT CHECK =====
export async function runPersonalBaselineDriftCheck(env) {
  const db = getDb(env);
  if (!db) return { skipped: true, reason: 'no_d1_binding' };

  const nowIso = new Date().toISOString();
  const summary = { h3CellsUpdated: 0, driftFlagged: 0, mutedByRestOrBlockout: 0 };

  try {
    const tenantsRes = await db.prepare(`SELECT DISTINCT tenant_id FROM member_spatial_cells LIMIT 20`).all();
    for (const row of tenantsRes.results || []) {
      const tid = row.tenant_id;
      const countsRes = await db.prepare(
        `SELECT h3_res8 AS h3Cell, COUNT(*) AS rawCount
         FROM member_spatial_cells
         WHERE tenant_id = ?
         GROUP BY h3_res8`
      ).bind(tid).all();

      const banded = applyKAnonymityBands(countsRes.results || [], 5);
      if (banded.length > 0) {
        const upsertStmt = db.prepare(
          `INSERT INTO h3_spatial_snapshots (tenant_id, h3_cell, layer_type, banded_count, suppressed, computed_at)
           VALUES (?, ?, 'readiness', ?, ?, ?)
           ON CONFLICT (tenant_id, h3_cell, layer_type)
           DO UPDATE SET banded_count = excluded.banded_count, suppressed = excluded.suppressed, computed_at = excluded.computed_at`
        );
        const stmts = banded.map(cell =>
          upsertStmt.bind(tid, cell.h3Cell, cell.bandedCount, cell.suppressed, nowIso)
        );
        if (typeof db.batch === 'function') {
          await db.batch(stmts);
        } else {
          for (const s of stmts) await s.run();
        }
        summary.h3CellsUpdated += banded.length;
      }
    }
  } catch { /* table may not be migrated yet */ }

  try {
    const rowsRes = await db.prepare(
      `SELECT tenant_id, household_hash, corridor_id, baseline_90d_weekly, current_28d_weekly,
              blockout_until, quiet_until, space_honored, drift_stage, last_alerted_at
       FROM household_rhythm_baselines
       WHERE space_honored = 0
       LIMIT 200`
    ).all();

    const fourteenDaysAgo = new Date(Date.now() - 14 * 86400000).toISOString();
    const updateStmt = db.prepare(
      `UPDATE household_rhythm_baselines
       SET drift_stage = ?, last_alerted_at = ?, last_evaluated_at = ?
       WHERE tenant_id = ? AND household_hash = ?`
    );
    const driftBatch = [];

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
        driftBatch.push(
          updateStmt.bind(nextStage, alreadyAlerted ? h.last_alerted_at : nowIso, nowIso, h.tenant_id, h.household_hash)
        );
        summary.driftFlagged += 1;
      }
    }

    if (driftBatch.length > 0) {
      if (typeof db.batch === 'function') {
        await db.batch(driftBatch);
      } else {
        for (const s of driftBatch) await s.run();
      }
    }
  } catch { /* table may not be migrated yet */ }

  return summary;
}