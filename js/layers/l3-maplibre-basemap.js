/**
 * Splice™ v20.1 — Live Community Street Map (MapLibre GL JS + R2 PMTiles / OpenFreeMap)
 * Zero API keys, zero private home pins, zero innerHTML, 4-second CDN circuit-breaker
 * to the local SVG Offline Area Map, and live `updateHubs()` landmark streaming.
 */

import { el } from '../core/dom.js';
import { getConfig, getActiveStateCode, deriveStateFromZip, getRepresentativeCoordsForState } from '../core/state.js';
import { encodePlusCode } from '../core/bus.js';

const MAPLIBRE_JS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const CDN_TIMEOUT_MS = 4000;

let loaderPromise = null;

function ensureMapLibreLoaded() {
  if (typeof window !== 'undefined' && window.maplibregl) {
    return Promise.resolve(window.maplibregl);
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return Promise.reject(new Error('offline'));
  }
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      loaderPromise = null;
      reject(new Error('maplibre_load_timeout'));
    }, CDN_TIMEOUT_MS);
    if (typeof timer?.unref === 'function') timer.unref();

    const finishOk = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (window.maplibregl) resolve(window.maplibregl);
      else {
        loaderPromise = null;
        reject(new Error('maplibre_missing'));
      }
    };

    const finishErr = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      loaderPromise = null;
      reject(new Error(code));
    };

    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = MAPLIBRE_CSS;
      document.head.appendChild(link);
    }

    const existing = document.querySelector(`script[src="${MAPLIBRE_JS}"]`);
    if (existing) {
      existing.addEventListener('load', finishOk, { once: true });
      existing.addEventListener('error', () => finishErr('maplibre_load_failed'), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = MAPLIBRE_JS;
    script.async = true;
    script.onload = finishOk;
    script.onerror = () => finishErr('maplibre_load_failed');
    document.head.appendChild(script);
  });

  return loaderPromise;
}

function makeCirclePolygon(lng, lat, radiusMiles, steps = 48) {
  const coords = [];
  const km = Number(radiusMiles || 5) * 1.60934;
  const distLat = km / 110.574;
  const distLng = km / (111.320 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= steps; i++) {
    const theta = (i / steps) * (2 * Math.PI);
    coords.push([lng + distLng * Math.cos(theta), lat + distLat * Math.sin(theta)]);
  }
  return coords;
}

function makeHexPolygon(lng, lat, radiusMiles = 1.6) {
  return makeCirclePolygon(lng, lat, radiusMiles, 6);
}

function classifyHubKind(category = '') {
  const c = String(category || '').toLowerCase();
  if (/hospital|clinic|medical|urgent|pharmacy|health/.test(c)) return 'medical';
  if (/senior|memory|assisted|nursing|elder/.test(c)) return 'senior';
  if (/school|elementary|middle|high|college|youth/.test(c)) return 'school';
  if (/food|pantry|shelf|meal|relief|shelter|warming/.test(c)) return 'relief';
  return 'civic';
}

function buildHubFeatureCollection(center, hubs = []) {
  const [cLng, cLat] = center;
  const total = Math.max(1, hubs.length);
  const features = (hubs || []).map((h, idx) => {
    const ringStep = 0.018 + (idx % 4) * 0.014;
    const angle = ((idx + 0.5) / total) * Math.PI * 2;
    const lat = Number.isFinite(Number(h.lat)) && Number(h.lat) !== 0
      ? Number(h.lat)
      : (cLat + Math.sin(angle) * ringStep);
    const lng = Number.isFinite(Number(h.lng)) && Number(h.lng) !== 0
      ? Number(h.lng)
      : (cLng + Math.cos(angle) * (ringStep * 1.35));
    const category = h.category || h.type || 'Community Landmark';
    return {
      type: 'Feature',
      properties: {
        id: h.id || `hub_${idx}`,
        name: h.name || h.label || `Community Landmark ${idx + 1}`,
        category,
        kind: classifyHubKind(category),
        statusLabel: h.statusLabel || h.note || 'Public community landmark',
        plusCode: encodePlusCode(lat, lng)
      },
      geometry: { type: 'Point', coordinates: [lng, lat] }
    };
  });
  return { type: 'FeatureCollection', features };
}

function buildGeoJsonData(center, corridors, hubs, ringMiles, vulnFloor) {
  const [cLng, cLat] = center;

  const corridorFeatures = (corridors || []).map((c, idx) => {
    const angle = (idx / Math.max(1, corridors.length)) * Math.PI * 2;
    const lat = Number(c.lat) || (cLat + Math.sin(angle) * 0.045);
    const lng = Number(c.lng) || (cLng + Math.cos(angle) * 0.065);
    const vuln = Number(c.vulnScore ?? c.vulnerabilityScore ?? c.vulnerability ?? 40);
    return {
      type: 'Feature',
      properties: {
        id: c.id || `cor_${idx}`,
        name: c.name || c.label || `Neighborhood Area ${idx + 1}`,
        vuln,
        helperBand: c.helperBand || (Number(c.helpers || c.helperCount || 0) >= 5 ? '5+ helpers nearby' : 'Under 5 helpers'),
        plusCode: encodePlusCode(lat, lng),
        visible: vuln >= Number(vulnFloor || 0) ? 1 : 0
      },
      geometry: {
        type: 'Polygon',
        coordinates: [makeHexPolygon(lng, lat, 1.8)]
      }
    };
  });

  const ringFeatures = (ringMiles || [5, 10, 15]).map(miles => ({
    type: 'Feature',
    properties: { label: `${miles} mi` },
    geometry: {
      type: 'Polygon',
      coordinates: [makeCirclePolygon(cLng, cLat, miles)]
    }
  }));

  return {
    corridors: { type: 'FeatureCollection', features: corridorFeatures },
    hubs: buildHubFeatureCollection(center, hubs),
    rings: { type: 'FeatureCollection', features: ringFeatures }
  };
}

/**
 * Mounts a live MapLibre GL JS Street map inside `hostEl`, enhanced with lazy-loaded
 * v20.1 R2 PMTiles, Offline County Storm Pack & Zero-PII Neighborhood Care Planner.
 */
export function mountTacticalStreetMap({
  hostEl,
  corridors = [],
  hubs = [],
  rings = [8, 15, 25],
  layers = { hubs: true, demographics: true, isochrones: true },
  vulnFloor = 0,
  onFallback
}) {
  const cfg = getConfig();
  const churchZip = String(cfg?.zipCode || cfg?.churchZip || '').trim().slice(0, 5);
  const stCode = deriveStateFromZip(churchZip) || getActiveStateCode();
  const repCoords = getRepresentativeCoordsForState(stCode);
  const rawLat = Number(cfg.churchLat);
  const rawLng = Number(cfg.churchLng);
  const isStaleMnDefault = stCode !== 'MN' && Number.isFinite(rawLat) && Number.isFinite(rawLng) && Math.abs(rawLat - 45.2102) < 0.08 && Math.abs(rawLng - (-93.6650)) < 0.08;
  const centerLat = (Number.isFinite(rawLat) && !isStaleMnDefault) ? rawLat : (repCoords ? repCoords[0] : 45.2102);
  const centerLng = (Number.isFinite(rawLng) && !isStaleMnDefault) ? rawLng : (repCoords ? repCoords[1] : -93.6650);
  const center = [centerLng, centerLat];
  let currentHubs = Array.isArray(hubs) ? hubs : [];

  const statusPill = el('div', { class: 'tactical-map-badge', text: 'Loading live neighborhood street map…' });
  const plannerBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: '🧭 Neighborhood Care Planner',
    onClick: async () => {
      const mod = await import('./l3-spatial-v20.js');
      await mod.openSpatialCopilotSheet({ corridors, hubs: currentHubs });
    }
  });
  const stormCacheBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: '❄️ Save Offline Storm Pack',
    onClick: async () => {
      const mod = await import('./l3-spatial-v20.js');
      await mod.openOfflineStormPackSheet(stCode);
    }
  });

  const topStrip = el('div', { class: 'stack-row block-gap-sm' }, [statusPill, plannerBtn, stormCacheBtn]);
  const canvasEl = el('div', { class: 'tactical-map-canvas', 'aria-label': 'Interactive Community Street Map' });
  hostEl.appendChild(topStrip);
  hostEl.appendChild(canvasEl);

  let mapInstance = null;
  let mapReady = false;
  let destroyed = false;

  const refreshStatusText = (resolvedMode = 'openfreemap_active') => {
    const sourceTag = resolvedMode === 'r2_pmtiles_ready' ? 'Self-Hosted Street Tiles' : 'Live Street Map';
    statusPill.textContent = `${sourceTag} · ${currentHubs.length} Local Landmarks · Zero Home Pins`;
  };

  Promise.all([
    ensureMapLibreLoaded(),
    import('./l3-spatial-v20.js').catch(() => null)
  ])
    .then(async ([maplibregl, v20Mod]) => {
      if (destroyed || !canvasEl.isConnected) return;

      const resolved = v20Mod
        ? await v20Mod.resolvePmtilesStyleOrFallback(maplibregl, OPENFREEMAP_STYLE, stCode)
        : { style: OPENFREEMAP_STYLE, mode: 'openfreemap_active' };

      if (destroyed || !canvasEl.isConnected) return;

      mapInstance = new maplibregl.Map({
        container: canvasEl,
        style: resolved.pmtilesStyle || resolved.style,
        center,
        zoom: 11,
        attributionControl: true
      });

      mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      mapInstance.on('load', () => {
        if (destroyed) return;
        mapReady = true;
        refreshStatusText(resolved.mode);

        const geo = buildGeoJsonData(center, corridors, currentHubs, rings, vulnFloor);

        // 1. Distance Rings
        mapInstance.addSource('splice-rings', { type: 'geojson', data: geo.rings });
        mapInstance.addLayer({
          id: 'splice-rings-line',
          type: 'line',
          source: 'splice-rings',
          layout: { visibility: layers.isochrones ? 'visible' : 'none' },
          paint: { 'line-color': '#38bdf8', 'line-width': 1.5, 'line-dasharray': [3, 2], 'line-opacity': 0.85 }
        });

        // 2. General Neighborhood Care Zones (Zero Home Addresses)
        mapInstance.addSource('splice-corridors', { type: 'geojson', data: geo.corridors });
        mapInstance.addLayer({
          id: 'splice-corridors-fill',
          type: 'fill',
          source: 'splice-corridors',
          layout: { visibility: layers.demographics ? 'visible' : 'none' },
          filter: ['==', ['get', 'visible'], 1],
          paint: {
            'fill-color': [
              'interpolate', ['linear'], ['get', 'vuln'],
              0, '#10b981',
              40, '#f59e0b',
              65, '#f43f5e'
            ],
            'fill-opacity': 0.32
          }
        });
        mapInstance.addLayer({
          id: 'splice-corridors-outline',
          type: 'line',
          source: 'splice-corridors',
          layout: { visibility: layers.demographics ? 'visible' : 'none' },
          filter: ['==', ['get', 'visible'], 1],
          paint: { 'line-color': '#0f172a', 'line-width': 1.5, 'line-opacity': 0.7 }
        });

        // 3. Color-Coded Public Community Landmarks (Schools, Senior Living, Clinics, Pantries, Shelters)
        mapInstance.addSource('splice-hubs', { type: 'geojson', data: geo.hubs });
        mapInstance.addLayer({
          id: 'splice-hubs-dots',
          type: 'circle',
          source: 'splice-hubs',
          layout: { visibility: layers.hubs ? 'visible' : 'none' },
          paint: {
            'circle-radius': 7,
            'circle-color': [
              'match', ['get', 'kind'],
              'medical', '#e11d48',
              'senior', '#8b5cf6',
              'school', '#0284c7',
              'relief', '#16a34a',
              '#d97706'
            ],
            'circle-stroke-color': '#0f172a',
            'circle-stroke-width': 2
          }
        });

        // Safe DOM Popups (100% textContent — zero innerHTML)
        mapInstance.on('click', 'splice-corridors-fill', e => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const levelText = Number(p.vuln) >= 65
            ? 'Higher Practical Need'
            : (Number(p.vuln) >= 40 ? 'Moderate Need' : 'Steady Coverage');
          const node = el('div', { class: 'tactical-popup' }, [
            el('strong', { text: p.name }),
            el('div', { text: `Where Care Is Needed Most: ${levelText} (${p.helperBand})` }),
            el('div', { text: `General Area Reference: ${p.plusCode} · Zero home pins` })
          ]);
          new maplibregl.Popup({ closeButton: true }).setLngLat(e.lngLat).setDOMContent(node).addTo(mapInstance);
        });

        mapInstance.on('click', 'splice-hubs-dots', e => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const node = el('div', { class: 'tactical-popup' }, [
            el('strong', { text: p.name }),
            el('div', { text: `${p.category} · ${p.statusLabel || 'Community Landmark'}` }),
            el('div', { text: `Map Reference: ${p.plusCode}` })
          ]);
          new maplibregl.Popup({ closeButton: true }).setLngLat(e.lngLat).setDOMContent(node).addTo(mapInstance);
        });
      });

      mapInstance.on('error', () => {
        if (destroyed) return;
        statusPill.textContent = 'Street tiles paused — Offline Area Map remains ready below.';
      });
    })
    .catch(() => {
      if (destroyed) return;
      statusPill.textContent = 'Offline Mode — switched to local Offline Area Map.';
      canvasEl.remove();
      if (typeof onFallback === 'function') onFallback();
    });

  return {
    updateHubs(nextHubs = []) {
      currentHubs = Array.isArray(nextHubs) ? nextHubs : [];
      if (mapInstance && mapReady) {
        const src = mapInstance.getSource('splice-hubs');
        if (src && typeof src.setData === 'function') {
          src.setData(buildHubFeatureCollection(center, currentHubs));
          refreshStatusText();
        }
      }
    },
    destroy() {
      destroyed = true;
      if (mapInstance) {
        try { mapInstance.remove(); } catch { /* ignore */ }
        mapInstance = null;
      }
    }
  };
}