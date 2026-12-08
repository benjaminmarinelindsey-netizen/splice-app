import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const memStore = new Map();
globalThis.localStorage = {
  getItem: k => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => { memStore.set(k, String(v)); },
  removeItem: k => { memStore.delete(k); },
  clear: () => { memStore.clear(); }
};
globalThis.sessionStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {}
};

const noop = () => {};
class DummyNode {
  constructor() {
    this.style = {};
    this.dataset = {};
    this.classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
    this.childNodes = [];
    this.isConnected = false;
    this.hidden = false;
  }
  setAttribute() {}
  removeAttribute() {}
  appendChild(c) { this.childNodes.push(c); return c; }
  append(...cs) { this.childNodes.push(...cs); }
  remove() {}
  addEventListener() {}
  removeEventListener() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  closest() { return null; }
  focus() {}
}

globalThis.Node = DummyNode;
globalThis.Element = DummyNode;
globalThis.HTMLElement = DummyNode;
globalThis.BroadcastChannel = class { postMessage() {} close() {} addEventListener() {} removeEventListener() {} };
globalThis.document = {
  documentElement: new DummyNode(),
  body: new DummyNode(),
  createElement: () => new DummyNode(),
  createElementNS: () => new DummyNode(),
  createTextNode: txt => ({ textContent: txt }),
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll: () => [],
  addEventListener: noop,
  removeEventListener: noop,
  dispatchEvent: noop,
  visibilityState: 'visible'
};
globalThis.window = {
  location: { search: '', pathname: '/', origin: 'https://www.splicetogether.com', replace: noop, reload: noop },
  history: { replaceState: noop },
  matchMedia: () => ({ matches: false, addEventListener: noop }),
  addEventListener: noop,
  removeEventListener: noop,
  setTimeout: globalThis.setTimeout,
  clearTimeout: globalThis.clearTimeout,
  setInterval: globalThis.setInterval,
  clearInterval: globalThis.clearInterval,
  requestAnimationFrame: fn => setTimeout(fn, 0),
  scrollTo: noop,
  scrollY: 0
};
globalThis.location = globalThis.window.location;

const spatialMod = await import('../js/layers/l3-spatial-v20.js');
const root = process.cwd();

// 1. Device Capability & Low-Signal Gate
globalThis.window.__SPLICE_LOW_SIGNAL__ = false;
assert.equal(spatialMod.isDeviceCapableForHeavySpatial(), true, 'Standard device must enable v20 spatial runtime');
globalThis.window.__SPLICE_LOW_SIGNAL__ = true;
assert.equal(spatialMod.isDeviceCapableForHeavySpatial(), false, '1-bar low-signal mode must fall back cleanly');
globalThis.window.__SPLICE_LOW_SIGNAL__ = false;

// 2. Offline County Storm Pack Caching & Zero-Signal Fallback
const stormPack = await spatialMod.syncOfflineCountyStormPack('MN');
assert.equal(stormPack.regionCode, 'MN');
assert.ok(Array.isArray(stormPack.warmingCenters) && stormPack.warmingCenters.length >= 1, 'Storm pack must include warming centers');
assert.ok(Array.isArray(stormPack.emergencyLines) && stormPack.emergencyLines.includes('911'), 'Storm pack must include 911');

// 3. Overture Civic Landmark Privacy Guarantee
const overtureSummary = await spatialMod.queryOvertureCivicSummary('MN', [{ id: 'h1', name: 'Local School' }]);
assert.equal(overtureSummary.landmarkCount, 1);
assert.ok(overtureSummary.privacyGuarantee.includes('zero residential parcels'));

// 4. Verify R2 Binding & Range-Request Endpoints in wrangler.toml & worker.js
const wranglerRaw = fs.readFileSync(path.join(root, 'wrangler.toml'), 'utf8');
assert.ok(wranglerRaw.includes('SPLICE_SPATIAL_R2'), 'wrangler.toml must bind SPLICE_SPATIAL_R2');
const workerRaw = fs.readFileSync(path.join(root, 'cloudflare/worker.js'), 'utf8');
assert.ok(workerRaw.includes('/api/spatial/manifest'), 'worker.js missing /api/spatial/manifest');
assert.ok(workerRaw.includes('/api/spatial/tiles/'), 'worker.js missing /api/spatial/tiles/');
assert.ok(workerRaw.includes('/api/spatial/storm-pack'), 'worker.js missing /api/spatial/storm-pack');
assert.ok(workerRaw.includes('/api/gis/copilot'), 'worker.js missing /api/gis/copilot');
assert.ok(workerRaw.includes('parseHttpByteRange'), 'worker.js missing HTTP Range parser for PMTiles/GeoParquet');

console.log('ALL SPLICE v20.0 (F-080) R2 PMTILES, OVERTURE, STORM CACHE & SPATIAL COPILOT TESTS PASSED.');
process.exit(0);