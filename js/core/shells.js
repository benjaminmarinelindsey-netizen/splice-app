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
  keyHandler: null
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

export function quickExitSafe() {
  // Wave 2: Flush unsaved crisis drafts, synchronize across tabs, and scrub history state
  try {
    sessionStorage.removeItem('splice_active_crisis_draft');
    emitBus('quick_exit', { ts: Date.now() });
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, 'Local Weather', window.location.pathname);
    }
  } catch { /* ignore */ }

  if (navigator.onLine) {
    window.location.replace('https://www.weather.gov');
    return;
  }
  const cover = document.getElementById('offlineCover');
  const mask = document.getElementById('inactivityMask');
  if (mask) mask.hidden = true;
  if (cover) cover.hidden = false;
  closeShell(true);
}

export function closeShell(force = false) {
  if (!force && activeState.isWizard && activeState.dirty && typeof activeState.promptDiscard === 'function') {
    activeState.promptDiscard();
    return;
  }
  if (activeState.keyHandler) {
    document.removeEventListener('keydown', activeState.keyHandler, true);
  }
  if (activeState.wakeLocked) {
    releaseWakeLock().catch(() => {});
  }
  const returnFocusTo = activeState.openerEl;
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
    keyHandler: null
  };
  document.dispatchEvent(new CustomEvent('splice:shell-closed'));
  if (returnFocusTo && typeof returnFocusTo.focus === 'function' && returnFocusTo.isConnected) {
    requestAnimationFrame(() => returnFocusTo.focus());
  }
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
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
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
  if (activeState.keyHandler) {
    document.removeEventListener('keydown', activeState.keyHandler, true);
  }
  if (activeState.wakeLocked) {
    releaseWakeLock().catch(() => {});
  }
  const openerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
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
            el('a', { href: 'tel:988', class: 'btn btn-harbor btn-sm', text: '988 Crisis Line' })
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
    openerEl,
    keyHandler,
    promptDiscard: () => {
      clear(discardSlot);
      discardSlot.append(
        el('span', { text: 'Leave this unfinished request?' }),
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Keep Editing', onClick: () => { discardSlot.hidden = true; } }),
          el('button', { type: 'button', class: 'btn btn-rose btn-sm', text: 'Discard & Close', onClick: () => closeShell(true) })
        ])
      );
      discardSlot.hidden = false;
    }
  };

  requestAnimationFrame(() => closeBtn.focus());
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
  wakeLock = false,
  showDignityPledge = false,
  onComplete
}) {
  const formState = {};
  let idx = 0;

  const progressEl = el('div', { class: 'wizard-progress' });
  const stepHost = el('div', {});
  const backBtn = el('button', { type: 'button', class: 'btn btn-neutral', text: 'Back' });
  const nextBtn = el('button', { type: 'button', class: 'btn btn-amber', text: 'Continue' });

  const panel = mountShell({
    title,
    subtitle,
    calm,
    wakeLock,
    showDignityPledge,
    isWizard: true,
    allowBackdropClose: false,
    bodyNodes: [progressEl, stepHost],
    footerNodes: [backBtn, nextBtn]
  });

  const shellBody = panel ? panel.querySelector('.shell-body') : null;

  const renderStep = (resetScroll = false) => {
    const step = steps[idx];
    if (!step) return;
    const savedScroll = shellBody ? shellBody.scrollTop : 0;
    progressEl.textContent = `Step ${idx + 1} of ${steps.length}`;
    clear(stepHost);
    const rendered = step.render(formState, () => renderStep(false));
    if (rendered) stepHost.appendChild(rendered);
    backBtn.hidden = idx === 0;
    nextBtn.textContent = idx === steps.length - 1 ? (step.submitLabel || 'Submit ✓') : 'Continue →';
    if (shellBody) {
      shellBody.scrollTop = resetScroll ? 0 : savedScroll;
    }
  };

  stepHost.addEventListener('input', () => { activeState.dirty = true; });
  stepHost.addEventListener('change', () => { activeState.dirty = true; });

  backBtn.addEventListener('click', () => {
    if (idx > 0) { idx -= 1; renderStep(true); }
  });

  nextBtn.addEventListener('click', () => {
    if (idx < steps.length - 1) {
      idx += 1;
      activeState.dirty = true;
      renderStep(true);
      return;
    }
    const handled = typeof onComplete === 'function' ? onComplete(formState) : false;
    if (!handled) closeShell(true);
  });

  renderStep(true);
}

export function openSafetyGate({ title, warning, confirmLabel = 'Confirm', onConfirm }) {
  openSheet({
    title,
    subtitle: 'Please confirm this action',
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
 * Immediate 1-tap confirmation sheet for urgent alerts (Crisis, Ping On-Call Pastor, Safe Harbor).
 * Never delays urgent alerts in a client-side setTimeout that iOS/Android can freeze on screen lock.
 */
export function openUrgentConfirmSheet({
  title = 'Send Urgent Care Alert Now?',
  summary = '',
  warning = 'This notifies the on-call pastor immediately so someone can follow up right away.',
  confirmLabel = 'Send Alert Immediately',
  onConfirm
}) {
  openSheet({
    title,
    subtitle: 'Sent immediately upon confirmation — zero timer delay',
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
            el('p', { class: 'muted', text: `${alt.window_label} · ${alt.tier}` })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Cover This Instead',
            onClick: () => { closeShell(true); if (onPickAlternate) onPickAlternate(alt); }
          })
        ]))
      : [el('p', { class: 'muted', text: 'All other open needs are currently covered — thank you!' })]
  );

  openSheet({
    title: 'Good News — Just Covered!',
    subtitle: `${claimedBy} claimed this slot a moment ago so nobody duplicates the trip.`,
    bodyNodes: [
      el('p', { class: 'muted', text: 'Here are nearby open needs that could still use a hand:' }),
      altRows
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}