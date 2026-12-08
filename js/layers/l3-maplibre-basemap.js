/**
 * Splice™ v20.0 — Live Street Basemap (MapLibre GL JS + R2 PMTiles / OpenFreeMap + Spatial Copilot)
 * Zero API keys, zero home pins, zero innerHTML, automatic offline schematic & storm-pack fallback.
 */

import { el } from '../core/dom.js';
import { getConfig, getActiveStateCode } from '../core/state.js';
import { encodePlusCode } from '../core/bus.js';

const MAPLIBRE_JS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
const OPENFREEMAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

let loaderPromise = null;

function ensureMapLibreLoaded() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (!navigator.onLine) return Promise.reject(new Error('offline'));
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise((resolve, reject) => {
    if (!document.querySelector(`link[href="${MAPLIBRE_CSS}"]`)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = MAPLIBRE_CSS;
      document.head.appendChild(link);
    }
    const script = document.createElement('script');
    script.src = MAPLIBRE_JS;
    script.async = true;
    script.onload = () => (window.maplibregl ? resolve(window.maplibregl) : reject(new Error('maplibre_missing')));
    script.onerror = () => reject(new Error('maplibre_load_failed'));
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

function buildGeoJsonData(center, corridors, hubs, ringMiles, vulnFloor) {
  const [cLng, cLat] = center;

  const corridorFeatures = (corridors || []).map((c, idx) => {
    const angle = (idx / Math.max(1, corridors.length)) * Math.PI * 2;
    const lat = Number(c.lat) || (cLat + Math.sin(angle) * 0.045);
    const lng = Number(c.lng) || (cLng + Math.cos(angle) * 0.065);
    const vuln = Number(c.vulnScore ?? c.vulnerability ?? 40);
    return {
      type: 'Feature',
      properties: {
        id: c.id || `cor_${idx}`,
        name: c.name || c.label || `Corridor ${idx + 1}`,
        vuln,
        helpers: Number(c.helpers || c.helperCount || 0),
        plusCode: encodePlusCode(lat, lng),
        visible: vuln >= Number(vulnFloor || 0) ? 1 : 0
      },
      geometry: {
        type: 'Polygon',
        coordinates: [makeHexPolygon(lng, lat, 1.8)]
      }
    };
  });

  const hubFeatures = (hubs || []).map((h, idx) => {
    const angle = ((idx + 0.5) / Math.max(1, hubs.length)) * Math.PI * 2;
    const lat = Number(h.lat) || (cLat + Math.sin(angle) * 0.028);
    const lng = Number(h.lng) || (cLng + Math.cos(angle) * 0.038);
    return {
      type: 'Feature',
      properties: {
        name: h.name || h.label || `Civic Hub ${idx + 1}`,
        category: h.category || 'Community Hub',
        plusCode: encodePlusCode(lat, lng)
      },
      geometry: { type: 'Point', coordinates: [lng, lat] }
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
    hubs: { type: 'FeatureCollection', features: hubFeatures },
    rings: { type: 'FeatureCollection', features: ringFeatures }
  };
}

/**
 * Mounts a live MapLibre GL JS Street map inside `hostEl`, enhanced with lazy-loaded
 * v20.0 R2 PMTiles, Offline County Storm Cache & Zero-PII Spatial Copilot.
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
  const stCode = getActiveStateCode();
  const centerLng = Number(cfg.churchLng) || -93.6650;
  const centerLat = Number(cfg.churchLat) || 45.2102;
  const center = [centerLng, centerLat];

  const statusPill = el('div', { class: 'tactical-map-badge', text: 'Loading live street basemap…' });
  const copilotBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber btn-sm',
    text: '🧭 Spatial Copilot',
    onClick: async () => {
      const mod = await import('./l3-spatial-v20.js');
      await mod.openSpatialCopilotSheet({ corridors, hubs });
    }
  });
  const stormCacheBtn = el('button', {
    type: 'button',
    class: 'btn btn-harbor btn-sm',
    text: '❄️ Cache Offline Storm Pack',
    onClick: async () => {
      const mod = await import('./l3-spatial-v20.js');
      await mod.openOfflineStormPackSheet(stCode);
    }
  });

  const topStrip = el('div', { class: 'stack-row block-gap-sm' }, [statusPill, copilotBtn, stormCacheBtn]);
  const canvasEl = el('div', { class: 'tactical-map-canvas', 'aria-label': 'Interactive Community Street Map' });
  hostEl.appendChild(topStrip);
  hostEl.appendChild(canvasEl);

  let mapInstance = null;
  let destroyed = false;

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
        style: resolved.style,
        center,
        zoom: 11,
        attributionControl: true
      });

      mapInstance.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

      mapInstance.on('load', () => {
        if (destroyed) return;
        const sourceTag = resolved.mode === 'r2_pmtiles_ready' ? 'R2 PMTiles + Overture' : 'Live Streets';
        statusPill.textContent = `${sourceTag} · Zero Private Home Pins (k≥5 Banded)`;

        const geo = buildGeoJsonData(center, corridors, hubs, rings, vulnFloor);

        // 1. Reach Rings
        mapInstance.addSource('splice-rings', { type: 'geojson', data: geo.rings });
        mapInstance.addLayer({
          id: 'splice-rings-line',
          type: 'line',
          source: 'splice-rings',
          layout: { visibility: layers.isochrones ? 'visible' : 'none' },
          paint: { 'line-color': '#38bdf8', 'line-width': 1.5, 'line-dasharray': [3, 2], 'line-opacity': 0.85 }
        });

        // 2. Banded Corridor Hexes (Zero Home PII)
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
            'fill-opacity': 0.34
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

        // 3. Adopted Civic Landmarks
        mapInstance.addSource('splice-hubs', { type: 'geojson', data: geo.hubs });
        mapInstance.addLayer({
          id: 'splice-hubs-dots',
          type: 'circle',
          source: 'splice-hubs',
          layout: { visibility: layers.hubs ? 'visible' : 'none' },
          paint: {
            'circle-radius': 7,
            'circle-color': '#f59e0b',
            'circle-stroke-color': '#0f172a',
            'circle-stroke-width': 2
          }
        });

        // Click-to-inspect popups using safe DOM nodes (zero innerHTML)
        mapInstance.on('click', 'splice-corridors-fill', e => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const node = el('div', { class: 'tactical-popup' }, [
            el('strong', { text: p.name }),
            el('div', { text: `Need Index: ${p.vuln} · Map Pin Code: ${p.plusCode}` }),
            el('div', { text: 'Privacy Shield: Banded area only (zero home pins).' })
          ]);
          new maplibregl.Popup({ closeButton: true }).setLngLat(e.lngLat).setDOMContent(node).addTo(mapInstance);
        });

        mapInstance.on('click', 'splice-hubs-dots', e => {
          const p = e.features?.[0]?.properties;
          if (!p) return;
          const node = el('div', { class: 'tactical-popup' }, [
            el('strong', { text: p.name }),
            el('div', { text: `${p.category} · Map Pin Code: ${p.plusCode}` })
          ]);
          new maplibregl.Popup({ closeButton: true }).setLngLat(e.lngLat).setDOMContent(node).addTo(mapInstance);
        });
      });

      mapInstance.on('error', () => {
        if (destroyed) return;
        statusPill.textContent = 'Street tiles unavailable — switch to Offline Area Map anytime.';
      });
    })
    .catch(() => {
      if (destroyed) return;
      statusPill.textContent = 'Offline Mode — using local area map & Offline Storm Pack.';
      canvasEl.remove();
      if (typeof onFallback === 'function') onFallback();
    });

  return {
    destroy() {
      destroyed = true;
      if (mapInstance) {
        try { mapInstance.remove(); } catch { /* ignore */ }
        mapInstance = null;
      }
    }
  };
}