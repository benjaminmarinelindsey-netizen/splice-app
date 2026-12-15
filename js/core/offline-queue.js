import { getTenant } from './state.js';
/**
 * Splice™ v19.6 — Local-First Offline Action Queue (IndexedDB + 409 Graceful Conflict Handler)
 * - 300ms iOS WebKit hang circuit-breaker & multi-tab onversionchange safety
 * - Active foreground flush on online, visibilitychange, and app boot (iOS lacks Background Sync API)
 * - Blocks queuing raw Safe Harbor narratives to prevent monitored-device storage leaks
 */

import { showToast } from './dom.js';
import { emitBus } from './bus.js';
import { openConflictRedirect } from './shells.js';

const IDB_NAME = 'splice_offline_v194';
const IDB_STORE = 'actions';
const FALLBACK_KEY = 'splice_v194_offline_actions';
const MAX_RETRIES = 5;
const IDB_TIMEOUT_MS = 300;

let syncInitialized = false;
let flushing = false;

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('no_idb'));
      return;
    }
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error('idb_timeout'));
      }
    }, IDB_TIMEOUT_MS);

    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'id' });
        }
      };
      req.onblocked = () => {
        if (!settled) { settled = true; clearTimeout(timer); reject(new Error('idb_blocked')); }
      };
      req.onsuccess = () => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          const db = req.result;
          db.onversionchange = () => { try { db.close(); } catch { /* ignore */ } };
          resolve(db);
        }
      };
      req.onerror = () => {
        if (!settled) { settled = true; clearTimeout(timer); reject(req.error || new Error('idb_open_failed')); }
      };
    } catch (err) {
      if (!settled) { settled = true; clearTimeout(timer); reject(err); }
    }
  });
}

function readFallback() {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeFallback(list) {
  try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}

export async function getPendingOfflineActions() {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return readFallback();
  }
}

async function putAction(record) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const list = readFallback().filter(i => i.id !== record.id);
    list.push(record);
    writeFallback(list.slice(-30));
  }
}

async function deleteAction(id) {
  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    writeFallback(readFallback().filter(i => i.id !== id));
  }
}

export async function enqueueOfflineAction(action) {
  // Never persist Safe Harbor or Private Pastor crisis drafts to offline storage
  if (action?.isSafeHarbor || action?.lane === 'pastor' || action?.lane === 'crisis') {
    return null;
  }

  const record = {
    id: `oq_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    endpoint: String(action.endpoint || '/api/events'),
    method: String(action.method || 'PATCH').toUpperCase(),
    label: String(action.label || 'Care Action').slice(0, 80),
    expectedVersion: Number(action.expectedVersion || 1),
    tenantId: String(action.tenantId || getTenant()?.id || 'westbridge'),
    body: action.body && typeof action.body === 'object' ? { tenantId: String(action.tenantId || getTenant()?.id || 'westbridge'), ...action.body } : { tenantId: String(getTenant()?.id || 'westbridge') },
    retries: 0,
    createdAt: new Date().toISOString()
  };

  await putAction(record);
  emitBus('offline_queue_changed', { queued: record.label });

  if (navigator.onLine) {
    flushOfflineQueue();
  } else {
    showToast(`Saved offline: "${record.label}" — will sync automatically when signal returns.`);
  }
  return record;
}

export async function flushOfflineQueue(options = {}) {
  if (flushing || !navigator.onLine) return { synced: 0, conflicts: 0, remaining: 0 };
  flushing = true;

  let synced = 0;
  let conflicts = 0;

  try {
    const pending = await getPendingOfflineActions();
    for (const item of pending) {
      try {
        const resp = await fetch(item.endpoint, {
          method: item.method || 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...item.body,
            expectedVersion: item.expectedVersion
          })
        });

        if (resp.ok) {
          await deleteAction(item.id);
          synced += 1;
          continue;
        }

        if (resp.status === 409) {
          await deleteAction(item.id);
          conflicts += 1;
          let payload = {};
          try { payload = await resp.json(); } catch { /* ignore */ }
          const claimedBy = payload.claimedBy || 'a teammate';
          if (Array.isArray(payload.alternates) && payload.alternates.length) {
            openConflictRedirect({
              claimedBy,
              alternates: payload.alternates,
              onPickAlternate: options.onPickAlternate || (() => showToast('Alternate open slot selected ✓'))
            });
          } else {
            showToast(`"${item.label}" was already covered by ${claimedBy} ✓ — thank you for stepping up!`);
          }
          continue;
        }

        if (resp.status === 400 || resp.status === 401 || resp.status === 403 || resp.status === 404 || resp.status === 501) {
          await deleteAction(item.id);
          continue;
        }

        item.retries = (item.retries || 0) + 1;
        if (item.retries >= MAX_RETRIES) await deleteAction(item.id);
        else await putAction(item);
      } catch {
        break;
      }
    }

    const after = await getPendingOfflineActions();
    if (synced > 0) {
      showToast(`Back online: synced ${synced} queued care action${synced === 1 ? '' : 's'} cleanly ✓`);
      emitBus('offline_queue_flushed', { synced, conflicts, remaining: after.length });
    }
    return { synced, conflicts, remaining: after.length };
  } finally {
    flushing = false;
  }
}

export function initOfflineQueueSync() {
  if (syncInitialized) return;
  syncInitialized = true;

  window.addEventListener('online', () => {
    flushOfflineQueue();
  });

  // iOS Safari has no Background Sync API — flush actively whenever the app returns to foreground
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      flushOfflineQueue();
    }
  });

  if (navigator.onLine) {
    flushOfflineQueue();
  }
}
export async function clearOfflineQueueAll() {
  writeFallback([]);
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}
