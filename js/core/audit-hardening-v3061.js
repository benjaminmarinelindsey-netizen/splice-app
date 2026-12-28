/**
 * Splice™ v30.6.1 — Audit Hardening, Tenant-Scoped Storage, Serialized Web-Locks Outbox,
 * BroadcastChannel Multi-Tab Sync, Cross-Device SPLICE_KV Guest Bridge, Edge Kill-Switch Flags,
 * iOS Home-Screen Continuity Cookie Bridge, and ?visit= Cold-Boot Deep-Link Handlers.
 * Strict CSP (no inline styles, no innerHTML), Node-safe guards.
 */
import { el, showToast } from './dom.js';
import { getTenant } from './state.js';

const OUTBOX_KEY = 'splice_v3061_guest_outbox_v1';
const FLAGS_CACHE_KEY = 'splice_v3061_edge_flags_v1';

// === 1. STRICT MULTI-TENANT STORAGE SCOPING ===
export function getTenantScopeId() {
  try {
    const t = getTenant();
    const raw = String(t?.id || t?.slug || 'default').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    return raw || 'default';
  } catch {
    return 'default';
  }
}

export function scopedKey(baseKey) {
  return `${baseKey}:${getTenantScopeId()}`;
}

export function readScopedJson(baseKey, fallback) {
  try {
    const scoped = localStorage.getItem(scopedKey(baseKey));
    if (scoped !== null) return JSON.parse(scoped);
    const legacy = localStorage.getItem(baseKey);
    return legacy !== null ? JSON.parse(legacy) : fallback;
  } catch {
    return fallback;
  }
}

export function writeScopedJson(baseKey, val) {
  try {
    localStorage.setItem(scopedKey(baseKey), JSON.stringify(val));
    broadcastSpliceSync(baseKey, { tenant: getTenantScopeId(), ts: Date.now() });
  } catch { /* ignore */ }
}

// === 2. BROADCASTCHANNEL MULTI-TAB SYNC ===
let syncChannel = null;
const syncListeners = new Set();

function ensureSyncChannel() {
  if (syncChannel || typeof BroadcastChannel === 'undefined') return syncChannel;
  try {
    syncChannel = new BroadcastChannel('splice_sync_v3061');
    syncChannel.onmessage = ev => {
      for (const fn of syncListeners) {
        try { fn(ev.data); } catch { /* ignore */ }
      }
    };
  } catch { /* ignore */ }
  return syncChannel;
}

export function onSpliceTabSync(fn) {
  ensureSyncChannel();
  if (typeof fn === 'function') syncListeners.add(fn);
  return () => syncListeners.delete(fn);
}

export function broadcastSpliceSync(topic, detail = {}) {
  const ch = ensureSyncChannel();
  if (!ch) return;
  try { ch.postMessage({ topic, detail, ts: Date.now() }); } catch { /* ignore */ }
}

// === 3. CROSS-DEVICE GUEST SUBMISSION + WEB-LOCKS SERIALIZED OUTBOX ===
function readOutbox() {
  try {
    const raw = localStorage.getItem(OUTBOX_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeOutbox(items) {
  try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(items.slice(0, 60))); } catch { /* ignore */ }
}

export async function submitGuestRecordToEdge(kind, payload = {}) {
  const tenantId = getTenantScopeId();
  const idempotencyKey = `${kind}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const item = { idempotencyKey, tenantId, kind, payload, queuedAt: Date.now() };
  try {
    const resp = await fetch('/api/guest/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(6000) : undefined,
      body: JSON.stringify(item)
    });
    if (resp.ok) return { synced: true, idempotencyKey };
  } catch { /* offline -> queue below */ }
  const cur = readOutbox();
  if (!cur.some(x => x.idempotencyKey === idempotencyKey)) {
    cur.push(item);
    writeOutbox(cur);
  }
  return { synced: false, queued: true, idempotencyKey };
}

export async function drainGuestOutbox() {
  const runDrain = async () => {
    const cur = readOutbox();
    if (!cur.length) return { drained: 0, remaining: 0 };
    const remaining = [];
    let drained = 0;
    for (const item of cur) {
      try {
        const resp = await fetch('/api/guest/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(6000) : undefined,
          body: JSON.stringify(item)
        });
        if (resp.ok) drained++;
        else remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }
    writeOutbox(remaining);
    return { drained, remaining: remaining.length };
  };

  if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
    let out = { drained: 0, remaining: readOutbox().length, skippedBusy: false };
    await navigator.locks.request('splice_outbox_drain', { ifAvailable: true }, async lock => {
      if (!lock) { out.skippedBusy = true; return; }
      out = await runDrain();
    });
    return out;
  }
  return runDrain();
}

export async function fetchEdgeGuestInbox(kind) {
  const tenantId = getTenantScopeId();
  try {
    const resp = await fetch(`/api/guest/inbox/${encodeURIComponent(tenantId)}/${encodeURIComponent(kind)}`, {
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(5000) : undefined
    });
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data?.items)) return data.items;
    }
  } catch { /* offline fallback */ }
  return [];
}

// === 4. EDGE FEATURE KILL-SWITCH FLAGS ===
export async function refreshEdgeKillSwitches() {
  const tenantId = getTenantScopeId();
  try {
    const resp = await fetch(`/api/flags?tenant=${encodeURIComponent(tenantId)}`, {
      signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(3500) : undefined
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data?.flags && typeof data.flags === 'object') {
        writeScopedJson(FLAGS_CACHE_KEY, data.flags);
        return data.flags;
      }
    }
  } catch { /* ignore */ }
  return readScopedJson(FLAGS_CACHE_KEY, {});
}

export function isFeatureDisabledAtEdge(flagName) {
  const flags = readScopedJson(FLAGS_CACHE_KEY, {});
  return flags?.[flagName] === false;
}

// === 5. iOS SAFARI -> HOME SCREEN CONTINUITY COOKIE BRIDGE ===
export function writeIosContinuityCookie({ churchSlug = '', lang = 'en', textScale = 'standard' } = {}) {
  if (typeof document === 'undefined') return false;
  try {
    const safeSlug = String(churchSlug || getTenantScopeId()).replace(/[^a-z0-9_-]/gi, '').slice(0, 40);
    const safeLang = String(lang || 'en').replace(/[^a-z-]/gi, '').slice(0, 8);
    const safeScale = String(textScale || 'standard').replace(/[^a-z-]/gi, '').slice(0, 16);
    const val = encodeURIComponent(`${safeSlug}|${safeLang}|${safeScale}`);
    const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `splice_cont=${val}; Max-Age=2592000; Path=/; SameSite=Lax${secure}`;
    return true;
  } catch {
    return false;
  }
}

export function readIosContinuityCookie() {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const m = document.cookie.match(/(?:^|;\s*)splice_cont=([^;]+)/);
  if (!m) return null;
  try {
    const [churchSlug, lang, textScale] = decodeURIComponent(m[1]).split('|');
    return { churchSlug: churchSlug || '', lang: lang || 'en', textScale: textScale || 'standard' };
  } catch {
    return null;
  }
}

export function isNonInstalledIosSafari() {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua);
  const standalone = window.navigator?.standalone === true || window.matchMedia?.('(display-mode: standalone)')?.matches;
  return isIos && !standalone;
}

// === 6. ?visit= COLD-BOOT DEEP-LINK HANDLER (FRIEND OFFER, SENIOR FRIDGE, CONNECT, COOLER RETURN) ===
export function renderFriendOfferAcceptanceSheet(container, { onDone = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  const churchName = tenant?.name || 'Your Neighbor’s Church';
  const noteIn = el('input', { class: 'input', id: 'v3061-friend-offer-note', maxlength: '120', placeholder: 'Optional allergies or best porch drop days (e.g., Nut-free, Tue/Thu)' });

  container.appendChild(el('div', { class: 'data-list', id: 'v3061-friend-offer-sheet' }, [
    el('div', { class: 'notice-bar notice-emerald' }, [
      el('strong', { text: 'Quiet Dinner Offer From a Friend at ' + churchName + ': ' }),
      el('span', { text: 'Tap "Sounds Good" to receive 3 quiet front-porch dinners this week. Zero sign-up required, zero church lists, and nobody will knock.' })
    ]),
    el('div', { class: 'field' }, [el('label', { for: 'v3061-friend-offer-note', text: 'Allergies or Preferred Drop Window (Optional)' }), noteIn]),
    el('button', {
      type: 'button',
      id: 'v3061-friend-offer-accept-btn',
      class: 'btn btn-emerald',
      text: 'Sounds Good — Leave on the Porch ✓',
      onClick: async () => {
        await submitGuestRecordToEdge('friend_offer', { note: noteIn.value.trim() || 'Quiet porch drop accepted', status: 'accepted' });
        showToast('Confirmed! Your friend will handle quiet porch drop-offs this week ✓');
        if (typeof onDone === 'function') onDone();
      }
    })
  ]));
}

export function initWaveDOutboxAndContinuity({ visitBoot = '', renderConnectSheet = null } = {}) {
  if (typeof window === 'undefined') return;
  writeIosContinuityCookie();
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch { /* ignore */ }
  window.addEventListener('online', () => { drainGuestOutbox().catch(() => {}); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') drainGuestOutbox().catch(() => {});
  });

  const urlVisit = window.location?.search ? (new URLSearchParams(window.location.search).get('visit') || '') : '';
  const targetVisit = String(visitBoot || window._v3061PendingVisit || window._v3061CapturedVisit || urlVisit || '').trim().toLowerCase();
  if (targetVisit !== 'friend-offer' && targetVisit !== 'connect') return;
  window._v3061PendingVisit = targetVisit;
  if (window._v3061ObserverStarted) return;
  window._v3061ObserverStarted = true;

  let obs = null;
  const mountNow = () => {
    const cur = String(window._v3061PendingVisit || '');
    if (cur !== 'friend-offer' && cur !== 'connect') {
      if (obs) { obs.disconnect(); obs = null; }
      return;
    }
    const host = document.getElementById('layerContent');
    if (!host) return;
    if (cur === 'friend-offer' && !host.querySelector('#v3061-friend-offer-sheet')) {
      const wrap = el('div', { class: 'card card-spaced', id: 'v3061-visit-host-wrap' });
      renderFriendOfferAcceptanceSheet(wrap, {
        onDone: () => {
          window._v3061PendingVisit = '';
          if (obs) { obs.disconnect(); obs = null; }
          wrap.remove();
        }
      });
      if (host.firstChild) host.insertBefore(wrap, host.firstChild);
      else host.appendChild(wrap);
    } else if (cur === 'connect' && typeof renderConnectSheet === 'function' && !host.querySelector('#v3050-connect-sheet')) {
      const wrap = el('div', { class: 'card card-spaced', id: 'v3061-visit-host-wrap' });
      renderConnectSheet(wrap, {
        onDone: () => {
          window._v3061PendingVisit = '';
          if (obs) { obs.disconnect(); obs = null; }
          wrap.remove();
        }
      });
      if (host.firstChild) host.insertBefore(wrap, host.firstChild);
      else host.appendChild(wrap);
    }
  };

  mountNow();
  if (typeof MutationObserver === 'function' && document.body) {
    obs = new MutationObserver(() => mountNow());
    obs.observe(document.body, { childList: true, subtree: true });
  }
}

// Auto-arm cold-boot ?visit= observer once DOM is ready so it never depends on a single app.js branch
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const autoArm = () => {
    const v = String(window._v3061CapturedVisit || window._v3061PendingVisit || (window.location?.search ? new URLSearchParams(window.location.search).get('visit') : '') || '').trim().toLowerCase();
    if (v === 'senior-fridge') {
      document.documentElement?.setAttribute('data-large-simple', 'true');
      document.documentElement?.setAttribute('data-easy-view', 'true');
      document.documentElement?.setAttribute('data-steady-touch', 'true');
    } else if (v === 'friend-offer' || v === 'connect') {
      initWaveDOutboxAndContinuity({ visitBoot: v });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoArm, { once: true });
  else autoArm();
}
