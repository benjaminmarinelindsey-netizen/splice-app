import { triggerTactileHaptic, getDeviceProfile } from './device.js';

let _domTranslator = null;
export function registerDomTranslator(fn) {
  _domTranslator = typeof fn === "function" ? fn : null;
}
const LEADING_DECORATIVE_EMOJI_RE = /^(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]+\s+)+/u;
function _stripLeadingEmojiForSr(str) {
  const s = String(str || "").trim();
  const cleaned = s.replace(LEADING_DECORATIVE_EMOJI_RE, "").trim();
  return (cleaned && cleaned !== s && cleaned.length >= 3) ? cleaned : "";
}
function _trDom(val) {
  const s = String(val);
  return _domTranslator ? _domTranslator(s) : s;
}

function _rawEl(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') {
      node.className = v;
    } else if (k === 'text') {
      const trVal = _trDom(v);
      node.textContent = trVal;
      const hasObjChild = (Array.isArray(children) ? children : [children]).some(c => c && typeof c === 'object');
      if (!hasObjChild && !attrs['aria-label'] && (tag === 'button' || tag === 'a' || tag === 'summary') && typeof node.setAttribute === 'function') {
        const srClean = _stripLeadingEmojiForSr(trVal);
        if (srClean) node.setAttribute('aria-label', srClean);
      }
    } else if (k === 'placeholder' || k === 'title' || k === 'aria-label') {
      node.setAttribute(k, _trDom(v));
    } else if (k === 'dataset' && typeof v === 'object') {
      for (const [dk, dv] of Object.entries(v)) node.dataset[dk] = String(dv);
    } else if (k.startsWith('on') && typeof v === 'function') {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, '');
    } else if (k === 'style' && typeof v === 'string') {
      for (const decl of v.split(';')) {
        const idx = decl.indexOf(':');
        if (idx > 0) {
          node.style.setProperty(decl.slice(0, idx).trim(), decl.slice(idx + 1).trim());
        }
      }
    } else {
      node.setAttribute(k, String(v));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(typeof child === 'string'
      ? document.createTextNode(_trDom(child))
      : (typeof child === 'number' ? document.createTextNode(String(child)) : child));
  }
  return node;
}

export function clear(node) {
  while (node && node.firstChild) node.removeChild(node.firstChild);
}

export function announce(message) {
  const sr = document.getElementById('srAnnouncer') || document.getElementById('toastRegion');
  if (!sr) return;
  if (sr.id === 'srAnnouncer') {
    sr.textContent = '';
    const _raf = typeof globalThis.requestAnimationFrame === "function" ? globalThis.requestAnimationFrame.bind(globalThis) : (cb => setTimeout(cb, 0));
    _raf(() => { sr.textContent = String(message); });
  }
}

export function showToast(message, options = {}) {
  const stack = document.getElementById('toastStack') || document.getElementById('toastRegion');
  if (!stack) return;
  const duration = options.durationMs ?? (options.onUndo ? 6000 : 4500);
  const toneClass = options.tone ? ` toast-${options.tone}` : '';

  while (stack.children.length >= 3) {
    const removable = [...stack.children].find(n => !n.querySelector('.toast-action-btn')) || stack.firstElementChild;
    if (removable) removable.remove(); else break;
  }
  const toast = el('div', { class: `toast${toneClass}`, role: 'status' }, [
    el('span', { class: 'toast-msg', text: message }),
    options.onUndo
      ? el('button', {
          type: 'button',
          class: 'toast-action-btn',
          text: options.undoLabel || 'Undo',
          onClick: () => {
            triggerTactileHaptic('light');
            toast.remove();
            options.onUndo();
          }
        })
      : null
  ]);

  stack.appendChild(toast);
  announce(message);
  setTimeout(() => { if (toast.isConnected) toast.remove(); }, duration);
  return toast;
}

export function trapFocus(container) {
  const selector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const focusables = () => [...container.querySelectorAll(selector)];
  const first = focusables()[0];
  if (first) first.focus();

  function onKeyDown(e) {
    if (e.key !== 'Tab') return;
    const list = focusables();
    if (!list.length) return;
    const f = list[0];
    const l = list[list.length - 1];
    if (e.shiftKey && document.activeElement === f) {
      e.preventDefault();
      l.focus();
    } else if (!e.shiftKey && document.activeElement === l) {
      e.preventDefault();
      f.focus();
    }
  }
  container.addEventListener('keydown', onKeyDown);
  return () => container.removeEventListener('keydown', onKeyDown);
}

/**
 * Wave 1 (v19.6): Rejects javascript:, data:, and non-HTTPS schemes on external links.
 * Returns normalized HTTPS URL string or empty string if unsafe.
 */
export function safeHttpsUrl(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return '';
  try {
    const parsed = new URL(input);
    if (parsed.protocol !== 'https:') return '';
    return parsed.href;
  } catch {
    return '';
  }
}

/* ===== v19.8 CHUNK 1A-2 UX & NATIVE PLATFORM HELPERS ===== */

export function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

export function runViewTransition(updateFn) {
  if (typeof updateFn !== 'function') return;
  if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) {
    try {
      const vt = document.startViewTransition(() => { updateFn(); });
      vt?.ready?.catch?.(() => {});
      vt?.finished?.catch?.(() => {});
      vt?.updateCallbackDone?.catch?.(() => {});
      return;
    } catch { /* fall through cleanly */ }
  }
  updateFn();
}

export function scrollToWorkspaceTop({ smooth = false } = {}) {
  const behavior = smooth && !prefersReducedMotion() ? 'smooth' : 'auto';
  try {
    window.scrollTo({ top: 0, behavior });
  } catch {
    window.scrollTo(0, 0);
  }
  const main = document.getElementById('mainView');
  if (main && typeof main.scrollTo === 'function') {
    main.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function setMenuScrollLock(locked) {
  document.body.classList.toggle('menu-scroll-locked', Boolean(locked));
}

// Screen Wake Lock API (Idea #19) — auto-releases on close, re-acquires while card stays open
let activeWakeLock = null;
let wakeLockDesired = false;

export async function acquireWakeLock() {
  wakeLockDesired = true;
  if (!('wakeLock' in navigator) || typeof navigator.wakeLock.request !== 'function') return false;
  try {
    if (activeWakeLock && !activeWakeLock.released) return true;
    activeWakeLock = await navigator.wakeLock.request('screen');
    activeWakeLock.addEventListener('release', () => { activeWakeLock = null; });
    return true;
  } catch {
    return false;
  }
}

export async function releaseWakeLock() {
  wakeLockDesired = false;
  if (activeWakeLock) {
    try { await activeWakeLock.release(); } catch { /* already released */ }
    activeWakeLock = null;
  }
}

export function isWakeLockActive() {
  return Boolean(activeWakeLock && !activeWakeLock.released);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && wakeLockDesired) {
    acquireWakeLock().catch(() => {});
  }
});

// 1-Tap Native OS Share Sheet w/ Clipboard Fallback (Idea #20)
export async function nativeShareOrCopy({ title = 'Splice™', text = '', url = window.location.href } = {}) {
  const shareUrl = safeHttpsUrl(url) || window.location.href;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return { ok: true, method: 'share' };
    } catch (err) {
      if (err && err.name === 'AbortError') return { ok: false, method: 'cancelled' };
    }
  }
  const combined = [text, shareUrl].filter(Boolean).join('\n');
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(combined);
      showToast('Copied to clipboard — ready to paste into Messages or email.');
      return { ok: true, method: 'clipboard' };
    } catch { /* fall through */ }
  }
  return { ok: false, method: 'unsupported' };
}

// v28.2.0 Zero-Cost Global Messaging Handoff (WhatsApp & Telegram — $0 telecom overhead)
export function buildWhatsAppShareUrl(text = '', url = window.location.href) {
  const shareUrl = safeHttpsUrl(url) || window.location.href;
  const body = [String(text || '').trim(), shareUrl].filter(Boolean).join('\n');
  return `https://wa.me/?text=${encodeURIComponent(body)}`;
}

export function buildTelegramShareUrl(text = '', url = window.location.href) {
  const shareUrl = safeHttpsUrl(url) || window.location.href;
  return `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(String(text || '').trim())}`;
}

export function openZeroCostMessengerShare(channel = 'whatsapp', { text = '', url = window.location.href } = {}) {
  const target = channel === 'telegram'
    ? buildTelegramShareUrl(text, url)
    : buildWhatsAppShareUrl(text, url);
  window.open(target, '_blank', 'noopener,noreferrer');
  return { ok: true, channel, url: target };
}

// Calm Leader-Only App Badge (Idea #20) — never used for routine member announcements
export function setLeaderAppBadge(urgentCount = 0) {
  if (typeof navigator.setAppBadge !== 'function') return;
  const n = Math.max(0, Number(urgentCount) || 0);
  try {
    if (n > 0) navigator.setAppBadge(n).catch(() => {});
    else if (typeof navigator.clearAppBadge === 'function') navigator.clearAppBadge().catch(() => {});
  } catch { /* ignore unsupported platforms */ }
}

export function clearLeaderAppBadge() {
  if (typeof navigator.clearAppBadge === 'function') {
    try { navigator.clearAppBadge().catch(() => {}); } catch { /* ignore */ }
  }
}

// Standardized "Trust & Origin" Micro-Footer for Smart Cards
export function createTrustFooter({ source = '', freshness = '', onShowOriginal = null, showOriginalLabel = 'Show Original' } = {}) {
  const parts = [source, freshness].filter(Boolean).join(' · ');
  return el('div', { class: 'trust-footer' }, [
    el('span', { class: 'trust-footer-text', text: parts }),
    typeof onShowOriginal === 'function'
      ? el('button', { type: 'button', class: 'trust-footer-btn', text: showOriginalLabel, onClick: onShowOriginal })
      : null
  ]);
}

// Warm Linen Skeleton Placeholder List (Zero Harsh Spinners)
export function createSkeletonList(rows = 3) {
  const items = [];
  for (let i = 0; i < rows; i++) {
    items.push(
      el('div', { class: 'skeleton-row', 'aria-hidden': 'true' }, [
        el('div', { class: 'skeleton-line skeleton-title' }),
        el('div', { class: 'skeleton-line skeleton-sub' })
      ])
    );
  }
  return el('div', { class: 'skeleton-list', 'aria-busy': 'true', 'aria-label': 'Loading content' }, items);
}

// 6-Second Undoable Routine Send w/ pagehide / sendBeacon flush (Pre-Mortem Drop A Fix)
export function scheduleUndoableSend({
  label = 'Sending in 6 seconds…',
  delayMs = 6000,
  onCommit,
  onUndo,
  onPostCommitUndo = null,
  sensitive = false,
  category = 'general',
  beaconUrl = '',
  beaconPayload = null
} = {}) {
  const tierBUndoId = 'send_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  let settled = false;
  let timerId = null;

  const cleanup = () => {
    window.removeEventListener('pagehide', flushNow);
    document.removeEventListener('visibilitychange', onVisChange);
    if (timerId) window.clearTimeout(timerId);
  };

  const commit = (fromHide = false) => {
    if (settled) return;
    settled = true;
    cleanup();
    if (fromHide && beaconUrl && typeof navigator.sendBeacon === 'function') {
      try {
        const blob = new Blob([JSON.stringify(beaconPayload || {})], { type: 'application/json' });
        navigator.sendBeacon(beaconUrl, blob);
        return;
      } catch { /* fall through to onCommit */ }
    }
    if (typeof onCommit === 'function') onCommit();
    if (!sensitive && typeof onPostCommitUndo === 'function') {
      recordReversibleAction({ id: tierBUndoId, label, category, sensitive: false, onUndo: onPostCommitUndo });
    } else {
      removeReversibleActionById(tierBUndoId);
    }
  };

  const flushNow = () => commit(true);
  const onVisChange = () => {
    if (document.visibilityState === 'hidden') commit(true);
  };

  window.addEventListener('pagehide', flushNow);
  document.addEventListener('visibilitychange', onVisChange);
  timerId = window.setTimeout(() => commit(false), delayMs);

  showToast(label, {
    durationMs: delayMs,
    undoLabel: 'Undo',
    onUndo: () => {
      if (settled) return;
      settled = true;
      cleanup();
      removeReversibleActionById(tierBUndoId);
      if (typeof onUndo === 'function') onUndo();
      showToast('Cancelled — nothing was sent.');
    }
  });

  if (!sensitive) {
    recordReversibleAction({
      id: tierBUndoId,
      label,
      detail: 'Pending send',
      category,
      sensitive: false,
      onUndo: () => {
        if (settled) return;
        settled = true;
        cleanup();
        if (typeof onUndo === 'function') onUndo();
      }
    });
  }

  return {
    cancel: () => {
      if (settled) return;
      settled = true;
      cleanup();
    }
  };
}

// Client-Side Church Front Porch Photo Compressor (WebP w/ Verified MIME + JPEG Fallback, <=60 KB)
export async function compressPorchPhoto(file, { maxWidth = 1200, maxBytes = 60 * 1024 } = {}) {
  if (!file || !file.type?.startsWith('image/')) {
    return { ok: false, error: 'Please select a standard image file (JPG, PNG, or WebP).' };
  }
  const imgUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Could not decode image.'));
      i.src = imgUrl;
    });

    const scale = Math.min(1, maxWidth / Math.max(1, img.naturalWidth));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    const encode = (mime, quality) =>
      new Promise(resolve => canvas.toBlob(b => resolve(b), mime, quality));

    let mime = 'image/webp';
    let blob = await encode(mime, 0.82);
    // Safari/older browsers may ignore image/webp and emit PNG — detect & fall back to JPEG
    if (!blob || blob.type !== 'image/webp') {
      mime = 'image/jpeg';
      blob = await encode(mime, 0.8);
    }

    let q = 0.72;
    while (blob && blob.size > maxBytes && q >= 0.36) {
      blob = await encode(mime, q);
      q -= 0.12;
    }

    if (!blob || blob.size > maxBytes) {
      return { ok: false, error: 'Image is still above 60 KB after compression. Try a simpler photo.' };
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read compressed image.'));
      reader.readAsDataURL(blob);
    });

    return { ok: true, dataUrl, bytes: blob.size, mime: blob.type, width, height };
  } catch (err) {
    return { ok: false, error: err?.message || 'Unable to process image.' };
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}
// ===== v21.2.0 TOUCH SWIPE-ROW TRIAGE ACCELERATOR (THINGS 3 / iOS MAIL PATTERN) =====
export function attachSwipeRowActions(rowEl, { onSwipeRight = null, onSwipeLeft = null } = {}) {
  if (!rowEl) return;
  rowEl.__spliceSwipeHandlers = { onSwipeRight, onSwipeLeft };
}

let swipeRowsWired = false;
const POSITIVE_ROW_BTN_RE = /\b(Done|Log Warm Touch|Cover This|Mark Covered|Assign to Me|Approve|Rejoice|Accept)\b/i;
const HANDOFF_ROW_BTN_RE = /\b(Hand Off|Hand to Care Team|Swap|Not Right Now|Dismiss)\b/i;

export function initTouchRowSwipeAccelerator() {
  if (swipeRowsWired || typeof document === 'undefined') return;
  swipeRowsWired = true;
  let activeRow = null;
  let startX = 0;
  let startY = 0;

  document.addEventListener('touchstart', e => {
    if (getDeviceProfile().pointer !== 'coarse' || e.touches.length !== 1) return;
    if (e.target.closest('input, textarea, select, .peek-strip, .mobile-jump-strip, .mosaic-archetype-strip')) return;
    const row = e.target.closest('#layerContent .data-row');
    if (!row) return;
    activeRow = row;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (!activeRow || !e.changedTouches.length) { activeRow = null; return; }
    const row = activeRow;
    activeRow = null;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 76 || Math.abs(dx) < Math.abs(dy) * 2.2) return;

    const custom = row.__spliceSwipeHandlers;
    const btns = [...row.querySelectorAll("button:not([disabled])")];
    if (dx > 0) {
      if (typeof custom?.onSwipeRight === "function") { triggerTactileHaptic("confirm"); custom.onSwipeRight(); return; }
      const posBtn = btns.find(b => POSITIVE_ROW_BTN_RE.test(b.textContent || ""));
      if (posBtn) { triggerTactileHaptic("confirm"); posBtn.click(); }
    } else {
      if (typeof custom?.onSwipeLeft === "function") { triggerTactileHaptic("medium"); custom.onSwipeLeft(); return; }
      const handBtn = btns.find(b => HANDOFF_ROW_BTN_RE.test(b.textContent || ""));
      if (handBtn) { triggerTactileHaptic("medium"); handBtn.click(); }
    }
  }, { passive: true });
}

// v2213SafeAppendChildren: guarantees null/undefined/boolean never throw WebIDL TypeError in real browsers
function _appendSafeChild(parent, child) {
  if (child === null || child === undefined || child === false || child === true) return;
  if (Array.isArray(child)) { for (const sub of child) _appendSafeChild(parent, sub); return; }
  if (typeof child === 'string' || typeof child === 'number') {
    parent.appendChild(document.createTextNode(String(child)));
    return;
  }
  if (typeof child === 'object' && child.nodeType) {
    parent.appendChild(child);
  }
}
export function el(tag, attrs = {}, children = []) {
  const cleanAttrs = {};
  if (attrs && typeof attrs === "object" && !Array.isArray(attrs) && !attrs.nodeType) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      cleanAttrs[k] = v;
    }
  }
  const rawKids = (Array.isArray(attrs) || (attrs && attrs.nodeType) || typeof attrs === "string") ? attrs : children;
  const flatKids = [];
  const collect = item => {
    if (item === null || item === undefined || item === false || item === true) return;
    if (Array.isArray(item)) { for (const x of item) collect(x); return; }
    flatKids.push(item);
  };
  collect(rawKids);
  return _rawEl(tag, cleanAttrs, flatKids);
}

// ===== v22.2.1 WAVE 1 (CHUNK W1-2): ZERO-TRACE TWO-TIER SAFE UNDO (VOLATILE MEMORY ONLY) =====
const SAFE_UNDO_MAX_ITEMS = 10;
const SAFE_UNDO_DEFAULT_TTL_MS = 30 * 60 * 1000;
const safeUndoMemoryStack = [];

function emitUndoStackChanged() {
  if (typeof document !== "undefined" && typeof CustomEvent === "function" && typeof document.dispatchEvent === "function") {
    try { document.dispatchEvent(new CustomEvent("splice:undo-stack-changed")); } catch {}
  }
}

function pruneExpiredUndoEntries(now = Date.now()) {
  for (let i = safeUndoMemoryStack.length - 1; i >= 0; i--) {
    if (safeUndoMemoryStack[i].expiresAt <= now) safeUndoMemoryStack.splice(i, 1);
  }
}

function removeReversibleActionById(id) {
  if (!id) return false;
  const idx = safeUndoMemoryStack.findIndex(e => e.id === id);
  if (idx === -1) return false;
  safeUndoMemoryStack.splice(idx, 1);
  emitUndoStackChanged();
  return true;
}

export function recordReversibleAction({
  id = "",
  label = "",
  detail = "",
  category = "general",
  sensitive = false,
  ttlMs = SAFE_UNDO_DEFAULT_TTL_MS,
  onUndo = null
} = {}) {
  const cat = String(category || "general").toLowerCase();
  const inCalmMode = typeof document !== "undefined" && Boolean(document.body?.classList?.contains("calm-active"));
  // Strict Zero-Trace Privacy Wall: never store crisis, pastor, or calm-mode actions in Tier-B session history
  if (sensitive || inCalmMode || cat === "crisis" || cat === "pastor" || cat === "safety") return null;
  const cleanLabel = String(label || "").trim();
  if (!cleanLabel || typeof onUndo !== "function") return null;

  const now = Date.now();
  pruneExpiredUndoEntries(now);
  const actionId = id ? String(id) : ("undo_" + now + "_" + Math.random().toString(36).slice(2, 6));
  const existingIdx = safeUndoMemoryStack.findIndex(e => e.id === actionId);
  if (existingIdx !== -1) safeUndoMemoryStack.splice(existingIdx, 1);

  safeUndoMemoryStack.unshift({
    id: actionId,
    label: cleanLabel.slice(0, 120),
    detail: String(detail || "").trim().slice(0, 120),
    category: cat,
    createdAt: now,
    expiresAt: now + Math.max(5000, Number(ttlMs) || SAFE_UNDO_DEFAULT_TTL_MS),
    onUndo
  });
  if (safeUndoMemoryStack.length > SAFE_UNDO_MAX_ITEMS) {
    safeUndoMemoryStack.length = SAFE_UNDO_MAX_ITEMS;
  }
  emitUndoStackChanged();
  return actionId;
}

export function getReversibleActions(now = Date.now()) {
  pruneExpiredUndoEntries(now);
  return safeUndoMemoryStack.map(e => ({
    id: e.id,
    label: e.label,
    detail: e.detail,
    category: e.category,
    createdAt: e.createdAt,
    expiresAt: e.expiresAt
  }));
}

export function undoReversibleAction(id = "") {
  pruneExpiredUndoEntries(Date.now());
  if (!safeUndoMemoryStack.length) return { ok: false };
  const idx = id ? safeUndoMemoryStack.findIndex(e => e.id === id) : 0;
  if (idx === -1) return { ok: false };
  const [entry] = safeUndoMemoryStack.splice(idx, 1);
  try {
    entry.onUndo();
  } finally {
    emitUndoStackChanged();
  }
  return { ok: true, id: entry.id, label: entry.label };
}

export function clearAllReversibleActions() {
  safeUndoMemoryStack.length = 0;
  emitUndoStackChanged();
}

// ===== v25.6.0 TRAIN R1: WARM-INK DUOTONE SVG ICON ENGINE & WCAG 2.4.11 FOCUS GUARD =====
const SVG_NS = 'http://www.w3.org/2000/svg';
export const DUOTONE_ICON_PATHS = Object.freeze({
  /* v30 Wave 1A: 6-Family Low-Similarity Pre-Attentive Silhouettes */
  pre_meal: {
    fill: 'M4 12h16a7 7 0 0 1-14 0Z',
    stroke: 'M3 12h18M5 12a7 7 0 0 0 14 0M9 6c0 1.4 1 1.8 1 3M14 5c0 1.6 1 2 1 3.5'
  },
  pre_ride: {
    fill: 'M5 13h14l-1.5-4.5A2 2 0 0 0 15.6 7H8.4a2 2 0 0 0-1.9 1.5L5 13Z',
    stroke: 'M3 14h18v3a1 1 0 0 1-1 1h-1a2 2 0 1 1-4 0H9a2 2 0 1 1-4 0H4a1 1 0 0 1-1-1v-3Zm2-1 1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13'
  },
  pre_home: {
    fill: 'M5 11.5 12 5l7 6.5V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7.5Z',
    stroke: 'M3 11.5 12 4l9 7.5M5.5 10.5V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-8.5M10 20v-5h4v5'
  },
  pre_visit: {
    fill: 'M12 20s-7-4.4-7-9.6A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7 3.2C19 15.6 12 20 12 20Z',
    stroke: 'M12 20s-7-4.4-7-9.6A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7 3.2C19 15.6 12 20 12 20Z'
  },
  pre_safety: {
    fill: 'M12 3 5 6v5.5c0 4.6 3 8.2 7 9.5 4-1.3 7-4.9 7-9.5V6l-7-3Z',
    stroke: 'M12 3 5 6v5.5c0 4.6 3 8.2 7 9.5 4-1.3 7-4.9 7-9.5V6l-7-3Zm0 5v4.5m0 3.2h.01'
  },
  pre_admin: {
    fill: 'M6 4h8l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z',
    stroke: 'M6 4h8l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm8 0v4h4M8.5 12h7M8.5 15.5h5'
  },
  porch: {
    fill: 'M5 11l7-6 7 6v8H5z',
    stroke: 'M3 11.5L12 4l9 7.5M6 10.5V19h12v-8.5M9 19v-4h6v4M12 7.5v1.5'
  },
  pitchin: {
    fill: 'M7 11.5c1.5-2 4-2 5.5 0l3.5 3.5-3 3-6-3.5z',
    stroke: 'M3.5 12.5l4-3.5c1.4-1.1 3.3-1 4.6.2l2.4 2.3c1.1 1 2.8 1 3.9 0l2.1-2M6 15.5l4.8 3.2c1.4.9 3.2.8 4.5-.2l4.2-3.5'
  },
  together: {
    fill: 'M5 13h14a7 7 0 0 1-14 0z',
    stroke: 'M4 13h16a8 8 0 0 1-16 0zM7 20h10M9.5 6.5c0 1.2 1 1.8 1 3M13.5 6c0 1.3 1 1.9 1 3.2'
  },
  myhouse: {
    fill: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11z',
    stroke: 'M3.5 6.5A2.5 2.5 0 0 1 6 4h12a2.5 2.5 0 0 1 2.5 2.5v11A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-11zM12 15.6c-1.8-1.3-3.2-2.5-3.2-4a1.9 1.9 0 0 1 3.2-1.3 1.9 1.9 0 0 1 3.2 1.3c0 1.5-1.4 2.7-3.2 4z'
  },
  desk: {
    fill: 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z',
    stroke: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM15.2 8.8l-2 4.4-4.4 2 2-4.4 4.4-2z'
  },
  'door-help': {
    fill: 'M5 16a7 7 0 0 1 14 0H5z',
    stroke: 'M3 16.5h18M4.5 16.5a7.5 7.5 0 0 1 15 0M12 7v2M10.5 7h3M6.5 19.5h11'
  },
  'door-prayer': {
    fill: 'M12 5.5c-2.3 2.4-4 5.4-4 8.5V19h8v-5c0-3.1-1.7-6.1-4-8.5z',
    stroke: 'M12 4.5v14.5M12 5.5c-2.4 2.3-4.2 5.4-4.2 8.7V19h8.4v-4.8c0-3.3-1.8-6.4-4.2-8.7zM6 19h12'
  },
  'door-pastor': {
    fill: 'M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-6l-4 3.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7z',
    stroke: 'M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H11l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-7zM12 7.2v5.4M9.6 9.6h4.8'
  },
  'door-crisis': {
    fill: 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15z',
    stroke: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8.5v7M8.5 12h7'
  },
  glasses: {
    fill: 'M4.5 12.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0zm9 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0z',
    stroke: 'M4 12.5a3.2 3.2 0 1 0 6.4 0 3.2 3.2 0 0 0-6.4 0zm9.6 0a3.2 3.2 0 1 0 6.4 0 3.2 3.2 0 0 0-6.4 0zM10.4 12.2h3.2M4 12L2.8 9.5M20 12l1.2-2.5'
  },
  speaker: {
    fill: 'M5 9.5h3.5L13 6v12l-4.5-3.5H5z',
    stroke: 'M4.5 9.5h3.8L13 5.8v12.4l-4.7-3.7H4.5v-5zM16.2 9.2a4.2 4.2 0 0 1 0 5.6M18.8 7a7.5 7.5 0 0 1 0 10'
  }
});

export function iconEl(name, { size = 18, className = '' } = {}) {
  const def = DUOTONE_ICON_PATHS[name] || DUOTONE_ICON_PATHS.porch;
  if (typeof document === 'undefined' || typeof document.createElementNS !== 'function') {
    return _rawEl('span', { class: ('splice-svg-ico ' + className).trim(), 'aria-hidden': 'true' });
  }
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('class', ('splice-svg-ico ' + className).trim());
  if (def.fill) {
    const fillPath = document.createElementNS(SVG_NS, 'path');
    fillPath.setAttribute('d', def.fill);
    fillPath.setAttribute('fill', 'currentColor');
    fillPath.setAttribute('fill-opacity', '0.18');
    svg.appendChild(fillPath);
  }
  const strokePath = document.createElementNS(SVG_NS, 'path');
  strokePath.setAttribute('d', def.stroke);
  strokePath.setAttribute('fill', 'none');
  strokePath.setAttribute('stroke', 'currentColor');
  strokePath.setAttribute('stroke-width', '1.85');
  strokePath.setAttribute('stroke-linecap', 'round');
  strokePath.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(strokePath);
  return svg;
}

let _focusGuardWired = false;
export function initFocusNotObscuredGuard() {
  if (_focusGuardWired || typeof window === 'undefined' || typeof document === 'undefined') return;
  _focusGuardWired = true;
  document.addEventListener('focusin', e => {
    const elTarget = e.target;
    if (!elTarget || typeof elTarget.getBoundingClientRect !== 'function') return;
    if (elTarget.closest?.('#appHeader, #mobileDock, #shellRoot')) return;
    const rect = elTarget.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return;
    const hdr = document.getElementById('appHeader');
    const dock = document.getElementById('mobileDock');
    const topSafe = (hdr ? hdr.getBoundingClientRect().bottom : 0) + 10;
    const dockRect = (dock && !dock.hidden) ? dock.getBoundingClientRect() : null;
    const botSafe = (dockRect && dockRect.height > 0 && dockRect.top > 120) ? (dockRect.top - 10) : (window.innerHeight - 10);
    if (rect.top < topSafe) {
      window.scrollBy({ top: rect.top - topSafe, behavior: 'auto' });
    } else if (rect.bottom > botSafe) {
      window.scrollBy({ top: rect.bottom - botSafe, behavior: 'auto' });
    }
  }, { passive: true });
}

/**
 * Splice™ v26.0 — Card-Level Error Boundary (Gate 79)
 * Isolates widget/card render errors so one bad card never blanks the whole space.
 */
export function safeMount(container, renderFn, opts = {}) {
  if (!container) return null;
  const fallbackLabel = opts.fallbackLabel || "This section could not load right now.";
  const code = opts.code || "SP-UI-01";
  try {
    return typeof renderFn === "function" ? renderFn(container) : null;
  } catch (err) {
    if (typeof opts.onError === "function") opts.onError(err);
    const wrap = document.createElement("div");
    wrap.className = "safe-mount-fallback";
    wrap.setAttribute("role", "alert");
    const msg = document.createElement("p");
    msg.textContent = fallbackLabel;
    const meta = document.createElement("small");
    meta.textContent = code;
    wrap.appendChild(msg);
    wrap.appendChild(meta);
    if (typeof opts.onRetry === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-ghost";
      btn.textContent = "Reload this card";
      btn.addEventListener("click", () => {
        wrap.remove();
        safeMount(container, renderFn, opts);
      });
      wrap.appendChild(btn);
    }
    container.appendChild(wrap);
    return null;
  }
}

/**
 * Splice™ v26.0 — Deterministic WCAG Contrast Helper (Gate 70)
 * Computes >=4.5:1 (or >=7:1 high-contrast) warm charcoal/linen ink on any church accent.
 */
export function relativeLuminance(hex) {
  const clean = String(hex || "").replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map(c => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return 0;
  const [r, g, b] = [0, 2, 4].map(i => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function pickAccessibleInk(bgHex, { darkInk = "#1e2320", lightInk = "#faf8f5" } = {}) {
  return contrastRatio(bgHex, darkInk) >= contrastRatio(bgHex, lightInk) ? darkInk : lightInk;
}


// === v30 Wave 1A: Pre-Attentive Visual Scanning Helpers (Amended #1163, #1231-#1250) ===
export const PRE_ATTENTIVE_FAMILIES = Object.freeze({
  meal:   { icon: 'pre_meal',   cls: 'anchor-meal' },
  ride:   { icon: 'pre_ride',   cls: 'anchor-ride' },
  home:   { icon: 'pre_home',   cls: 'anchor-home' },
  visit:  { icon: 'pre_visit',  cls: 'anchor-visit' },
  safety: { icon: 'pre_safety', cls: 'anchor-safety' },
  admin:  { icon: 'pre_admin',  cls: 'anchor-admin' }
});

export function classifyPreAttentiveFamily(iconOrHint = '', title = '') {
  const s = (String(iconOrHint || '') + ' ' + String(title || '')).toLowerCase();
  if (/meal|food|soup|dinner|table|bread|cook|freezer|pantry|pan|🍲|🍽|🥘|🥗|🍞|☕|🧊/.test(s)) return 'meal';
  if (/ride|drive|car|route|map|milk|errand|pharm|pickup|transit|moving|reloc|🚗|🚙|🗺|🧭|🧳|🚌/.test(s)) return 'ride';
  if (/safety|shield|crisis|harbor|screen|alert|urgent|storm|weather|aed|lock|key|passkey|rest|sabbath|🚨|🛡|🔒|🔑|⛈|🩺|⚠|🛑/.test(s)) return 'safety';
  if (/visit|pray|heart|grief|homebound|communion|care|shepherd|watch|thank|bless|talk|friend|welcome|neighbor|fellow|walk|listen|💛|❤|🙏|🕊|🤝|💬|🌿|🕯|👋|🌱/.test(s)) return 'visit';
  if (/home|house|yard|snow|lawn|shed|tool|church|building|porch|shutoff|kiosk|repair|ramp|🏠|🏡|🔧|🛠|🧹|❄|🚪/.test(s)) return 'home';
  return 'admin';
}

export function renderPreAttentiveBadge(iconOrHint = '', { title = '', family = '', size = 18, className = '' } = {}) {
  const famKey = PRE_ATTENTIVE_FAMILIES[family] ? family : classifyPreAttentiveFamily(iconOrHint, title);
  const fam = PRE_ATTENTIVE_FAMILIES[famKey] || PRE_ATTENTIVE_FAMILIES.admin;
  return el('span', {
    class: ('pre-anchor-well ' + fam.cls + ' ' + className).trim(),
    'aria-hidden': 'true',
    'data-pre-family': famKey
  }, [iconEl(fam.icon, { size })]);
}

export function createAnchoredRow({
  family = '',
  iconHint = '',
  title = '',
  leadStem = '',
  detail = '',
  effort = '',
  dest = 'sheet',
  status = '',
  onClick = null,
  className = ''
} = {}) {
  const destGlyph = dest === 'file' ? '↓' : dest === 'external' ? '↗' : dest === 'none' ? '' : '›';
  const tag = typeof onClick === 'function' ? 'button' : 'div';
  const attrs = { class: ('pre-anchored-row ' + className).trim() };
  if (tag === 'button') {
    attrs.type = 'button';
    attrs.onClick = onClick;
  }
  const textCol = el('span', { class: 'pre-row-text' }, [
    el('span', { class: 'pre-row-title-line' }, [
      status ? el('span', { class: 'pre-status-pip status-' + status, 'aria-hidden': 'true' }) : null,
      leadStem ? el('strong', { class: 'pre-lead-stem', text: leadStem }) : null,
      title ? el('span', { class: leadStem ? 'pre-row-rest' : 'pre-row-main', text: leadStem ? ' — ' + title : title }) : null
    ].filter(Boolean)),
    detail ? el('span', { class: 'pre-row-detail muted', text: detail }) : null
  ].filter(Boolean));

  const trail = (effort || destGlyph)
    ? el('span', { class: 'pre-row-trail' }, [
        effort ? el('span', { class: 'pre-effort-pill', text: effort }) : null,
        destGlyph ? el('span', { class: 'pre-dest-glyph', 'aria-hidden': 'true', text: destGlyph }) : null
      ].filter(Boolean))
    : null;

  return el(tag, attrs, [
    el('span', { class: 'pre-anchor-lane', 'aria-hidden': 'true' }, [
      renderPreAttentiveBadge(iconHint, { title: title || leadStem, family, size: 17 })
    ]),
    textCol,
    trail
  ].filter(Boolean));
}


// === v30.1 Wave 2B: Safari/WebKit IME Composition Guard (#1254) ===
let _lastImeCompositionEndMs = 0;
if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
  document.addEventListener('compositionend', e => {
    _lastImeCompositionEndMs = typeof e?.timeStamp === 'number' ? e.timeStamp : performance.now();
  }, true);
}

export function isImeComposingEvent(e) {
  if (!e) return false;
  if (e.isComposing || e.keyCode === 229 || e.which === 229) return true;
  if (_lastImeCompositionEndMs > 0) {
    const ts = typeof e.timeStamp === 'number' ? e.timeStamp : performance.now();
    if (ts >= _lastImeCompositionEndMs && (ts - _lastImeCompositionEndMs) < 50) return true;
  }
  return false;
}
