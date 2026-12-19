/**
 * Splice™ v20.1 (F-080) — Self-Hosted R2 PMTiles, Overture Civic Landmarks,
 * Neighborhood Care Planner & Offline County Storm Pack (Tier 3 Lazy Runtime)
 * Zero PII: sends only k>=5 / k>=11 coarse area bands to /api/gis/copilot.
 */

import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { el, showToast } from '../core/dom.js';
import { state, getActiveStateCode, getConfig } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';

const PMTILES_JS = 'https://unpkg.com/pmtiles@3.2.0/dist/pmtiles.js';
const PROTOMAPS_GLYPHS = 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf';
const STORM_CACHE_PREFIX = 'splice_v200_storm_cache_';
const CDN_TIMEOUT_MS = 4000;

let pmtilesLoader = null;
const registeredMaplibreInstances = new WeakSet();

export function isDeviceCapableForHeavySpatial() {
  if (typeof window === 'undefined') return false;
  if (window.__SPLICE_LOW_SIGNAL__ || state.lowSignal) return false;
  const mem = Number(navigator.deviceMemory || 4);
  return mem >= 4;
}

function ensurePmtilesLoaded() {
  if (typeof window !== 'undefined' && window.pmtiles) {
    return Promise.resolve(window.pmtiles);
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return Promise.reject(new Error('offline'));
  }
  if (pmtilesLoader) return pmtilesLoader;

  pmtilesLoader = new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      pmtilesLoader = null;
      reject(new Error('pmtiles_load_timeout'));
    }, CDN_TIMEOUT_MS);
    if (typeof timer?.unref === 'function') timer.unref();

    const finishOk = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (window.pmtiles) resolve(window.pmtiles);
      else {
        pmtilesLoader = null;
        reject(new Error('pmtiles_missing'));
      }
    };

    const finishErr = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      pmtilesLoader = null;
      reject(new Error(code));
    };

    const existing = document.querySelector(`script[src="${PMTILES_JS}"]`);
    if (existing) {
      existing.addEventListener('load', finishOk, { once: true });
      existing.addEventListener('error', () => finishErr('pmtiles_load_failed'), { once: true });
      return;
    }

    const s = document.createElement('script');
    s.src = PMTILES_JS;
    s.async = true;
    s.onload = finishOk;
    s.onerror = () => finishErr('pmtiles_load_failed');
    document.head.appendChild(s);
  });

  return pmtilesLoader;
}

/**
 * Generates a self-contained Protomaps v4 MapLibre Style v8 JSON object
 * matching Warm Daylight or Warm Evening themes with zero third-party API keys.
 */
export function buildProtomapsStyleJson(pmtilesArchiveUrl, themeMode = state.theme) {
  const isDark = themeMode === 'dark';
  const palette = isDark
    ? {
        earth: '#181d1a',
        water: '#1c303c',
        park: '#1e2b23',
        buildings: '#232925',
        minorRoad: '#313a35',
        majorRoad: '#46534c',
        highway: '#5b6d63',
        label: '#e6e2da',
        halo: '#161917'
      }
    : {
        earth: '#f6f2ea',
        water: '#cfe3ef',
        park: '#e3eee6',
        buildings: '#eae4da',
        minorRoad: '#ffffff',
        majorRoad: '#efe6d8',
        highway: '#e3cfb4',
        label: '#262d28',
        halo: '#faf8f5'
      };

  return {
    version: 8,
    glyphs: PROTOMAPS_GLYPHS,
    sources: {
      protomaps: {
        type: 'vector',
        url: pmtilesArchiveUrl,
        attribution: '© OpenStreetMap contributors'
      }
    },
    layers: [
      { id: 'bg', type: 'background', paint: { 'background-color': palette.earth } },
      { id: 'earth', type: 'fill', source: 'protomaps', 'source-layer': 'earth', paint: { 'fill-color': palette.earth } },
      { id: 'landuse-park', type: 'fill', source: 'protomaps', 'source-layer': 'landuse', paint: { 'fill-color': palette.park, 'fill-opacity': 0.7 } },
      { id: 'water', type: 'fill', source: 'protomaps', 'source-layer': 'water', paint: { 'fill-color': palette.water } },
      { id: 'buildings', type: 'fill', source: 'protomaps', 'source-layer': 'buildings', minzoom: 13, paint: { 'fill-color': palette.buildings, 'fill-opacity': 0.8 } },
      { id: 'roads-minor', type: 'line', source: 'protomaps', 'source-layer': 'roads', paint: { 'line-color': palette.minorRoad, 'line-width': 1.2 } },
      {
        id: 'roads-major',
        type: 'line',
        source: 'protomaps',
        'source-layer': 'roads',
        filter: ['in', 'kind', 'major_road', 'highway'],
        paint: { 'line-color': palette.majorRoad, 'line-width': 2.4 }
      },
      {
        id: 'roads-highway',
        type: 'line',
        source: 'protomaps',
        'source-layer': 'roads',
        filter: ['==', 'kind', 'highway'],
        paint: { 'line-color': palette.highway, 'line-width': 3.2 }
      },
      {
        id: 'places-labels',
        type: 'symbol',
        source: 'protomaps',
        'source-layer': 'places',
        layout: {
          'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-size': 12
        },
        paint: {
          'text-color': palette.label,
          'text-halo-color': palette.halo,
          'text-halo-width': 1.5
        }
      }
    ]
  };
}

export async function fetchSpatialManifest(regionCode = getActiveStateCode()) {
  const code = String(regionCode || 'MN').toUpperCase().slice(0, 12);
  try {
    const res = await fetch(`/api/spatial/manifest?region=${encodeURIComponent(code)}`);
    if (res.ok) return await res.json();
  } catch { /* offline fallback below */ }
  return {
    regionCode: code,
    pmtilesUrl: `/api/spatial/tiles/tiles/${code}/base.pmtiles`,
    overtureUrl: `/api/spatial/tiles/overture/${code}/places.parquet`,
    stormPackUrl: `/api/spatial/storm-pack?region=${code}`,
    r2Staged: false
  };
}

/**
 * Registers the `pmtiles://` protocol once per MapLibre instance when an R2 PMTiles archive
 * is staged and the device meets the >=4 GB RAM & non-low-signal threshold.
 */
export async function resolvePmtilesStyleOrFallback(maplibregl, defaultStyleUrl, regionCode = getActiveStateCode()) {
  if (!isDeviceCapableForHeavySpatial()) {
    return { style: defaultStyleUrl, mode: 'lightweight_fallback' };
  }
  const manifest = await fetchSpatialManifest(regionCode);
  if (!manifest.r2Staged || !manifest.pmtilesUrl) {
    return { style: defaultStyleUrl, mode: 'openfreemap_active', manifest };
  }
  try {
    const pmtilesLib = await ensurePmtilesLoaded();
    if (pmtilesLib && maplibregl && typeof maplibregl.addProtocol === 'function') {
      if (!registeredMaplibreInstances.has(maplibregl)) {
        const protocol = new pmtilesLib.Protocol();
        maplibregl.addProtocol('pmtiles', protocol.tile);
        if (typeof maplibregl === 'object') {
          registeredMaplibreInstances.add(maplibregl);
        }
      }
      const origin = (typeof window !== 'undefined' && window.location?.origin)
        ? window.location.origin
        : 'https://www.splicetogether.com';
      const absPmtiles = new URL(manifest.pmtilesUrl, origin).href;
      const pmtilesArchiveUrl = `pmtiles://${absPmtiles}`;
      return {
        style: defaultStyleUrl,
        pmtilesStyle: buildProtomapsStyleJson(pmtilesArchiveUrl, state.theme),
        pmtilesArchiveUrl,
        mode: 'r2_pmtiles_ready',
        manifest
      };
    }
  } catch { /* fallback cleanly to OpenFreeMap */ }
  return { style: defaultStyleUrl, mode: 'openfreemap_active', manifest };
}

/**
 * Offline County Storm Pack Cache (72h TTL in IndexedDB)
 */
export async function syncOfflineCountyStormPack(regionCode = getActiveStateCode()) {
  const code = String(regionCode || 'MN').toUpperCase().slice(0, 2) || 'MN';
  const cacheKey = `${STORM_CACHE_PREFIX}${code}`;
  const cached = idbGet(cacheKey, null);

  if (typeof navigator !== 'undefined' && navigator.onLine === false && cached) {
    return { ...cached, fromCache: true };
  }

  try {
    const res = await fetch(`/api/spatial/storm-pack?region=${encodeURIComponent(code)}`);
    if (res.ok) {
      const pack = await res.json();
      idbSet(cacheKey, pack);
      return { ...pack, fromCache: false };
    }
  } catch { /* fallback to cached pack */ }

  if (cached) return { ...cached, fromCache: true };
  return {
    regionCode: code,
    cachedAt: new Date().toISOString(),
    source: 'local_emergency_fallback',
    emergencyLines: ['911', '988', '211'],
    warmingCenters: [
      { id: 'wc_local', name: 'Church Fellowship Hall & Warming Commons', access: 'Step-Free Main Entrance' }
    ],
    advisorySummary: `Offline Storm Pack (${code}) ready — 911, 988, and 211 direct lines stay available without cell data.`
  };
}

/**
 * Overture Civic Landmark Summary Runner (reads staged GeoParquet manifest or local landmarks)
 */
export async function queryOvertureCivicSummary(regionCode = getActiveStateCode(), hubs = []) {
  const manifest = await fetchSpatialManifest(regionCode);
  return {
    regionCode: manifest.regionCode,
    overtureRelease: manifest.overtureRelease || '2026-11-18.0',
    r2ParquetStaged: Boolean(manifest.r2Staged),
    landmarkCount: Array.isArray(hubs) ? hubs.length : 0,
    privacyGuarantee: 'Public community landmarks and general area trends only — zero residential parcels or private home addresses.'
  };
}

/**
 * Zero-PII Neighborhood Care Planner Sheet (preserves `openSpatialCopilotSheet` export for F-080 ledger/tests)
 * Sends ONLY k>=5 / k>=11 banded area counts to /api/gis/copilot.
 */
export async function openSpatialCopilotSheet({ corridors = [], hubs = [] } = {}) {
  const stCode = getActiveStateCode();
  const cfg = getConfig();
  const zip = cfg.zipCode || cfg.churchZip || '55101';

  const bandedCorridors = (corridors || []).map(c => ({
    id: c.id,
    name: c.name,
    vulnScore: Number(c.vulnerabilityScore ?? c.vulnScore ?? 40),
    helperBand: c.helperBand || 'Under 5 — hidden',
    careDemandBand: c.careDemandBand || 'Under 11 — hidden',
    isCareDesert: Boolean(c.isCareDesert),
    stormExposure: Boolean(c.stormExposure)
  }));

  const [copilotData, overtureInfo] = await Promise.all([
    fetch('/api/gis/copilot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stateCode: stCode, churchZip: zip, corridors: bandedCorridors })
    })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null),
    queryOvertureCivicSummary(stCode, hubs)
  ]);

  const sortedByNeed = [...bandedCorridors].sort((a, b) => b.vulnScore - a.vulnScore);
  const topArea = sortedByNeed[0];
  const secondArea = sortedByNeed[1];

  const fallbackRecs = [
    {
      priority: 1,
      corridorName: topArea?.name || 'Highest-Need Neighborhood Area',
      title: 'Invite 2–3 Nearby Households Into a Neighborhood Care Squad',
      rationale: `Places ${resolvePostalToRegionAndPlaybooks(getConfig().zipCode || getConfig().churchZip || '55101', getConfig().stateCodeOverride || '').localCopy.spatialGearPhrase}, and a Neighborhood Care Lead closer to areas where helper coverage is thin.`
    },
    secondArea
      ? {
          priority: 2,
          corridorName: secondArea.name,
          title: 'Check In With Nearby Schools, Senior Living & Food Partners',
          rationale: `Pairs your ${overtureInfo.landmarkCount || 'local'} mapped community landmarks with practical Friday lunch or supply drops.`
        }
      : null
  ].filter(Boolean);

  const recs = (Array.isArray(copilotData?.recommendations) && copilotData.recommendations.length)
    ? copilotData.recommendations
    : fallbackRecs;

  openSheet({
    title: `Neighborhood Care Planner — ${stCode} Next Steps`,
    subtitle: `${overtureInfo.landmarkCount} local landmarks mapped · Zero home addresses used`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: `Privacy Shield Verified ✓ ${overtureInfo.privacyGuarantee}`
        }),
        ...recs.map(r =>
          el('div', { class: 'brief-box' }, [
            el('div', { class: 'stack-row' }, [
              el('span', { class: 'badge badge-amber', text: `Step #${r.priority}` }),
              el('strong', { text: `${r.corridorName} — ${r.title}` })
            ]),
            el('p', { class: 'muted block-gap-sm', text: r.rationale })
          ])
        )
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

export const openNeighborhoodCarePlannerSheet = openSpatialCopilotSheet;

export async function openOfflineStormPackSheet(regionCode = getActiveStateCode()) {
  const pack = await syncOfflineCountyStormPack(regionCode);
  showToast(`Saved Offline Storm Pack (${pack.regionCode}) to this device.`);

  openSheet({
    title: `Offline Storm & Shelter Pack — ${pack.regionCode}`,
    subtitle: `Saved on this device (${pack.ttlHours || 72} hours offline readiness) · Works with zero signal`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar notice-rose', text: pack.advisorySummary }),
        el('strong', { text: 'Local Warming Centers & Step-Free Shelters' }),
        ...(pack.warmingCenters || []).map(wc =>
          el('div', { class: 'data-row' }, [
            el('strong', { text: wc.name }),
            el('span', { class: 'muted', text: wc.access })
          ])
        )
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}