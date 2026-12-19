/**
 * Splice™ v19.6 — Tier 0 Offline Storage Engine (storage-idb.js)
 * Synchronous in-memory read cache backed by IndexedDB with a 300ms iOS WebKit
 * circuit-breaker, multi-tab onversionchange safety, and localStorage fallback.
 */

const DB_NAME = 'splice_offline_v196';
const DB_VERSION = 1;
const STORE_NAME = 'kv_store';

const memCache = new Map();
let dbInstance = null;
let activeScope = 'westbridge:main:member_local';
let idbDegraded = false;
let idbReady = false;
let storagePersisted = false;

function scopedKey(key, scope = activeScope) {
  return `${scope}::${key}`;
}

function mirrorGet(fullKey, fallback) {
  try {
    const raw = localStorage.getItem(fullKey);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mirrorSet(fullKey, value) {
  try {
    localStorage.setItem(fullKey, JSON.stringify(value));
  } catch {
    /* QuotaExceededError handled by caller or IDB primary */
  }
}

function openDbWithTimeout(timeoutMs = 300) {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = (db) => {
      if (settled) return;
      settled = true;
      resolve(db);
    };

    const timer = setTimeout(() => {
      idbDegraded = true;
      finish(null);
    }, timeoutMs);

    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'k' });
        }
      };
      req.onblocked = () => {
        idbDegraded = true;
        clearTimeout(timer);
        finish(null);
      };
      req.onerror = () => {
        idbDegraded = true;
        clearTimeout(timer);
        finish(null);
      };
      req.onsuccess = () => {
        clearTimeout(timer);
        const db = req.result;
        db.onversionchange = () => {
          try { db.close(); } catch { /* ignore */ }
          dbInstance = null;
        };
        finish(db);
      };
    } catch {
      clearTimeout(timer);
      idbDegraded = true;
      finish(null);
    }
  });
}

function hydrateScopeFromDb(db, scope, timeoutMs = 300) {
  if (!db) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(() => {
      idbDegraded = true;
      done();
    }, timeoutMs);

    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        clearTimeout(timer);
        const prefix = `${scope}::`;
        for (const row of req.result || []) {
          if (row && typeof row.k === 'string' && row.k.startsWith(prefix)) {
            memCache.set(row.k, row.v);
          }
        }
        done();
      };
      req.onerror = () => {
        clearTimeout(timer);
        idbDegraded = true;
        done();
      };
    } catch {
      clearTimeout(timer);
      idbDegraded = true;
      done();
    }
  });
}

export async function initStorageIdb({ scope = activeScope, timeoutMs = 300 } = {}) {
  activeScope = String(scope || activeScope);
  if (navigator.storage && typeof navigator.storage.persist === 'function') {
    navigator.storage.persist().then((ok) => { storagePersisted = Boolean(ok); }).catch(() => {});
  }
  if (!dbInstance) {
    dbInstance = await openDbWithTimeout(timeoutMs);
  }
  if (dbInstance) {
    await hydrateScopeFromDb(dbInstance, activeScope, timeoutMs);
    idbDegraded = false;
  } else {
    idbDegraded = true;
  }
  idbReady = true;
  return getStorageIdbStatus();
}

export function setStorageScope(scope) {
  activeScope = String(scope || activeScope);
  if (dbInstance) {
    hydrateScopeFromDb(dbInstance, activeScope, 250).catch(() => {});
  }
}

export function idbGet(key, fallback = null, scope = activeScope) {
  const fullKey = scopedKey(key, scope);
  if (memCache.has(fullKey)) return memCache.get(fullKey);
  return mirrorGet(fullKey, fallback);
}

export function idbSet(key, value, scope = activeScope) {
  const fullKey = scopedKey(key, scope);
  memCache.set(fullKey, value);
  if (dbInstance && !idbDegraded) {
    try {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ k: fullKey, v: value, ts: Date.now() });
      tx.onerror = () => {
        idbDegraded = true;
        mirrorSet(fullKey, value);
      };
      return;
    } catch {
      idbDegraded = true;
    }
  }
  mirrorSet(fullKey, value);
}

export function idbRemove(key, scope = activeScope) {
  const fullKey = scopedKey(key, scope);
  memCache.delete(fullKey);
  try { localStorage.removeItem(fullKey); } catch { /* ignore */ }
  if (dbInstance && !idbDegraded) {
    try {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(fullKey);
    } catch { /* ignore */ }
  }
}

export function idbClearScope(scope = activeScope) {
  const prefix = `${scope}::`;
  for (const k of [...memCache.keys()]) {
    if (k.startsWith(prefix)) memCache.delete(k);
  }
  try {
    const lsKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) lsKeys.push(k);
    }
    for (const k of lsKeys) localStorage.removeItem(k);
  } catch { /* ignore */ }

  if (dbInstance && !idbDegraded) {
    try {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAllKeys();
      req.onsuccess = () => {
        for (const k of req.result || []) {
          if (typeof k === 'string' && k.startsWith(prefix)) store.delete(k);
        }
      };
    } catch { /* ignore */ }
  }
}

export function getStorageIdbStatus() {
  return {
    ready: idbReady,
    degraded: idbDegraded,
    scope: activeScope,
    persisted: storagePersisted,
    cachedKeys: memCache.size
  };
}
/**
 * Splice™ v26.0 — Atomic Logout / Clean-Exit Tenant Cache Wipe (Gate 103)
 * Clears IndexedDB tenant scope and removes dynamic Cache API entries.
 */
export async function wipeTenantClientCaches(scope = activeScope) {
  try { idbClearScope(scope); } catch { /* ignore */ }
  try {
    if (typeof caches !== 'undefined' && typeof caches.keys === 'function') {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter(n => !/^splice-v/.test(n) || /runtime|api|tenant/i.test(n))
          .map(n => caches.delete(n))
      );
    }
  } catch { /* ignore */ }
}
