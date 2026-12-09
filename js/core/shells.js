/**
 * Splice™ v20.1 — Zero-Jump Modal/Sheet Shells, Predictability Receipts,
 * Hesitation Lifeline, Non-Sensitive Draft Persistence & Safe Quick-Exit Cover
 */

import {
  el, clear, acquireWakeLock, releaseWakeLock, isWakeLockActive, nativeShareOrCopy
} from './dom.js';
import { setCalmMode } from './state.js';
import { emitBus } from './bus.js';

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
  savedScrollY: 0,
  cleanupTimers: []
};

export function isShellOpen() {
  return activeState.open;
}

export function createDignityPledgeBanner(customText = DIGNITY_PLEDGE_TEXT) {
  return el('div', { class: 'notice-bar notice-amber block-gap-sm', role: 'note' }, [
    el('strong', { text: 'Dignity Promise: ' }),
    el('span', { text: customText })
  ]);
}

/**
 * 3-Line Trauma-Informed "What Happens Next" Predictability Receipt (Idea #22)
 * Rendered directly above submit actions so members never wonder who sees their request.
 */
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

/**
 * Calm 45-Second Hesitation Lifeline (Idea #8)
 * If someone struggles to fill out a multi-step Help or Crisis form, offers a gentle 1-tap call option.
 */
export function attachHesitationLifeline(hostEl, {
  afterMs = 45000,
  carePhone = '',
  message = 'Hard to put everything into words right now?',
  actionLabel = 'Call the Care Desk Directly',
  onRequestCallback = null
} = {}) {
  if (!hostEl) return () => {};
  const bar = el('div', { class: 'notice-bar notice-amber block-gap-sm', hidden: true }, [
    el('div', { class: 'stack-row' }, [
      el('span', { text: message }),
      onRequestCallback
        ? el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: actionLabel,
            onClick: () => onRequestCallback()
          })
        : (carePhone && !String(carePhone).includes('555-')
            ? el('a', { href: `tel:${String(carePhone).replace(/[^\d+]/g, '')}`, class: 'btn btn-amber btn-sm', text: actionLabel })
            : null)
    ])
  ]);
  hostEl.appendChild(bar);

  const timerId = window.setTimeout(() => {
    if (bar.isConnected) bar.hidden = false;
  }, Math.max(10000, Number(afterMs) || 45000));

  const clearFn = () => window.clearTimeout(timerId);
  activeState.cleanupTimers.push(clearFn);
  return clearFn;
}

export function quickExitSafe() {
  // 1. Immediately engage local neutral cover first (protects embedded church-app WebViews that block external redirects)
  const cover = document.getElementById('offlineCover');
  const mask = document.getElementById('inactivityMask');
  if (mask) mask.hidden = true;
  if (cover) cover.hidden = false;

  // 2. Flush any temporary session state, notify sibling tabs, and scrub URL history
  try {
    sessionStorage.removeItem('splice_active_crisis_draft');
    sessionStorage.clear();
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

export function closeShell(force = false) {
  if (!force && activeState.isWizard && activeState.dirty && typeof activeState.promptDiscard === 'function') {
    activeState.promptDiscard();
    return;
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
    clear(root);
    root.hidden = true;
  }
  document.body.classList.remove('shell-open');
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
    savedScrollY: 0,
    cleanupTimers: []
  };

  document.dispatchEvent(new CustomEvent('splice:shell-closed'));

  requestAnimationFrame(() => {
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
  sheet = false
}) {
  const root = document.getElementById('shellRoot');
  if (!root) return null;

  const preservedScrollY = activeState.open ? activeState.savedScrollY : window.scrollY;
  const preservedOpener = activeState.open && activeState.openerEl
    ? activeState.openerEl
    : (document.activeElement instanceof HTMLElement ? document.activeElement : null);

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

  const shouldWakeLock = Boolean(calm || wakeLock);
  const wakeBtn = shouldWakeLock
    ? el('button', {
        type: 'button',
        class: 'badge badge-harbor',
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

  const finalBody = showDignityPledge
    ? [...bodyNodes, createDignityPledgeBanner()]
    : bodyNodes;

  const panel = el('div', {
    class: sheet ? 'shell-panel shell-bottom-sheet' : 'shell-panel',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': title
  }, [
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
    el('div', { class: 'shell-header' }, [
      el('div', {}, [
        el('h2', { class: 'shell-title', text: title }),
        subtitle ? el('p', { class: 'shell-subtitle', text: subtitle }) : null,
        wakeBtn ? el('div', { class: 'block-gap-sm' }, [wakeBtn]) : null
      ]),
      closeBtn
    ]),
    el('div', { class: 'shell-body' }, finalBody),
    footerNodes.length ? el('div', { class: 'shell-footer' }, footerNodes) : null
  ]);

  root.onclick = e => {
    if (allowBackdropClose && e.target === root) closeShell(false);
  };

  root.appendChild(panel);
  root.hidden = false;
  document.body.classList.add('shell-open');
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

  requestAnimationFrame(() => closeBtn.focus({ preventScroll: true }));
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
  bottomSheet = true
}) {
  return mountShell({
    title,
    subtitle,
    bodyNodes,
    footerNodes,
    calm,
    wakeLock,
    showDignityPledge,
    isWizard: false,
    allowBackdropClose: !calm,
    sheet: bottomSheet
  });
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
  // Security Law: Never persist drafts on calm/crisis/pastor/sensitive wizards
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

/**
 * Immediate 1-tap confirmation sheet for urgent alerts (Crisis, On-Call Pastor).
 * Never delays urgent alerts in a client-side setTimeout that mobile OSes freeze on screen lock.
 */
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
  sharePayload = null
}) {
  const rows = el('div', { class: 'data-list' }, items.map(it =>
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: it.label }),
        el('p', { class: 'muted', text: it.detail })
      ])
    ])
  ));
  const footer = [
    sharePayload
      ? el('button', {
          type: 'button',
          class: 'btn btn-neutral',
          text: 'Share',
          onClick: () => nativeShareOrCopy(sharePayload)
        })
      : null,
    printable
      ? el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Card', onClick: () => window.print() })
      : null,
    el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
  ].filter(Boolean);
  openSheet({
    title,
    subtitle,
    bodyNodes: [rows],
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
    bodyNodes: [
      el('p', { class: 'muted', text: 'Here are other neighbors who could still use a hand:' }),
      altRows
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}