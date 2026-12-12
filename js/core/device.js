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

// ===== 2026 CROSS-PLATFORM HAPTICS & NATIVE <input type="checkbox" switch> UPGRADER =====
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
  const boxes = rootEl.querySelectorAll('.check-tile input[type="checkbox"]:not([switch])');
  for (const cb of boxes) {
    cb.setAttribute('switch', '');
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
