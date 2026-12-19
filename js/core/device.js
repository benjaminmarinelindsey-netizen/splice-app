/**
 * Splice™ v22.1.0 — Adaptive Form-Factor, VisualViewport, CloseWatcher/History Coordinator & Haptics
 * Pure zero-import Tier-1 Core Module (100% acyclic; safe in Browser, Workers & Node E2E).
 */

export function classifyDeviceProfile({
  width = 1280,
  height = 800,
  pointerCoarse = false,
  pointerFine = true,
  hoverCapable = true,
  anyHoverCapable = true,
  anyPointerFine = true,
  maxTouchPoints = 0,
  uaMobile = false,
  platform = '',
  userAgent = '',
  standalone = false,
  windowControlsOverlay = false,
  embedded = false
} = {}) {
  const w = Math.max(1, Number(width) || 1280);
  const h = Math.max(1, Number(height) || 800);
  const shortEdge = Math.min(w, h);
  const isLandscape = w > h;
  const touches = Math.max(0, Number(maxTouchPoints) || 0);

  const isIpadDesktopMasquerade =
    (platform === 'MacIntel' && touches > 1) || /\biPad\b/i.test(String(userAgent || ''));
  const isPrimaryTouch = Boolean(
    pointerCoarse || uaMobile || isIpadDesktopMasquerade || (!pointerFine && touches > 0)
  );

  let device = 'desktop';
  if (isPrimaryTouch && (shortEdge < 600 || (isLandscape && h <= 520 && shortEdge < 640))) {
    device = isLandscape ? 'phone-landscape' : 'phone';
  } else if (isPrimaryTouch && shortEdge >= 600) {
    device = 'tablet';
  } else if (pointerFine && hoverCapable && touches > 0 && shortEdge >= 600) {
    device = 'touch-laptop';
  } else if (w < 640 && !hoverCapable) {
    device = isLandscape ? 'phone-landscape' : 'phone';
  }

  const windowMode = embedded
    ? 'embed'
    : (windowControlsOverlay ? 'wco' : (standalone ? 'standalone' : 'browser'));

  return {
    device,
    isPhone: device === 'phone' || device === 'phone-landscape',
    isPhoneLandscape: device === 'phone-landscape',
    isTablet: device === 'tablet',
    isTouchLaptop: device === 'touch-laptop',
    isDesktop: device === 'desktop' || device === 'touch-laptop',
    shortEdge,
    isLandscape,
    pointer: isPrimaryTouch ? 'coarse' : 'fine',
    hoverCapable: Boolean(hoverCapable),
    anyHoverCapable: Boolean(anyHoverCapable),
    anyPointerFine: Boolean(anyPointerFine),
    maxTouchPoints: touches,
    windowMode
  };
}

export function readLiveDeviceSnapshot() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return classifyDeviceProfile();
  }
  const mm = q => Boolean(window.matchMedia?.(q).matches);
  const wcoVisible = Boolean(
    navigator.windowControlsOverlay?.visible || mm('(display-mode: window-controls-overlay)')
  );
  const standalone = Boolean(
    wcoVisible || mm('(display-mode: standalone)') || navigator.standalone === true
  );
  let embedded = false;
  try {
    embedded =
      new URLSearchParams(window.location.search).get('embed') === '1' ||
      sessionStorage.getItem('splice_embed_mode') === '1';
  } catch { /* ignore storage restrictions */ }

  return classifyDeviceProfile({
    width: window.innerWidth || document.documentElement?.clientWidth || 1024,
    height: window.innerHeight || document.documentElement?.clientHeight || 768,
    pointerCoarse: mm('(pointer: coarse)'),
    pointerFine: mm('(pointer: fine)'),
    hoverCapable: mm('(hover: hover)'),
    anyHoverCapable: mm('(any-hover: hover)'),
    anyPointerFine: mm('(any-pointer: fine)'),
    maxTouchPoints: Number(navigator.maxTouchPoints || 0),
    uaMobile: Boolean(navigator.userAgentData?.mobile),
    platform: String(navigator.platform || ''),
    userAgent: String(navigator.userAgent || ''),
    standalone,
    windowControlsOverlay: wcoVisible,
    embedded
  });
}

let currentProfile = classifyDeviceProfile();
let engineInitialized = false;
const profileSubscribers = new Set();

function applyProfileToDocument(profile) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  root.dataset.device = profile.device;
  root.dataset.pointer = profile.pointer;
  root.dataset.anyHover = String(profile.anyHoverCapable);
  root.dataset.windowMode = profile.windowMode;
}

export function getDeviceProfile() {
  return currentProfile;
}

export function subscribeDeviceProfile(fn) {
  if (typeof fn !== 'function') return () => {};
  profileSubscribers.add(fn);
  return () => profileSubscribers.delete(fn);
}

export function initAdaptiveDeviceEngine() {
  currentProfile = readLiveDeviceSnapshot();
  applyProfileToDocument(currentProfile);
  if (engineInitialized || typeof window === 'undefined') return currentProfile;
  engineInitialized = true;

  let debounceTimer = null;
  const refresh = () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      const next = readLiveDeviceSnapshot();
      const changed =
        next.device !== currentProfile.device ||
        next.windowMode !== currentProfile.windowMode ||
        next.anyHoverCapable !== currentProfile.anyHoverCapable ||
        next.pointer !== currentProfile.pointer;
      currentProfile = next;
      applyProfileToDocument(next);
      if (changed) {
        for (const sub of profileSubscribers) {
          try { sub(next); } catch { /* isolate listener errors */ }
        }
      }
    }, 110);
  };

  window.addEventListener('resize', refresh, { passive: true });
  window.addEventListener('orientationchange', refresh, { passive: true });

  for (const mq of [
    '(pointer: coarse)',
    '(any-hover: hover)',
    '(display-mode: standalone)',
    '(display-mode: window-controls-overlay)'
  ]) {
    const list = window.matchMedia?.(mq);
    if (list?.addEventListener) list.addEventListener('change', refresh);
  }

  if (navigator.windowControlsOverlay?.addEventListener) {
    navigator.windowControlsOverlay.addEventListener('geometrychange', refresh);
  }

  return currentProfile;
}

// ===== VISUAL VIEWPORT KEYBOARD TRACKER & iOS STANDALONE SHRINK HEALER =====
let vvInitialized = false;

export function initVisualViewportEngine() {
  if (vvInitialized || typeof window === 'undefined' || typeof document === 'undefined') return;
  vvInitialized = true;

  const root = document.documentElement;
  const vv = window.visualViewport;

  if (vv) {
    const syncViewport = () => {
      const layoutH = window.innerHeight || root.clientHeight || 0;
      const visibleH = vv.height + vv.offsetTop;
      const kbInset = Math.max(0, Math.round(layoutH - visibleH));
      const isOpen = kbInset > 110 && currentProfile.pointer === 'coarse';
      root.dataset.keyboard = isOpen ? 'open' : 'closed';
      root.style.setProperty('--vv-keyboard-inset', isOpen ? `${kbInset}px` : '0px');
    };
    vv.addEventListener('resize', syncViewport, { passive: true });
    vv.addEventListener('scroll', syncViewport, { passive: true });
    syncViewport();
  }

  document.addEventListener('focusout', e => {
    const tag = e.target?.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return;
    if (currentProfile.pointer !== 'coarse') return;
    window.setTimeout(() => {
      if (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return;
      root.dataset.keyboard = 'closed';
      root.style.setProperty('--vv-keyboard-inset', '0px');
      if (currentProfile.windowMode === 'standalone') {
        window.scrollTo({ top: window.scrollY, behavior: 'auto' });
      }
    }, 70);
  }, { passive: true });
}

// ===== SINGLE-SLOT DEBOUNCED HISTORY GUARD & NATIVE CloseWatcher COORDINATOR =====
const historyCoordinator = {
  stack: [],
  slotArmed: false,
  suppressPopCount: 0,
  cleanupTimer: null,
  listening: false
};

function ensureHistoryPopListener(win) {
  if (historyCoordinator.listening || !win?.addEventListener) return;
  historyCoordinator.listening = true;
  win.addEventListener('popstate', () => {
    if (historyCoordinator.suppressPopCount > 0) {
      historyCoordinator.suppressPopCount -= 1;
      return;
    }
    historyCoordinator.slotArmed = false;
    const top = historyCoordinator.stack.pop();
    if (top) {
      top.active = false;
      top.onCloseRequest();
      // If another guard remains below on the stack, re-arm the single slot cleanly
      if (historyCoordinator.stack.length > 0 && win.history?.pushState) {
        try {
          win.history.pushState({ ...(win.history.state || {}), __spliceGuard: true }, '');
          historyCoordinator.slotArmed = true;
        } catch { /* ignore */ }
      }
    }
  });
}

export function pushCloseGuard(onCloseRequest, {
  CloseWatcherImpl = globalThis.CloseWatcher,
  windowImpl = typeof window !== 'undefined' ? window : null
} = {}) {
  if (typeof onCloseRequest !== 'function') {
    return { dismissSilently() {}, requestClose() {} };
  }

  // Path 1: Native CloseWatcher API (Android Chrome/Edge/Firefox + Safari 27.3+)
  if (typeof CloseWatcherImpl === 'function') {
    let active = true;
    const watcher = new CloseWatcherImpl();
    watcher.onclose = () => {
      if (!active) return;
      active = false;
      onCloseRequest();
    };
    return {
      requestClose() {
        if (!active) return;
        watcher.requestClose();
      },
      dismissSilently() {
        if (!active) return;
        active = false;
        try { watcher.destroy(); } catch { /* already destroyed */ }
      }
    };
  }

  // Path 2: Single-slot debounced HistoryGuardCoordinator (reuses slot on Menu -> Sheet transitions)
  if (windowImpl && windowImpl.history?.pushState) {
    ensureHistoryPopListener(windowImpl);
    if (historyCoordinator.cleanupTimer) {
      clearTimeout(historyCoordinator.cleanupTimer);
      historyCoordinator.cleanupTimer = null;
    }

    const entry = { active: true, onCloseRequest };
    historyCoordinator.stack.push(entry);

    if (!historyCoordinator.slotArmed && !windowImpl.history.state?.__spliceGuard) {
      try {
        windowImpl.history.pushState({ ...(windowImpl.history.state || {}), __spliceGuard: true }, '');
        historyCoordinator.slotArmed = true;
      } catch { /* ignore restricted history contexts */ }
    } else {
      historyCoordinator.slotArmed = true;
    }

    const scheduleSlotPopIfEmpty = () => {
      if (historyCoordinator.cleanupTimer) clearTimeout(historyCoordinator.cleanupTimer);
      historyCoordinator.cleanupTimer = setTimeout(() => {
        historyCoordinator.cleanupTimer = null;
        if (historyCoordinator.stack.length === 0 && historyCoordinator.slotArmed) {
          historyCoordinator.slotArmed = false;
          if (windowImpl.history?.state?.__spliceGuard && typeof windowImpl.history.back === 'function') {
            historyCoordinator.suppressPopCount += 1;
            try { windowImpl.history.back(); } catch { historyCoordinator.suppressPopCount = Math.max(0, historyCoordinator.suppressPopCount - 1); }
          }
        }
      }, 32);
      historyCoordinator.cleanupTimer?.unref?.();
    };

    return {
      requestClose() {
        if (!entry.active) return;
        entry.active = false;
        const idx = historyCoordinator.stack.indexOf(entry);
        if (idx !== -1) historyCoordinator.stack.splice(idx, 1);
        scheduleSlotPopIfEmpty();
        onCloseRequest();
      },
      dismissSilently() {
        if (!entry.active) return;
        entry.active = false;
        const idx = historyCoordinator.stack.indexOf(entry);
        if (idx !== -1) historyCoordinator.stack.splice(idx, 1);
        scheduleSlotPopIfEmpty();
      }
    };
  }

  return {
    requestClose: () => onCloseRequest(),
    dismissSilently() {}
  };
}

// ===== 2026 CROSS-PLATFORM HAPTICS & ACCESSIBLE role="switch" UPGRADER =====
const HAPTIC_PATTERNS = Object.freeze({
  light: 8,
  medium: 14,
  confirm: [8, 55, 12],
  warn: [16, 70, 16]
});

export function triggerTactileHaptic(kind = 'light') {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  if (typeof navigator.vibrate === 'function') {
    const pattern = HAPTIC_PATTERNS[kind] || HAPTIC_PATTERNS.light;
    try { return Boolean(navigator.vibrate(pattern)); } catch { return false; }
  }
  return false;
}

export function upgradeSwitchesInContainer(rootEl) {
  if (!rootEl || typeof rootEl.querySelectorAll !== 'function') return 0;
  let upgraded = 0;
  const boxes = rootEl.querySelectorAll('.check-tile input[type="checkbox"]:not([role="switch"])');
  for (const cb of boxes) {
    cb.setAttribute('role', 'switch');
    cb.classList.add('splice-switch');
    upgraded += 1;
  }
  return upgraded;
}

let hapticsWired = false;

export function initGlobalTactileHaptics() {
  if (hapticsWired || typeof document === 'undefined') return;
  hapticsWired = true;

  upgradeSwitchesInContainer(document);

  if (typeof MutationObserver === 'function' && document.body) {
    const obs = new MutationObserver(mutations => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node?.nodeType === 1) upgradeSwitchesInContainer(node);
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  document.addEventListener('change', e => {
    if (e.target?.matches?.('input[type="checkbox"][switch]')) {
      triggerTactileHaptic('light');
    }
  }, { passive: true });

  document.addEventListener('click', e => {
    const btn = e.target?.closest?.('.dock-btn, .door-card, .btn-amber, .chip-btn');
    if (btn && currentProfile.pointer === 'coarse') {
      triggerTactileHaptic(btn.classList.contains('btn-amber') ? 'confirm' : 'light');
    }
  }, { passive: true });
}

// ===== v22.2.1 WAVE 1 (CHUNK W1-2): BIOLOGICAL TOUCH PHYSICS (1-EURO FILTER, TREMOR HALO & RAGE-TAP LIFELINE) =====
function oneEuroAlpha(dtSec, cutoffHz) {
  const safeDt = Math.max(0.001, Number(dtSec) || 0.016);
  const safeFc = Math.max(0.01, Number(cutoffHz) || 1.0);
  const tau = 1.0 / (2 * Math.PI * safeFc);
  return 1.0 / (1.0 + tau / safeDt);
}

export function createOneEuroFilter({ minCutoff = 1.15, beta = 0.008, dCutoff = 1.0 } = {}) {
  let initialized = false;
  let lastTs = 0;
  let xHat = 0;
  let yHat = 0;
  let dxHat = 0;
  let dyHat = 0;

  return {
    reset() {
      initialized = false;
      lastTs = 0;
      xHat = 0;
      yHat = 0;
      dxHat = 0;
      dyHat = 0;
    },
    filter2D(x, y, timestampMs = Date.now()) {
      const px = Number(x) || 0;
      const py = Number(y) || 0;
      const ts = Number(timestampMs) || Date.now();
      if (!initialized) {
        initialized = true;
        lastTs = ts;
        xHat = px;
        yHat = py;
        return { x: xHat, y: yHat, speed: 0 };
      }
      const dtSec = Math.max(0.001, (ts - lastTs) / 1000);
      lastTs = ts;
      const rawDx = (px - xHat) / dtSec;
      const rawDy = (py - yHat) / dtSec;
      const aDeriv = oneEuroAlpha(dtSec, dCutoff);
      dxHat = aDeriv * rawDx + (1 - aDeriv) * dxHat;
      dyHat = aDeriv * rawDy + (1 - aDeriv) * dyHat;
      const speed = Math.hypot(dxHat, dyHat);
      const adaptiveCutoff = minCutoff + beta * speed;
      const aPos = oneEuroAlpha(dtSec, adaptiveCutoff);
      xHat = aPos * px + (1 - aPos) * xHat;
      yHat = aPos * py + (1 - aPos) * yHat;
      return { x: xHat, y: yHat, speed };
    }
  };
}

export function evaluatePointerTremor(points = []) {
  if (!Array.isArray(points) || points.length < 4) {
    return { isTremor: false, reversals: 0, pathLength: 0, netDisplacement: 0 };
  }
  let pathLength = 0;
  let reversals = 0;
  let prevDx = 0;
  let prevDy = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = (Number(points[i].x) || 0) - (Number(points[i - 1].x) || 0);
    const dy = (Number(points[i].y) || 0) - (Number(points[i - 1].y) || 0);
    const seg = Math.hypot(dx, dy);
    pathLength += seg;
    if (seg >= 1.2) {
      if ((prevDx !== 0 && dx * prevDx < -0.5) || (prevDy !== 0 && dy * prevDy < -0.5)) {
        reversals += 1;
      }
      if (Math.abs(dx) >= 0.8) prevDx = dx;
      if (Math.abs(dy) >= 0.8) prevDy = dy;
    }
  }
  const first = points[0];
  const last = points[points.length - 1];
  const netDisplacement = Math.hypot((Number(last.x) || 0) - (Number(first.x) || 0), (Number(last.y) || 0) - (Number(first.y) || 0));
  const durationMs = Math.max(1, (Number(last.t) || 0) - (Number(first.t) || 0));
  const isTremor = durationMs <= 450 && netDisplacement <= 26 && pathLength >= 9 && reversals >= 2;
  return { isTremor, reversals, pathLength, netDisplacement };
}

export function findMagneticNearMissTarget(rootEl, clientX, clientY, maxHaloPx = 10) {
  if (!rootEl || typeof rootEl.querySelectorAll !== "function") return null;
  const x = Number(clientX);
  const y = Number(clientY);
  const halo = Math.max(1, Number(maxHaloPx) || 10);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;

  const candidates = rootEl.querySelectorAll("button:not([disabled]), a[href], .chip-btn, .dock-btn, .door-card, label.check-tile");
  const scored = [];
  for (const node of candidates) {
    if (node.hidden) continue;
    if (node.classList?.contains("btn-rose") || node.dataset?.action === "quick-exit") continue;
    if (typeof node.getBoundingClientRect !== "function") continue;
    const rect = node.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) continue;
    const dx = Math.max(rect.left - x, 0, x - rect.right);
    const dy = Math.max(rect.top - y, 0, y - rect.bottom);
    const dist = Math.hypot(dx, dy);
    if (dist === 0) return null;
    if (dist <= halo) scored.push({ node, dist });
  }
  if (!scored.length) return null;
  scored.sort((a, b) => a.dist - b.dist);
  if (scored.length > 1 && (scored[1].dist - scored[0].dist) < 2.5) return null;
  return scored[0].node;
}

export function createRageTapDetector({ threshold = 4, windowMs = 1600, radiusPx = 64, cooldownMs = 15000 } = {}) {
  let taps = [];
  let lastTriggeredAt = -Infinity;
  return {
    reset() { taps = []; },
    recordTap(x, y, now = Date.now()) {
      const px = Number(x) || 0;
      const py = Number(y) || 0;
      taps = taps.filter(t => (now - t.ts) <= windowMs && Math.hypot(px - t.x, py - t.y) <= radiusPx);
      taps.push({ x: px, y: py, ts: now });
      if (taps.length >= threshold && (now - lastTriggeredAt) >= cooldownMs) {
        const tapCount = taps.length;
        lastTriggeredAt = now;
        taps = [];
        return { triggered: true, tapCount, x: px, y: py };
      }
      return { triggered: false, tapCount: taps.length };
    }
  };
}

let steadyTouchActive = false;
let bioTouchWired = false;

export function setSteadyTouchEnabled(flag) {
  steadyTouchActive = Boolean(flag);
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.dataset.steadyTouch = String(steadyTouchActive);
  }
  return steadyTouchActive;
}

export function isSteadyTouchEnabled() {
  return steadyTouchActive;
}

export function initBiologicalTouchPhysics() {
  if (bioTouchWired || typeof window === "undefined" || typeof document === "undefined") return;
  bioTouchWired = true;

  const euro = createOneEuroFilter();
  const rage = createRageTapDetector();
  let activePtrId = null;
  let gesturePoints = [];
  let startScrollY = 0;
  let tremorBursts = 0;

  document.addEventListener("pointerdown", e => {
    if (e.button && e.button !== 0) return;
    activePtrId = e.pointerId;
    startScrollY = window.scrollY || 0;
    euro.reset();
    const now = Date.now();
    euro.filter2D(e.clientX, e.clientY, now);
    gesturePoints = [{ x: e.clientX, y: e.clientY, t: now }];
  }, { passive: true });

  document.addEventListener("pointermove", e => {
    if (activePtrId === null || e.pointerId !== activePtrId) return;
    if (gesturePoints.length < 28) {
      gesturePoints.push({ x: e.clientX, y: e.clientY, t: Date.now() });
    }
  }, { passive: true });

  document.addEventListener("pointerup", e => {
    if (activePtrId === null || e.pointerId !== activePtrId) return;
    activePtrId = null;
    const now = Date.now();
    gesturePoints.push({ x: e.clientX, y: e.clientY, t: now });
    const smoothed = euro.filter2D(e.clientX, e.clientY, now);
    const scrollDelta = Math.abs((window.scrollY || 0) - startScrollY);

    const tremor = evaluatePointerTremor(gesturePoints);
    if (tremor.isTremor && !steadyTouchActive) {
      tremorBursts += 1;
      if (tremorBursts >= 2) {
        setSteadyTouchEnabled(true);
        document.dispatchEvent(new CustomEvent("splice:steady-touch-auto"));
      }
    }

    const firstPt = gesturePoints[0];
    const elapsed = now - (firstPt?.t || now);
    const netMove = Math.hypot(e.clientX - (firstPt?.x ?? e.clientX), e.clientY - (firstPt?.y ?? e.clientY));
    const inTextControl = Boolean(e.target?.closest?.("input, textarea, select, [contenteditable='true']"));

    // 1. Rage-tap frustration lifeline check (outside text fields)
    if (!inTextControl && scrollDelta < 10 && netMove < 24) {
      const directControl = Boolean(e.target?.closest?.("button, a[href], summary, label.check-tile, .pilot-pill"));
      if (!directControl) {
        const rageCheck = rage.recordTap(e.clientX, e.clientY, now);
        if (rageCheck.triggered) {
          triggerTactileHaptic("warn");
          document.dispatchEvent(new CustomEvent("splice:rage-tap-detected", { detail: rageCheck }));
          return;
        }
      }
    }

    // 2. 10px Safe Magnetic Near-Miss Recovery when Steady-Touch is enabled
    if (steadyTouchActive && !inTextControl && scrollDelta < 8 && elapsed <= 430 && netMove <= 24) {
      const hitInteractive = Boolean(e.target?.closest?.("button, a[href], input, select, textarea, summary, label.check-tile"));
      if (!hitInteractive) {
        const scopeRoot = (!document.getElementById("shellRoot")?.hidden && document.getElementById("shellRoot")) || document.body;
        const nearTarget = findMagneticNearMissTarget(scopeRoot, smoothed.x, smoothed.y, 10);
        if (nearTarget && typeof nearTarget.click === "function") {
          triggerTactileHaptic("light");
          nearTarget.click();
        }
      }
    }
  }, { passive: true });
}
