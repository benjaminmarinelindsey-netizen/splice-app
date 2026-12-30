import { printSafeOrOpenTopWindow } from './webview-safe-io.js';
import { createQrCodeCardBlock } from './qr-svg.js';
/**
 * Splice™ v21.2.0 — Adaptive Multi-Detent Bottom Sheets, Master-Detail Drawers,
 * CloseWatcher Hardware-Back Guard, Predictability Receipts & Safe Quick-Exit Cover
 */

import { showToast, el, clear, acquireWakeLock, releaseWakeLock, isWakeLockActive, nativeShareOrCopy, clearAllReversibleActions } from './dom.js';
import {
  getDeviceProfile, pushCloseGuard, triggerTactileHaptic
} from './device.js';
import { setCalmMode, SPEECH_RATES, getSpeechRate, setSpeechRate, clearSessionEntries } from './state.js';
import { emitBus } from './bus.js';

const _rafShell = cb => (typeof globalThis.requestAnimationFrame === 'function' ? globalThis.requestAnimationFrame(cb) : setTimeout(cb, 0));

export const DIGNITY_PLEDGE_TEXT =
  'Protect their dignity: no photos of homes or faces, no social-media posts about who you helped, and no sharing details outside the care circle.';

let activeState = {
  open: false,
  isWizard: false,
  dirty: false,
  calm: false,
  wakeLocked: false,
  promptDiscard: null,
  openerEl: null,
  keyHandler: null,
  closeGuard: null,
  savedScrollY: 0,
  cleanupTimers: []
};

export function setBackgroundInert(locked) {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
  const flag = Boolean(locked);
  for (const node of document.querySelectorAll('.status-ribbon, .app-header, #mainView, #mobileDock, .app-footer')) {
    try {
      node.inert = flag;
      if (flag) node.setAttribute("aria-hidden", "true");
      else node.removeAttribute("aria-hidden");
    } catch { /* ignore older JSDOM stubs */ }
  }
}
export function isShellOpen() {
  return activeState.open;
}

/**
 * Pure deterministic layout resolver for Phone Bottom-Sheet vs. Tablet/Desktop Drawer vs. Centered Modal.
 */
export function resolveAdaptiveShellLayout({
  deviceProfile = getDeviceProfile(),
  sheet = true,
  drawer = true,
  isWizard = false,
  calm = false,
  requestedDetent = 'auto',
  hasFormControls = false
} = {}) {
  if (isWizard || calm || !sheet) {
    return {
      mode: deviceProfile.isPhone ? 'phone-sheet' : 'center-modal',
      initialDetent: 'full',
      showDragHandle: Boolean(deviceProfile.isPhone)
    };
  }
  if (deviceProfile.isPhone) {
    const detent = requestedDetent === 'peek' || requestedDetent === 'full'
      ? requestedDetent
      : (hasFormControls ? 'full' : 'peek');
    return {
      mode: 'phone-sheet',
      initialDetent: detent,
      showDragHandle: true
    };
  }
  return {
    mode: drawer !== false ? 'side-drawer' : 'center-modal',
    initialDetent: 'full',
    showDragHandle: false
  };
}

/**
 * Pure deterministic velocity-snap evaluator for multi-detent touch drag gestures.
 */
export function evaluateSheetSwipeRelease({
  startDetent = 'peek',
  deltaY = 0,
  elapsedMs = 200
} = {}) {
  const dy = Number(deltaY) || 0;
  const dt = Math.max(16, Number(elapsedMs) || 200);
  const velocityY = dy / dt; // px per ms (positive = downward, negative = upward)

  if (startDetent === 'peek') {
    if (dy <= -38 || velocityY <= -0.45) {
      return { action: 'snap', nextDetent: 'full' };
    }
    if (dy >= 115 || (dy >= 45 && velocityY >= 0.55)) {
      return { action: 'dismiss', nextDetent: 'peek' };
    }
    return { action: 'stay', nextDetent: 'peek' };
  }

  // Starting from 'full' (92dvh)
  if (dy >= 210 || (dy >= 70 && velocityY >= 0.72)) {
    return { action: 'dismiss', nextDetent: 'full' };
  }
  if (dy >= 68) {
    return { action: 'snap', nextDetent: 'peek' };
  }
  return { action: 'stay', nextDetent: 'full' };
}

export function createDignityPledgeBanner(customText = DIGNITY_PLEDGE_TEXT) {
  return el('div', { class: 'notice-bar notice-amber block-gap-sm', role: 'note' }, [
    el('strong', { text: 'Dignity Promise: ' }),
    el('span', { text: customText })
  ]);
}

export function createPredictabilityReceipt({
  seenBy = 'Your church Care Team Lead',
  replyChannel = 'Text or call from your church Care Desk',
  replyWindow = 'Within 24 hours',
  cancelNote = 'You can pause, update, or cancel in 1 tap anytime.'
} = {}) {
  return el('div', { class: 'predictability-box block-gap-sm', role: 'note' }, [
    el('div', { class: 'predictability-title', text: 'What happens when you send this' }),
    el('div', { class: 'predictability-line' }, [
      el('strong', { text: 'Who sees it: ' }),
      el('span', { text: seenBy })
    ]),
    el('div', { class: 'predictability-line' }, [
      el('strong', { text: 'How we reach out: ' }),
      el('span', { text: `${replyChannel} (${replyWindow})` })
    ]),
    el('div', { class: 'predictability-line' }, [
      el('strong', { text: 'Your control: ' }),
      el('span', { text: cancelNote })
    ])
  ]);
}

let _onGlobalHesitationCallback = null;
export function registerHesitationCallbackHandler(fn) {
  _onGlobalHesitationCallback = typeof fn === "function" ? fn : null;
}

export function attachHesitationLifeline(hostEl, {
  afterMs = 45000,
  carePhone = '',
  message = 'Hard to put everything into words right now?',
  actionLabel = 'Call the Care Desk Directly',
  onRequestCallback = null
} = {}) {
  if (!hostEl) return () => {};
  const inlineFormHost = el("div", { class: "block-gap-sm", hidden: true });
  const openInlineCallback = () => {
    if (typeof onRequestCallback === "function") { onRequestCallback(); return; }
    inlineFormHost.hidden = false;
    showToast("Callback option opened below — enter a phone number if you would like a call.");
    clear(inlineFormHost);
    const savedName = typeof sessionStorage !== "undefined" ? (sessionStorage.getItem("splice_session_first_name") || "") : "";
    const savedPhone = typeof sessionStorage !== "undefined" ? (sessionStorage.getItem("splice_session_phone") || "") : "";
    const nIn = el("input", { class: "input", maxlength: "40", value: savedName, placeholder: "Your First Name" });
    const pIn = el("input", { class: "input", type: "tel", maxlength: "24", value: savedPhone, placeholder: "Best Phone Number to Call" });
    inlineFormHost.appendChild(el("div", { class: "data-list" }, [
      nIn, pIn,
      el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Have Someone Call Me ✓", onClick: () => {
        if (!pIn.value.trim()) { showToast("Enter a phone number so a Care Lead can call you."); return; }
        try { sessionStorage.setItem("splice_session_first_name", nIn.value.trim()); sessionStorage.setItem("splice_session_phone", pIn.value.trim()); } catch {}
        if (_onGlobalHesitationCallback) _onGlobalHesitationCallback({ name: nIn.value.trim() || "Neighbor", phone: pIn.value.trim() });
        closeShell(true);
        showToast("Got it — a caring person will call you directly so you do not have to type another word ✓");
      } })
    ]));
  };
  const hasLiveDialPhone = Boolean(carePhone && !String(carePhone).includes("555-"));
  const bar = el('div', { class: 'notice-bar notice-amber block-gap-sm', hidden: true }, [
    el('div', { class: 'stack-row' }, [
      el('span', { text: message }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '📞 Have Someone Call Me (1 Tap)', onClick: openInlineCallback }),
      hasLiveDialPhone
        ? el('a', { href: `tel:${String(carePhone).replace(/[^\d+]/g, '')}`, class: 'btn btn-neutral btn-sm', text: actionLabel })
        : null
    ].filter(Boolean)),
    inlineFormHost
  ]);
  hostEl.appendChild(bar);

  const timerId = window.setTimeout(() => {
    if (bar.isConnected) bar.hidden = false;
  }, Math.max(10000, Number(afterMs) || 45000));

  const clearFn = () => window.clearTimeout(timerId);
  activeState.cleanupTimers.push(clearFn);
  return clearFn;
}


let _activeUtterances = [];
export function stopSpeakingSafely() {
  _activeUtterances = [];
  try { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
}
export function speakTextSafely(rawText = "") {
  if (typeof window === "undefined" || !window.speechSynthesis || typeof SpeechSynthesisUtterance === "undefined") return false;
  stopSpeakingSafely();
  const clean = String(rawText || "").replace(/\s+/g, " ").trim().slice(0, 1400);
  if (!clean) return false;
  const chunks = clean.match(/[^.!?]+[.!?]*/g) || [clean];
  for (const ch of chunks) {
    const trimmed = ch.trim().slice(0, 210);
    if (!trimmed) continue;
    const u = new SpeechSynthesisUtterance(trimmed);
    u.rate = getSpeechRate();
    _activeUtterances.push(u);
    window.speechSynthesis.speak(u);
  }
  return true;
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") stopSpeakingSafely(); });
}
let _parentSheetStack = [];

export function buildReadAloudSpeedPills({ onRateChange = null } = {}) {
  const cur = getSpeechRate();
  const wrap = el('div', { class: 'speech-rate-group', role: 'group', 'aria-label': 'Read-aloud voice speed' });
  const syncPressed = activeRate => {
    for (const btn of wrap.querySelectorAll('button[data-rate]')) {
      const match = Number(btn.dataset.rate) === activeRate;
      btn.classList.toggle('is-active', match);
      btn.setAttribute('aria-pressed', String(match));
    }
  };
  for (const r of SPEECH_RATES) {
    const isOn = r === cur;
    const lbl = Number.isInteger(r) ? `${r}.0×` : `${r}×`;
    wrap.appendChild(el('button', {
      type: 'button',
      class: 'chip-btn chip-compact speech-rate-pill' + (isOn ? ' is-active' : ''),
      dataset: { rate: String(r) },
      'aria-pressed': String(isOn),
      'aria-label': `Voice speed ${lbl}`,
      text: lbl,
      onClick: () => {
        const saved = setSpeechRate(r);
        syncPressed(saved);
        if (typeof onRateChange === 'function') onRateChange(saved);
      }
    }));
  }
  return wrap;
}
export function quickExitSafe() {
  stopSpeakingSafely();
  clearSessionEntries();
  const cover = document.getElementById('offlineCover');
  const mask = document.getElementById('inactivityMask');
  if (mask) mask.hidden = true;
  if (cover) cover.hidden = false;

  try {
    sessionStorage.removeItem('splice_active_crisis_draft');
    sessionStorage.clear();
    clearAllReversibleActions();
    emitBus('quick_exit', { ts: Date.now() });
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, 'Local Weather', window.location.pathname);
    }
  } catch { /* ignore storage errors */ }

  closeShell(true);

  const isEmbedded = new URLSearchParams(window.location.search).get('embed') === '1';
  if (navigator.onLine && !isEmbedded) {
    window.location.replace('https://www.weather.gov');
  }
}

function armShellCloseGuard() {
  /* R5-W1B-EMBED-GUARD */
  if (activeState.closeGuard) {
    activeState.closeGuard.dismissSilently();
    activeState.closeGuard = null;
  }
  if (typeof window !== 'undefined' && window.visualViewport) {
    const syncKbInset = () => {
      try {
        const vv = window.visualViewport;
        const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        document.documentElement.style.setProperty('--v30-kb-inset', inset > 40 ? inset + 'px' : '0px');
      } catch {}
    };
    window.visualViewport.addEventListener('resize', syncKbInset);
    window.visualViewport.addEventListener('scroll', syncKbInset);
    syncKbInset();
    if (Array.isArray(activeState.cleanupTimers)) {
      activeState.cleanupTimers.push(() => {
        try {
          window.visualViewport?.removeEventListener('resize', syncKbInset);
          window.visualViewport?.removeEventListener('scroll', syncKbInset);
          document.documentElement.style.removeProperty('--v30-kb-inset');
        } catch {}
      });
    }
  }
  let isEmbeddedFrame = false;
  try { isEmbeddedFrame = typeof window !== 'undefined' && window.self !== window.top; } catch { isEmbeddedFrame = true; }
  if (isEmbeddedFrame) return;

  activeState.closeGuard = pushCloseGuard(() => {
    activeState.closeGuard = null;
    if (typeof activeState.onBackStep === 'function' && activeState.onBackStep()) {
      armShellCloseGuard();
      return;
    }
    closeShell(false);
  });
}

export function closeShell(force = false) {
  stopSpeakingSafely();
  if (force) _parentSheetStack = [];
  if (!force && activeState.isWizard && activeState.dirty && typeof activeState.promptDiscard === 'function') {
    activeState.promptDiscard();
    return;
  }
  if (activeState.closeGuard) {
    const g = activeState.closeGuard;
    activeState.closeGuard = null;
    g.dismissSilently();
  }
  if (activeState.keyHandler) {
    document.removeEventListener('keydown', activeState.keyHandler, true);
  }
  if (Array.isArray(activeState.cleanupTimers)) {
    for (const fn of activeState.cleanupTimers) {
      try { fn(); } catch { /* ignore */ }
    }
  }
  if (activeState.wakeLocked) {
    releaseWakeLock().catch(() => {});
  }

  const returnFocusTo = activeState.openerEl;
  const restoreY = activeState.savedScrollY;

  const root = document.getElementById('shellRoot');
  if (root) {
    root.classList.remove('shell-mode-drawer');
    clear(root);
    root.hidden = true;
  }
  try { document.body.classList.remove('shell-open'); } finally { setBackgroundInert(false); }
  if (activeState.calm) setCalmMode(false);

  activeState = {
    open: false,
    isWizard: false,
    dirty: false,
    calm: false,
    wakeLocked: false,
    promptDiscard: null,
    openerEl: null,
    keyHandler: null,
    closeGuard: null,
    savedScrollY: 0,
    cleanupTimers: []
  };

  document.dispatchEvent(new CustomEvent('splice:shell-closed'));

  _rafShell(() => {
    if (Math.abs(window.scrollY - restoreY) > 4) {
      window.scrollTo({ top: restoreY, behavior: 'auto' });
    }
    if (returnFocusTo && typeof returnFocusTo.focus === 'function' && returnFocusTo.isConnected) {
      returnFocusTo.focus({ preventScroll: true });
    }
  });
}

function wireFocusTrap(panel) {
  const getFocusable = () =>
    [...panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      .filter(node => !node.hidden && node.offsetParent !== null);

  const handler = e => {
    if (e.key !== 'Tab') return;
    const focusables = getFocusable();
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus({ preventScroll: true });
    }
  };
  document.addEventListener('keydown', handler, true);
  return handler;
}

function wireSheetDragPhysics(panel, dragSurfaces) {
  let pointerId = null;
  let startY = 0;
  let startTime = 0;
  let currentDy = 0;
  let moved = false;

  const onDown = e => {
    if (e.target.closest('button, a, input, select, textarea')) return;
    pointerId = e.pointerId;
    startY = e.clientY;
    startTime = Date.now();
    currentDy = 0;
    moved = false;
    try { e.currentTarget.setPointerCapture(pointerId); } catch { /* ignore */ }
  };

  const onMove = e => {
    if (pointerId === null || e.pointerId !== pointerId) return;
    currentDy = e.clientY - startY;
    if (Math.abs(currentDy) > 6) moved = true;
    if (!moved) return;

    panel.classList.add('is-dragging');
    const visualY = currentDy >= 0 ? currentDy : Math.max(-36, Math.round(currentDy * 0.28));
    panel.style.setProperty('--sheet-drag-y', `${visualY}px`);
  };

  const finishGesture = e => {
    if (pointerId === null || (e.pointerId !== undefined && e.pointerId !== pointerId)) return;
    const elapsedMs = Date.now() - startTime;
    pointerId = null;
    panel.classList.remove('is-dragging');
    panel.style.removeProperty('--sheet-drag-y');

    if (!moved) {
      // Simple tap on drag handle toggles peek <-> full
      const next = panel.dataset.detent === 'peek' ? 'full' : 'peek';
      panel.dataset.detent = next;
      triggerTactileHaptic('light');
      return;
    }

    /* R5-W1B-SWIPE-80 */
    if (currentDy >= 80) {
      triggerTactileHaptic('light');
      closeShell(false);
      return;
    }

    const decision = evaluateSheetSwipeRelease({
      startDetent: panel.dataset.detent || 'full',
      deltaY: currentDy,
      elapsedMs
    });

    if (decision.action === 'dismiss') {
      triggerTactileHaptic('light');
      closeShell(false);
    } else if (decision.action === 'snap') {
      panel.dataset.detent = decision.nextDetent;
      triggerTactileHaptic('light');
    }
  };

  for (const surf of dragSurfaces) {
    if (!surf) continue;
    surf.addEventListener('pointerdown', onDown);
    surf.addEventListener('pointermove', onMove);
    surf.addEventListener('pointerup', finishGesture);
    surf.addEventListener('pointercancel', finishGesture);
  }
}

function mountShell({
  title,
  subtitle = '',
  bodyNodes = [],
  footerNodes = [],
  calm = false,
  wakeLock = false,
  showDignityPledge = false,
  isWizard = false,
  allowBackdropClose = true,
  sheet = false,
  drawer = true,
  detent = 'auto'
}) {
  const root = document.getElementById('shellRoot');
  if (!root) return null;

  const preservedScrollY = activeState.open ? activeState.savedScrollY : window.scrollY;
  const preservedOpener = activeState.open && activeState.openerEl
    ? activeState.openerEl
    : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

  if (activeState.closeGuard) {
    activeState.closeGuard.dismissSilently();
    activeState.closeGuard = null;
  }
  if (activeState.keyHandler) {
    document.removeEventListener('keydown', activeState.keyHandler, true);
  }
  if (Array.isArray(activeState.cleanupTimers)) {
    for (const fn of activeState.cleanupTimers) {
      try { fn(); } catch { /* ignore */ }
    }
  }
  if (activeState.wakeLocked) {
    releaseWakeLock().catch(() => {});
  }
  clear(root);

  const finalBody = showDignityPledge
    ? [...bodyNodes, createDignityPledgeBanner()]
    : bodyNodes;

  const bodyEl = el('div', { class: 'shell-body' }, finalBody);
  const hasFormControls = Boolean(
    isWizard ||
    bodyEl.querySelector('input, textarea, select') ||
    bodyEl.querySelectorAll('.data-row, .brief-box, .tour-branch-card').length > 4
  );

  const layout = resolveAdaptiveShellLayout({
    sheet,
    drawer,
    isWizard,
    calm,
    requestedDetent: detent,
    hasFormControls
  });

  root.classList.toggle('shell-mode-drawer', layout.mode === 'side-drawer');

  const shouldWakeLock = Boolean(calm || wakeLock);
  const wakeBtn = shouldWakeLock
    ? el('button', {
        type: 'button',
        class: 'r3-wake-status',
        text: 'Screen Staying Awake',
        hidden: true,
        title: 'Tap to let your screen sleep normally',
        onClick: async () => {
          if (isWakeLockActive()) {
            await releaseWakeLock();
            wakeBtn.textContent = 'Allow Screen Awake';
            activeState.wakeLocked = false;
          } else {
            const ok = await acquireWakeLock();
            if (ok) {
              wakeBtn.textContent = 'Screen Staying Awake';
              activeState.wakeLocked = true;
            }
          }
        }
      })
    : null;

  const discardSlot = el('div', { class: 'discard-bar', hidden: true });
  const closeBtn = el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    'aria-label': 'Close',
    text: '✕',
    onClick: () => closeShell(false)
  });

  const toggleSheetDetent = () => {
    if (!panel?.dataset) return;
    panel.dataset.detent = panel.dataset.detent === 'peek' ? 'full' : 'peek';
  };
  const dragHandleEl = layout.showDragHandle
    ? el('div', {
        class: 'shell-drag-handle',
        role: 'button',
        tabindex: '0',
        title: 'Tap to expand or compact sheet',
        'aria-label': 'Tap to expand or compact sheet (zero dragging needed)',
        onClick: toggleSheetDetent,
        onKeydown: e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleSheetDetent();
          }
        }
      }, [el('span', { class: 'shell-drag-pill', 'aria-hidden': 'true' })])
    : null;

  const headerEl = el('div', { class: 'shell-header' }, [
    el('div', {}, [
      el('h2', { class: 'shell-title', text: title }),
      subtitle ? el('p', { class: 'shell-subtitle', text: subtitle }) : null,
      wakeBtn ? el('div', { class: 'block-gap-sm' }, [wakeBtn]) : null
    ]),
    closeBtn
  ]);

  const dialogTag = typeof HTMLDialogElement !== 'undefined' ? 'dialog' : 'div';
  const panel = el(dialogTag, {
    class: sheet ? 'shell-panel shell-bottom-sheet' : 'shell-panel',
    open: dialogTag === 'dialog' ? true : null,
    dataset: { detent: layout.initialDetent, shellMode: layout.mode },
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': title
  }, [
    dragHandleEl,
    calm
      ? el('div', { class: 'calm-bar' }, [
          el('div', { class: 'stack-row' }, [
            el('a', { href: 'tel:911', class: 'btn btn-rose btn-sm', text: '911 Emergency' }),
            el('a', { href: 'tel:988', class: 'btn btn-harbor btn-sm', text: '988 Lifeline' })
          ]),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Quick Exit', onClick: quickExitSafe })
        ])
      : null,
    discardSlot,
    headerEl,
    bodyEl,
    footerNodes.length ? el('div', { class: 'shell-footer' }, footerNodes) : null
  ]);

  if (layout.showDragHandle) {
    wireSheetDragPhysics(panel, [dragHandleEl, headerEl]);
  }

  root.onclick = e => {
    if (allowBackdropClose && e.target === root) closeShell(false);
  };

  /* R5-W3-KIOSK-AUTOCOMPLETE */
  try {
    const qs = typeof window !== 'undefined' ? String(window.location?.search || '') : '';
    if (/[?&](kiosk=1|mode=kiosk)/i.test(qs)) {
      bodyEl.querySelectorAll('input, textarea').forEach(inp => inp.setAttribute('autocomplete', 'off'));
    }
  } catch {}
  root.appendChild(panel);
  root.hidden = false;
  document.body.classList.add('shell-open');
  setBackgroundInert(true);
  if (panel?.style) {
    panel.style.display = "flex";
    panel.style.flexDirection = "column";
    panel.style.overflow = "hidden";
    panel.style.touchAction = "pan-y";
  }
  if (bodyEl?.style) {
    bodyEl.style.flex = "1 1 auto";
    bodyEl.style.minHeight = "0";
    bodyEl.style.overflowY = "auto";
    bodyEl.style.webkitOverflowScrolling = "touch";
    bodyEl.style.touchAction = "pan-y";
  }
  if (calm) setCalmMode(true);

  if (shouldWakeLock && wakeBtn) {
    acquireWakeLock().then(ok => {
      if (ok && wakeBtn.isConnected) {
        wakeBtn.hidden = false;
        activeState.wakeLocked = true;
      }
    }).catch(() => {});
  }

  const keyHandler = wireFocusTrap(panel);

  activeState = {
    open: true,
    isWizard,
    dirty: false,
    calm,
    wakeLocked: shouldWakeLock,
    openerEl: preservedOpener,
    keyHandler,
    closeGuard: null,
    savedScrollY: preservedScrollY,
    cleanupTimers: [],
    promptDiscard: () => {
      clear(discardSlot);
      discardSlot.append(
        el('span', { text: 'Close before finishing? Anything unsent will be cleared.' }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Keep Going', onClick: () => { discardSlot.hidden = true; } }),
          el('button', { type: 'button', class: 'btn btn-rose btn-sm', text: 'Discard & Close', onClick: () => closeShell(true) })
        ])
      );
      discardSlot.hidden = false;
    }
  };

  armShellCloseGuard();
  _rafShell(() => closeBtn.focus({ preventScroll: true }));
  return panel;
}

export function openSheet({
  title,
  subtitle = '',
  bodyNodes = [],
  footerNodes = [],
  calm = false,
  wakeLock = false,
  showDignityPledge = false,
  bottomSheet = true,
  drawer = undefined,
  detent = 'auto',
  _fromBackRestore = false
}) {
  if (!_fromBackRestore && activeState.open && !activeState.isWizard && activeState._lastSheetSpec) {
    _parentSheetStack = [activeState._lastSheetSpec];
  } else if (!_fromBackRestore) {
    _parentSheetStack = [];
  }
  const canReadAloud = !calm && typeof window !== "undefined" && "speechSynthesis" in window;
  const buildSmartListenControl = () => {
    const rates = [0.8, 1.0, 1.2, 1.5];
    let rateIdx = 1;
    let mode = "idle"; // idle | playing | paused
    let chunks = [];
    let chunkIdx = 0;
    let playGen = 0;

    const sanitizeSpeechText = () => {
      const panel = document.querySelector(".shell-body");
      const parts = [];
      if (title) parts.push(String(title));
      if (panel) {
        const clone = panel.cloneNode(true);
        clone.querySelectorAll(".r2-assist-bar, .r3-wake-status, .r3-quiet-status, button, input, select, textarea, script, style, svg, [hidden], [aria-hidden='true']").forEach(n => n.remove());
        clone.querySelectorAll(".notice-bar, .badge").forEach(n => {
          if (/safe to explore|nothing sends|device-local|zero auto-alert|screen staying awake|no login required|sample preview/i.test(n.textContent || "")) n.remove();
        });
        const blocks = clone.querySelectorAll("h1, h2, h3, h4, p, li, strong, label, .data-row");
        if (blocks.length) {
          const seen = new Set();
          blocks.forEach(b => {
            if (b.querySelector("h1, h2, h3, h4, p, li")) return;
            const txt = String(b.textContent || "").replace(/\s+/g, " ").trim();
            if (txt && !seen.has(txt)) { seen.add(txt); parts.push(txt); }
          });
        } else {
          parts.push(String(clone.textContent || ""));
        }
      } else if (subtitle) {
        parts.push(String(subtitle));
      }
      const clean = parts.join(". ")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, " ")
        .replace(/[\u2190-\u21FF\u25A0-\u25FF\u2713\u2715\u00D7\u2022\u00B7|]/g, ", ")
        .replace(/\s*[\u2014\u2013]\s*/g, ", ")
        .replace(/\s*\/\s*/g, " or ")
        .replace(/\s+/g, " ")
        .replace(/([,.])\s*[,.]+/g, "$1 ")
        .trim();
      const rawSentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
      const outChunks = [];
      for (const s of rawSentences) {
        if (s.length <= 180) { outChunks.push(s); continue; }
        const sub = s.split(/(?<=,|;)\s+/);
        let buf = "";
        for (const piece of sub) {
          if ((buf + " " + piece).trim().length > 180 && buf) {
            outChunks.push(buf.trim());
            buf = piece;
          } else {
            buf = (buf ? buf + " " : "") + piece;
          }
        }
        if (buf.trim()) outChunks.push(buf.trim());
      }
      return outChunks.length ? outChunks : ["Nothing to read on this screen."];
    };

    const pickNaturalVoice = () => {
      try {
        const vs = window.speechSynthesis.getVoices() || [];
        const en = vs.filter(v => /^en[-_]?US/i.test(v.lang) || /^en/i.test(v.lang));
        return en.find(v => /natural|google us english|samantha|aria|jenny/i.test(v.name)) || en.find(v => v.localService) || en[0] || null;
      } catch { return null; }
    };

    const wrap = el("div", { class: "r2-listen-wrap r3-listen-bar" });
    const playBtn = el("button", { type: "button", class: "chip-btn chip-compact", text: "\u25B6 Listen" });
    const restartBtn = el("button", { type: "button", class: "chip-btn chip-compact", hidden: true, "aria-label": "Restart reading", text: "\u21BA" });
    const stopBtn = el("button", { type: "button", class: "chip-btn chip-compact", hidden: true, "aria-label": "Stop reading", text: "\u23F9" });
    const speedBtn = el("button", {
      type: "button",
      class: "chip-btn chip-compact r3-speed-btn",
      "aria-label": "Change reading speed",
      text: rates[rateIdx].toFixed(1) + "\u00D7"
    });

    const syncUi = () => {
      if (mode === "playing") {
        playBtn.textContent = "\u23F8 Pause";
        playBtn.classList.add("is-active");
        restartBtn.hidden = false;
        stopBtn.hidden = false;
      } else if (mode === "paused") {
        playBtn.textContent = "\u25B6 Resume";
        playBtn.classList.remove("is-active");
        restartBtn.hidden = false;
        stopBtn.hidden = false;
      } else {
        playBtn.textContent = "\u25B6 Listen";
        playBtn.classList.remove("is-active");
        restartBtn.hidden = true;
        stopBtn.hidden = true;
      }
      speedBtn.textContent = rates[rateIdx].toFixed(1) + "\u00D7";
    };

    const cancelEngine = () => {
      playGen++;
      try { window.speechSynthesis.cancel(); } catch {}
    };

    const speakFromIndex = (startIdx) => {
      cancelEngine();
      const myGen = playGen;
      chunkIdx = Math.max(0, startIdx);
      if (chunkIdx >= chunks.length) { mode = "idle"; syncUi(); return; }
      mode = "playing";
      syncUi();
      const voice = pickNaturalVoice();
      const pump = () => {
        if (myGen !== playGen || mode !== "playing") return;
        if (chunkIdx >= chunks.length) { mode = "idle"; chunkIdx = 0; syncUi(); return; }
        const u = new SpeechSynthesisUtterance(chunks[chunkIdx]);
        u.lang = "en-US";
        u.rate = rates[rateIdx];
        if (voice) u.voice = voice;
        u.onend = () => {
          if (myGen !== playGen || mode !== "playing") return;
          chunkIdx++;
          pump();
        };
        u.onerror = () => {
          if (myGen !== playGen) return;
          mode = "idle";
          syncUi();
        };
        try { window.speechSynthesis.speak(u); } catch { mode = "idle"; syncUi(); }
      };
      setTimeout(pump, 40);
    };

    playBtn.addEventListener("click", () => {
      if (mode === "playing") {
        cancelEngine();
        mode = "paused";
        syncUi();
        return;
      }
      if (mode === "paused" && chunks.length) {
        speakFromIndex(chunkIdx);
        return;
      }
      chunks = sanitizeSpeechText();
      speakFromIndex(0);
    });

    restartBtn.addEventListener("click", () => {
      if (!chunks.length) chunks = sanitizeSpeechText();
      speakFromIndex(0);
    });

    stopBtn.addEventListener("click", () => {
      cancelEngine();
      mode = "idle";
      chunkIdx = 0;
      syncUi();
    });

    speedBtn.addEventListener("click", () => {
      rateIdx = (rateIdx + 1) % rates.length;
      syncUi();
      if (mode === "playing") speakFromIndex(chunkIdx);
    });

    if (typeof document !== "undefined") {
      document.addEventListener("splice:shell-closed", () => {
        cancelEngine();
        mode = "idle";
        chunkIdx = 0;
      }, { once: true });
    }
    wrap.append(playBtn, restartBtn, stopBtn, speedBtn);
    return wrap;
  };
  const assistBar = (canReadAloud || _parentSheetStack.length) ? el("div", { class: "stack-row block-gap-end r2-assist-bar" }, [
    _parentSheetStack.length ? el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "\u2190 Back", onClick: () => { const prev = _parentSheetStack.pop(); if (prev) openSheet({ ...prev, _fromBackRestore: true }); } }) : null,
    canReadAloud ? buildSmartListenControl() : null
  ].filter(Boolean)) : null;
  const nextBody = assistBar ? [assistBar, ...(Array.isArray(bodyNodes) ? bodyNodes : [bodyNodes])] : bodyNodes;
  const specCopy = { title, subtitle, bodyNodes, footerNodes, calm, wakeLock, showDignityPledge, bottomSheet, drawer, detent };
  bodyNodes = nextBody;
  const mounted = mountShell({ title, subtitle, bodyNodes, footerNodes, calm, wakeLock, showDignityPledge, isWizard: false, allowBackdropClose: !calm, sheet: bottomSheet, drawer: drawer === undefined ? Boolean(bottomSheet) : Boolean(drawer), detent });
  activeState._lastSheetSpec = specCopy;
  return mounted;
}

export function openIntakeWizard({
  title,
  subtitle = '',
  steps = [],
  calm = false,
  sensitive = false,
  draftKey = '',
  wakeLock = false,
  showDignityPledge = false,
  hesitationPhone = '',
  onComplete
}) {
  const safeDraftStorageKey = (!calm && !sensitive && draftKey)
    ? `splice_draft_${draftKey}`
    : '';

  const formState = {};
  if (safeDraftStorageKey) {
    try {
      const raw = localStorage.getItem(safeDraftStorageKey);
      if (raw) Object.assign(formState, JSON.parse(raw));
    } catch { /* ignore corrupt draft */ }
  }

  let idx = 0;

  const progressEl = el('div', { class: 'wizard-progress' });
  const draftBanner = safeDraftStorageKey && Object.keys(formState).length > 0
    ? el('div', { class: 'notice-bar block-gap-end' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { text: 'Picked up right where you left off.' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Start Fresh',
            onClick: () => {
              for (const k of Object.keys(formState)) delete formState[k];
              try { localStorage.removeItem(safeDraftStorageKey); } catch { /* ignore */ }
              draftBanner.hidden = true;
              renderStep(true);
            }
          })
        ])
      ])
    : null;

  const stepHost = el('div', {});
  const lifelineHost = el('div', {});
  const backBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: '← Back' });
  const nextBtn = el('button', { type: 'button', class: 'btn btn-amber', text: 'Continue →' });

  const panel = mountShell({
    title,
    subtitle,
    calm,
    wakeLock,
    showDignityPledge,
    isWizard: true,
    allowBackdropClose: false,
    sheet: true,
    drawer: false,
    detent: 'full',
    bodyNodes: [progressEl, draftBanner, stepHost, lifelineHost],
    footerNodes: [backBtn, nextBtn]
  });

  if (hesitationPhone || calm) {
    attachHesitationLifeline(lifelineHost, { carePhone: hesitationPhone });
  }

  const shellBody = panel ? panel.querySelector('.shell-body') : null;

  const persistDraftIfAllowed = () => {
    if (!safeDraftStorageKey) return;
    try {
      localStorage.setItem(safeDraftStorageKey, JSON.stringify(formState));
    } catch { /* ignore quota */ }
  };

  const renderStep = (resetScroll = false) => {
    const step = steps[idx];
    if (!step) return;
    const savedScroll = shellBody ? shellBody.scrollTop : 0;
    progressEl.textContent = `Step ${idx + 1} of ${steps.length}`;
    clear(stepHost);
    const rendered = step.render(formState, () => {
      persistDraftIfAllowed();
      renderStep(false);
    });
    if (rendered) stepHost.appendChild(rendered);
    backBtn.hidden = idx === 0;
    nextBtn.textContent = idx === steps.length - 1 ? (step.submitLabel || 'Send Request ✓') : 'Continue →';
    if (shellBody) {
      shellBody.scrollTop = resetScroll ? 0 : savedScroll;
    }
  };

  stepHost.addEventListener('input', () => {
    activeState.dirty = true;
    persistDraftIfAllowed();
  });
  stepHost.addEventListener('change', () => {
    activeState.dirty = true;
    persistDraftIfAllowed();
  });

  backBtn.addEventListener('click', () => {
    if (idx > 0) { idx -= 1; renderStep(true); }
  });

  nextBtn.addEventListener('click', () => {
    if (idx < steps.length - 1) {
      idx += 1;
      activeState.dirty = true;
      persistDraftIfAllowed();
      renderStep(true);
      return;
    }
    const handled = typeof onComplete === 'function' ? onComplete(formState) : false;
    if (!handled) {
      if (safeDraftStorageKey) {
        try { localStorage.removeItem(safeDraftStorageKey); } catch { /* ignore */ }
      }
      closeShell(true);
    }
  });

  renderStep(true);
}

export function openSafetyGate({ title, warning, confirmLabel = 'Confirm', onConfirm }) {
  openSheet({
    title,
    subtitle: 'Please confirm before continuing',
    drawer: false,
    detent: 'peek',
    bodyNodes: [el('div', { class: 'notice-bar notice-rose', text: warning })],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose',
        text: confirmLabel,
        onClick: () => { closeShell(true); if (onConfirm) onConfirm(); }
      })
    ]
  });
}

export function openUrgentConfirmSheet({
  title = 'Send Urgent Care Alert Now?',
  summary = '',
  warning = 'This notifies the on-call pastor right away so someone can reach out promptly.',
  confirmLabel = 'Send Alert Now',
  onConfirm
}) {
  openSheet({
    title,
    subtitle: 'Sent immediately when you confirm',
    drawer: false,
    detent: 'peek',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        summary ? el('div', { class: 'data-row' }, [el('span', { text: summary })]) : null,
        el('div', { class: 'notice-bar notice-rose', text: warning })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose',
        text: confirmLabel,
        onClick: () => { closeShell(true); if (onConfirm) onConfirm(); }
      })
    ]
  });
}

export function openQuickCard({
  title,
  subtitle = '',
  items = [],
  printable = false,
  wakeLock = false,
  sharePayload = null,
  qrUrl = '',
  qrCaption = ''
}) {
  const savedParent = (activeState.open && !activeState.isWizard && activeState._lastSheetSpec) ? activeState._lastSheetSpec : null;
  const resolvedQrUrl = String(qrUrl || (printable && sharePayload?.url ? sharePayload.url : "") || "").trim();
  const qrBlock = resolvedQrUrl ? createQrCodeCardBlock(resolvedQrUrl, qrCaption || "Point any phone camera here \u2014 zero app download required") : null;
  const rows = el('div', { class: 'data-list' }, items.map(it =>
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: it.label }),
        el('p', { class: 'muted', text: it.detail })
      ])
    ])
  ));
  const footer = [
    savedParent ? el("button", { type: "button", class: "btn btn-neutral", text: "\u2190 Back", onClick: () => openSheet({ ...savedParent, _fromBackRestore: true }) }) : null,
    sharePayload
      ? el('button', {
          type: 'button',
          class: 'btn btn-neutral',
          text: 'Share',
          onClick: () => nativeShareOrCopy(sharePayload)
        })
      : null,
    printable
      ? el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Card', onClick: () => printSafeOrOpenTopWindow() })
      : null,
    el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Card', onClick: () => closeShell(true) })
  ].filter(Boolean);
  openSheet({
    title,
    subtitle,
    detent: 'peek',
    bodyNodes: [qrBlock, rows].filter(Boolean),
    footerNodes: footer,
    wakeLock: Boolean(wakeLock || printable)
  });
}

export function openConflictRedirect({ claimedBy, alternates = [], onPickAlternate }) {
  const altRows = el('div', { class: 'data-list' },
    alternates.length
      ? alternates.slice(0, 3).map(alt => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: alt.title }),
            el('p', { class: 'muted', text: `${alt.window_label || 'Flexible'} · ${alt.tier || 'Neighbor Favor'}` })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Cover This Instead',
            onClick: () => { closeShell(true); if (onPickAlternate) onPickAlternate(alt); }
          })
        ]))
      : [el('p', { class: 'muted', text: 'Every other open request is covered right now — thank you for stepping up!' })]
  );

  openSheet({
    title: 'Good News — Just Covered!',
    subtitle: `${claimedBy} stepped in a moment ago so nobody makes a duplicate trip.`,
    detent: 'peek',
    bodyNodes: [
      el('p', { class: 'muted', text: 'Here are other neighbors who could still use a hand:' }),
      altRows
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

/**
 * Splice™ v26.0 — Unified Undo Toast with WCAG 2.2.1 & Modal Reparenting (Gates 74, 117, 121)
 */
export function showUndoToast(message, onUndo, opts = {}) {
  const durationMs = opts.durationMs ?? 8000;
  const openDialog = document.querySelector('dialog[open]');
  const toastRoot = document.getElementById('toastRegion');
  if (openDialog && toastRoot && !openDialog.contains(toastRoot)) {
    if (typeof openDialog.moveBefore === 'function') {
      openDialog.moveBefore(toastRoot, null);
    } else {
      openDialog.appendChild(toastRoot);
    }
    const restore = () => {
      if (toastRoot && document.body && !document.body.contains(toastRoot)) {
        document.body.appendChild(toastRoot);
      }
    };
    openDialog.addEventListener('close', restore, { once: true });
  }
  return showToast(message, {
    durationMs,
    onUndo,
    undoLabel: opts.undoLabel || 'Undo',
    tone: opts.tone || 'neutral'
  });
}

/**
 * Splice™ v26.0 — Untimed Two-Tap Arm -> Confirm Control (WCAG 2.5.7 / 400ms Debounce, Gate 121)
 */
export function buildArmConfirmButton({
  armLabel = 'Continue',
  confirmLabel = 'Confirm Action',
  cancelLabel = 'Keep As Is',
  btnClass = 'btn btn-rose btn-sm',
  debounceMs = 400,
  onConfirm
} = {}) {
  const wrap = el('div', { class: 'stack-row arm-confirm-wrap' });
  const armBtn = el('button', { type: 'button', class: btnClass, text: armLabel });
  const confirmStrip = el('div', { class: 'stack-row arm-confirm-strip', hidden: true });
  const confirmBtn = el('button', { type: 'button', class: 'btn btn-rose btn-sm', text: confirmLabel, disabled: true });
  const cancelBtn = el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: cancelLabel });

  let armTimer = null;
  armBtn.addEventListener('click', () => {
    armBtn.hidden = true;
    confirmStrip.hidden = false;
    confirmBtn.disabled = true;
    clearTimeout(armTimer);
    armTimer = setTimeout(() => {
      confirmBtn.disabled = false;
    }, debounceMs);
  });

  cancelBtn.addEventListener('click', () => {
    clearTimeout(armTimer);
    confirmStrip.hidden = true;
    armBtn.hidden = false;
    confirmBtn.disabled = true;
  });

  confirmBtn.addEventListener('click', () => {
    if (confirmBtn.disabled) return;
    confirmStrip.hidden = true;
    armBtn.hidden = false;
    if (typeof onConfirm === 'function') onConfirm();
  });

  confirmStrip.appendChild(confirmBtn);
  confirmStrip.appendChild(cancelBtn);
  wrap.appendChild(armBtn);
  wrap.appendChild(confirmStrip);
  return wrap;
}

if (typeof window !== 'undefined' && !window.__spliceForceCloseShellBound) {
  window.__spliceForceCloseShellBound = true;
  window.addEventListener('splice:force-close-shell', () => {
    try { if (activeState.open) closeShell(true); } catch {}
    try { document.querySelectorAll('[inert]').forEach(n => { n.inert = false; }); } catch {}
  });
}
