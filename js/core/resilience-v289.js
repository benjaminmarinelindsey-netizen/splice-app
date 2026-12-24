/**
 * Splice Together™ v28.9.0 — Resilience, Bottom-Slot Arbiter & Adaptive Physics
 * Zero-dependency browser/edge safeguards (captive-portal probe, clock skew,
 * single bottom-slot Undo pill, cross-tab storage awareness, View Transitions).
 */
const STEADY_KEY = 'splice_v289_steady_screen';
const OUTDOOR_KEY = 'splice_v289_outdoor_crisp';

let _clockSkewMs = 0;
let _undoTimer = null;
let _undoEl = null;

export function getCorrectedNow() {
  return Date.now() + _clockSkewMs;
}

export function getClockSkewMs() {
  return _clockSkewMs;
}

export function runViewTransition(fn) {
  if (typeof fn !== 'function') return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && typeof document.startViewTransition === 'function') {
    try {
      document.startViewTransition(() => fn());
      return;
    } catch { /* fallback to sync call */ }
  }
  fn();
}

export function isSteadyScreenMode() {
  try { return localStorage.getItem(STEADY_KEY) === '1'; } catch { return false; }
}

export function setSteadyScreenMode(on) {
  try { localStorage.setItem(STEADY_KEY, on ? '1' : '0'); } catch {}
  document.documentElement.dataset.steadyScreen = on ? 'true' : 'false';
}

export function isOutdoorCrispMode() {
  try { return localStorage.getItem(OUTDOOR_KEY) === '1'; } catch { return false; }
}

export function setOutdoorCrispMode(on) {
  try { localStorage.setItem(OUTDOOR_KEY, on ? '1' : '0'); } catch {}
  document.documentElement.dataset.outdoorCrisp = on ? 'true' : 'false';
}

function setPreemptedBottomBars(preempt) {
  document.querySelectorAll('.active-stop-bar, #activeStopBar').forEach(node => {
    if (preempt) node.setAttribute('data-bus-preempted', '1');
    else node.removeAttribute('data-bus-preempted');
  });
}

export function dismissUndoPill() {
  if (_undoTimer) { clearTimeout(_undoTimer); _undoTimer = null; }
  if (_undoEl && _undoEl.parentNode) _undoEl.parentNode.removeChild(_undoEl);
  _undoEl = null;
  setPreemptedBottomBars(false);
}

export function showUndoPill({ message, onUndo, durationMs = 8000 } = {}) {
  dismissUndoPill();
  setPreemptedBottomBars(true);

  const pill = document.createElement('div');
  pill.className = 'v289-undo-pill';
  pill.setAttribute('role', 'status');
  pill.setAttribute('aria-live', 'polite');

  const msg = document.createElement('span');
  msg.className = 'v289-undo-msg';
  msg.textContent = String(message || 'Updated.');

  const actions = document.createElement('div');
  actions.className = 'v289-undo-actions';

  if (typeof onUndo === 'function') {
    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'btn btn-amber btn-sm';
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => {
      dismissUndoPill();
      try { onUndo(); } catch {}
    });
    actions.appendChild(undoBtn);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'btn btn-neutral btn-sm';
  closeBtn.setAttribute('aria-label', 'Dismiss notice');
  closeBtn.textContent = 'OK';
  closeBtn.addEventListener('click', dismissUndoPill);
  actions.appendChild(closeBtn);

  pill.appendChild(msg);
  pill.appendChild(actions);
  document.body.appendChild(pill);
  _undoEl = pill;

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced && navigator.vibrate) {
    try { navigator.vibrate(12); } catch {}
  }

  _undoTimer = setTimeout(dismissUndoPill, Math.max(2500, durationMs));
}

export async function probeEdgeReachability() {
  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    return { ok: true, local: true };
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3500);
  try {
    const res = await fetch('/api/__health', {
      method: 'HEAD',
      cache: 'no-store',
      signal: ctrl.signal
    });
    clearTimeout(timer);
    const srvDate = res.headers.get('date');
    if (srvDate) {
      const parsed = Date.parse(srvDate);
      if (Number.isFinite(parsed)) {
        _clockSkewMs = parsed - Date.now();
        window.__spliceClockSkewMs = _clockSkewMs;
      }
    }
    const trueEdge = res.status === 204 || res.headers.get('x-splice-health') === '1';
    if (!trueEdge) {
      document.documentElement.dataset.netDegraded = 'captive';
      const st = document.getElementById('syncStatusText');
      if (st) st.textContent = 'Captive Wi-Fi';
      return { ok: false, reason: 'captive_portal' };
    }
    delete document.documentElement.dataset.netDegraded;
    return { ok: true, skewMs: _clockSkewMs };
  } catch {
    clearTimeout(timer);
    document.documentElement.dataset.netDegraded = 'offline';
    return { ok: false, reason: 'timeout_or_offline' };
  }
}

export function initResilienceV289() {
  if (window.__spliceV289Booted) return;
  window.__spliceV289Booted = true;

  if (isSteadyScreenMode()) document.documentElement.dataset.steadyScreen = 'true';
  if (isOutdoorCrispMode()) document.documentElement.dataset.outdoorCrisp = 'true';

  // Request persistent storage silently when installed as standalone PWA
  if (navigator.storage && typeof navigator.storage.persist === 'function') {
    navigator.storage.persist().catch(() => {});
  }

  // Multi-tab localStorage sync awareness (prevents silent last-write-wins surprises)
  window.addEventListener('storage', ev => {
    if (!ev.key || !ev.key.includes('state_v19')) return;
    window.dispatchEvent(new CustomEvent('splice:cross-tab-sync', { detail: { key: ev.key } }));
  });

  // Captive-portal & clock-skew check on boot and reconnect
  window.addEventListener('online', () => { probeEdgeReachability(); });
  if (document.readyState === 'complete') probeEdgeReachability();
  else window.addEventListener('load', () => { probeEdgeReachability(); }, { once: true });

  window.spliceShowUndoPill = showUndoPill;
  window.spliceRunViewTransition = runViewTransition;
}
