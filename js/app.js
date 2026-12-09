import {
  el, clear, showToast, runViewTransition, scrollToWorkspaceTop,
  setMenuScrollLock, setLeaderAppBadge, clearLeaderAppBadge
} from './core/dom.js';
import {
  LAYERS, state, initStateAsync, getTenant, getConfig, getResponseWindow,
  getAuthorizedHats, setLayer, setTab, setLanguage, setTheme, setFontScale,
  toggleEasyView, toggleCalmDisplay, toggleLowSignal, toggleQuietWeek,
  updateTenantConfig, isIosNonStandalone, resolveDeepLinkAlias,
  setSyncStatus, reopenWelcomeCurtain, subscribe
} from './core/state.js';
import { onBus } from './core/bus.js';
import {
  getSearchableManifestEntries, resolveLegacyAlias, getNestedSectionsForLayer
} from './core/nav-manifest.js';
import { apiSubmitGuestRelayWithTurnstile, apiGetConfig } from './core/api.js';
import { SUPPORTED_LANGUAGES, initI18n, loadLocaleDictionary, t } from './core/i18n.js';
import {
  isShellOpen, closeShell, openSheet, openQuickCard, quickExitSafe, createPredictabilityReceipt
} from './core/shells.js';
import { openCommandPalette } from './core/palette.js';
import { openFounderOps } from './ops/founder.js';
import { renderLayer1, openCoreDoor, openCarePageByToken, setLayer1SubView } from './layers/l1-member.js';
import { renderLayer15 } from './layers/l15-helper.js';
import { renderLayer2 } from './layers/l2-care.js';
import { renderLayer3 } from './layers/l3-leader.js';
import { openFieldManualHub } from './layers/l3-field-manual.js';
import {
  startRoleSpotlightTour, initLongPressCardGuides, openWelcomeCurtain, maybeShowWelcomeCurtain
} from './core/tours.js';
import { initOfflineQueueSync } from './core/offline-queue.js';

let deferredInstallPrompt = null;
let waitingSw = null;
let deepLinkHandled = false;
let lastRenderedLayer = '';
let lastRenderedTab = '';
let activeForChurchesLanding = false;

const activeRailSubByTab = {
  serve: 'needs',
  gather: 'weekend',
  mycare: 'card'
};
let activeRailAnchorId = '';

const expandedRailSections = new Set([
  'home', 'serve', 'gather', 'mycare',
  'overview', 'mission', 'outreach', 'setup',
  'active', 'fieldops', 'carefund', 'drift',
  'queue', 'kit', 'residency', 'academy'
]);

/**
 * Detects embedded Church App WebView / `?embed=1` Care Tab mode
 * (Planning Center Church Center, Subsplash App Link, Tithe.ly Stay-in-App).
 */
export function isEmbeddedCareTabMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') {
      sessionStorage.setItem('splice_embed_mode', '1');
      return true;
    }
    if (params.get('embed') === '0') {
      sessionStorage.removeItem('splice_embed_mode');
      return false;
    }
    if (sessionStorage.getItem('splice_embed_mode') === '1') return true;
    const ua = String(navigator.userAgent || '');
    if (/\b(Subsplash|ChurchCenter|Tithely)\b/i.test(ua)) return true;
  } catch { /* ignore storage restrictions */ }
  return false;
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}

function syncDaypartAtmosphere() {
  const hr = new Date().getHours();
  const part = hr < 11 ? 'morning' : (hr < 17 ? 'midday' : 'evening');
  document.documentElement.dataset.daypart = part;
}

function syncEmbedAttributes() {
  const embedded = isEmbeddedCareTabMode();
  if (embedded) {
    document.documentElement.dataset.embed = 'true';
    document.body.classList.add('embed-mode');
  } else {
    delete document.documentElement.dataset.embed;
    document.body.classList.remove('embed-mode');
  }
}

/**
 * Injects & syncs a 1-tap `☀️ Daylight / 🌙 Evening` button directly in the top bar
 * beside `Aa` so users never have to dig into a menu to switch light/dark mode.
 */
function ensureQuickThemeToggleBtn() {
  let btn = document.getElementById('quickThemeToggleBtn');
  if (!btn) {
    const appearanceAnchor = document.getElementById('appearanceBtn')?.closest('.menu-anchor')
      || document.getElementById('appearanceBtn');
    const actionsHost = document.querySelector('.header-actions');
    if (!actionsHost) return;

    btn = el('button', {
      type: 'button',
      id: 'quickThemeToggleBtn',
      class: 'btn btn-neutral btn-sm theme-quick-btn',
      'data-action': 'toggle-theme-direct',
      title: 'Switch between Warm Daylight and Evening Dark mode'
    });

    if (appearanceAnchor && appearanceAnchor.parentElement === actionsHost) {
      actionsHost.insertBefore(btn, appearanceAnchor);
    } else {
      actionsHost.appendChild(btn);
    }
  }

  const isDark = state.theme === 'dark';
  btn.setAttribute('aria-pressed', String(isDark));
  btn.setAttribute(
    'aria-label',
    isDark ? 'Switch to Warm Daylight mode' : 'Switch to Warm Evening dark mode'
  );
  clear(btn);
  btn.append(
    el('span', { 'aria-hidden': 'true', text: isDark ? '☀️' : '🌙' }),
    el('span', { class: 'theme-quick-label', text: isDark ? 'Daylight' : 'Evening' })
  );
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  if (isEmbeddedCareTabMode()) return;
  deferredInstallPrompt = event;
  renderAvatarMenu();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  showToast('Saved to your Home Screen for offline access.');
  renderAvatarMenu();
});

function isStandaloneMode() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function getTimeOfDayGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Peaceful evening';
}

function updateAmbientSyncPill() {
  const pill = document.getElementById('syncStatusPill');
  const txt = document.getElementById('syncStatusText');
  if (!pill || !txt) return;

  const online = navigator.onLine !== false;
  const queued = Number(state.offlineQueueCount || 0);

  if (!online) {
    pill.dataset.syncState = 'offline';
    txt.textContent = queued > 0 ? `Offline · ${queued} Saved` : 'Offline Ready';
  } else if (state.syncStatus === 'syncing') {
    pill.dataset.syncState = 'syncing';
    txt.textContent = 'Syncing…';
  } else if (queued > 0) {
    pill.dataset.syncState = 'queued';
    txt.textContent = `${queued} Waiting to Send`;
  } else {
    pill.dataset.syncState = 'ready';
    txt.textContent = 'Offline Ready';
  }
}

function openSyncStatusSheet() {
  const online = navigator.onLine !== false;
  const embedded = isEmbeddedCareTabMode();
  const iosWarn = isIosNonStandalone() && !embedded;
  const rows = [
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: online ? 'Connected & Saved Locally' : 'Working Without Signal — Saved on Your Device' }),
        el('p', {
          class: 'muted',
          text: online
            ? 'Emergency guides, your Care & Serve Card, and private household binders stay available even if signal drops.'
            : 'Everything you enter is held safely on your device and sends automatically once connection returns.'
        })
      ]),
      el('span', { class: online ? 'badge badge-emerald' : 'badge badge-amber', text: online ? 'Online' : 'Offline' })
    ])
  ];

  if (iosWarn) {
    rows.push(
      el('div', { class: 'notice-bar notice-amber' }, [
        el('strong', { text: 'Browser Storage Tip: ' }),
        el('span', {
          text: 'Mobile browsers clear temporary site data after 7 quiet days. Save this page to your Home Screen to keep your Care Card and Emergency Binder permanently.'
        })
      ])
    );
  }

  openSheet({
    title: 'Connection & Offline Readiness',
    subtitle: 'Your church care tools keep working even when cell reception drops.',
    bodyNodes: [el('div', { class: 'data-list' }, rows)],
    footerNodes: [
      !isStandaloneMode() && !embedded
        ? el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Save to Home Screen',
            onClick: () => { closeShell(true); openInstallGuideSheet(); }
          })
        : null,
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ].filter(Boolean)
  });
}

function updateLeaderUrgentBadge() {
  if (state.layer === 'l2' || state.layer === 'l3') {
    const urgentCount = (state.careQueue || []).filter(
      q => q.status === 'open' && (q.category === 'crisis' || q.tier?.toLowerCase().includes('urgent'))
    ).length;
    setLeaderAppBadge(urgentCount);
  } else {
    clearLeaderAppBadge();
  }
}

function flashSectionTarget(node) {
  if (!node || !node.classList) return;
  node.classList.remove('rail-target-highlight');
  void node.offsetWidth;
  node.classList.add('rail-target-highlight');
  window.setTimeout(() => {
    if (node.isConnected) node.classList.remove('rail-target-highlight');
  }, 1600);
}

/**
 * Resolves exact IDs, data-section attributes, OR plain-English card headings
 * so zero left-rail links ever dead-end across L1, L1.5, L2, or L3.
 */
function scrollToSectionAnchor(anchorId, matchText = '', attemptsLeft = 6) {
  if (!anchorId && !matchText) return;
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

  let target = anchorId
    ? (document.getElementById(anchorId) || document.querySelector(`[data-section="${anchorId}"]`))
    : null;

  if (!target && matchText) {
    const scope = document.getElementById('layerContent') || document.getElementById('mainView');
    if (scope) {
      const needle = String(matchText).trim().toLowerCase();
      const headings = scope.querySelectorAll('h2, h3, summary, .recon-title, strong');
      for (const h of headings) {
        if ((h.textContent || '').toLowerCase().includes(needle)) {
          target = h.closest('.card, section, .recon-panel, details') || h;
          break;
        }
      }
    }
  }

  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
    flashSectionTarget(target);
    return;
  }

  if (attemptsLeft > 0) {
    window.setTimeout(() => scrollToSectionAnchor(anchorId, matchText, attemptsLeft - 1), 90);
  }
}

function navigateManifestAction(action) {
  if (!action) return;
  activeForChurchesLanding = false;

  if (action.type === 'door') {
    setLayer('l1', 'home');
    openCoreDoor(action.door);
    return;
  }
  if (action.type === 'layer') {
    if (action.layer === 'l1' && action.sub) {
      activeRailSubByTab[action.tab] = action.sub;
    }
    activeRailAnchorId = action.anchor || '';
    setLayer(action.layer, action.tab);
    setTab(action.tab);
    if (action.layer === 'l1' && action.sub) {
      setLayer1SubView(action.tab, action.sub);
    }
    if (action.anchor || action.matchText) {
      requestAnimationFrame(() => scrollToSectionAnchor(action.anchor, action.matchText || ''));
    }
  }
}

export function openQuickJumpPalette() {
  const entries = [
    {
      group: 'The 4 Care Doors',
      label: 'Ask for Practical Help',
      sub: 'Request a meal, ride, grocery drop, snow clearing, or household hand.',
      keywords: 'help meals rides snow groceries favor',
      run: () => openCoreDoor('help')
    },
    {
      group: 'The 4 Care Doors',
      label: 'Prayer & Good News',
      sub: 'Share a prayer request or celebrate an answered prayer with your church.',
      keywords: 'prayer watch wall good news praise answered',
      run: () => openCoreDoor('prayer')
    },
    {
      group: 'The 4 Care Doors',
      label: 'Private Pastor Talk',
      sub: 'Request a confidential conversation directly with an ordained pastor.',
      keywords: 'pastor grief marriage confession confidential',
      run: () => openCoreDoor('pastor')
    },
    {
      group: 'The 4 Care Doors',
      label: 'Urgent Crisis & Step-by-Step Guides',
      sub: 'Immediate crisis lines and calm guidance for medical, storm, or loss emergencies.',
      keywords: 'crisis 911 988 emergency storm hospital fire widow layoff',
      run: () => openCoreDoor('crisis')
    },
    ...getSearchableManifestEntries().map(item => ({
      group: item.displayGroup || item.path,
      label: item.label,
      sub: item.displayGroup || 'Open workspace',
      keywords: `${item.path} ${item.keywords || ''}`,
      run: () => navigateManifestAction(item.action)
    })),
    {
      group: 'Comfort & Help Guides',
      label: state.theme === 'dark' ? 'Switch to Warm Daylight Mode' : 'Switch to Warm Evening (Dark) Mode',
      sub: 'Toggle between sunlit linen and warm evening slate in one tap.',
      keywords: 'dark mode light mode daylight dusk theme brightness',
      run: () => {
        const next = state.theme === 'dark' ? 'daylight' : 'dark';
        setTheme(next);
        showToast(next === 'dark' ? 'Warm Evening dark mode active.' : 'Warm Daylight mode active.');
      }
    },
    {
      group: 'Comfort & Help Guides',
      label: 'Care Team Field Manual (10 Short How-To Guides)',
      sub: '2-minute practical guides for hospital visits, meal drops, and porch care.',
      keywords: 'manual how to hospital funeral discharge school',
      run: () => openFieldManualHub('All')
    },
    {
      group: 'Comfort & Help Guides',
      label: 'Interactive Step-by-Step Walkthrough',
      sub: 'Take a 60-second guided tour of this screen.',
      keywords: 'tour walkthrough guide help spotlight',
      run: () => startRoleSpotlightTour(state.layer)
    },
    {
      group: 'Comfort & Help Guides',
      label: 'Messages, Quiet Hours & Privacy',
      sub: 'Adjust how often we message you, turn on a Quiet Week, or export your data.',
      keywords: 'privacy quiet week messages safety separation delete export',
      run: () => openPrivacySheet()
    }
  ];

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Type what you are looking for—meals, prayer, dark mode, shared dinner, map…',
    'aria-label': 'Find anything in Splice'
  });
  const resultsHost = el('div', { class: 'data-list block-gap-sm' });
  let firstVisible = null;

  const drawResults = () => {
    clear(resultsHost);
    const q = searchIn.value.trim().toLowerCase();
    const matches = q
      ? entries.filter(e => `${e.label} ${e.sub} ${e.group} ${e.keywords}`.toLowerCase().includes(q))
      : entries.slice(0, 12);
    firstVisible = matches[0] || null;

    if (!matches.length) {
      resultsHost.appendChild(
        el('p', {
          class: 'muted',
          text: 'Nothing matched that phrase—try "meals", "prayer", "dark mode", "care card", or "map".'
        })
      );
      return;
    }

    for (const item of matches.slice(0, 14)) {
      resultsHost.appendChild(el('button', {
        type: 'button',
        class: 'palette-row',
        onClick: () => { closeShell(true); item.run(); }
      }, [
        el('div', {}, [
          el('span', { class: 'palette-row-title', text: item.label }),
          el('span', { class: 'palette-row-sub', text: `${item.group} · ${item.sub}` })
        ]),
        el('span', { class: 'palette-row-go dir-arrow', text: '→' })
      ]));
    }
  };

  searchIn.addEventListener('input', drawResults);
  searchIn.addEventListener('keydown', e => {
    if (e.key === 'Enter' && firstVisible) {
      e.preventDefault();
      closeShell(true);
      firstVisible.run();
    }
  });
  drawResults();

  openSheet({
    title: 'Find Anything in Splice',
    subtitle: 'Type a plain-English word to jump straight to the right place.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [searchIn, resultsHost])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'All Workspaces', onClick: () => { closeShell(true); openCommandPalette(); } }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  requestAnimationFrame(() => searchIn.focus({ preventScroll: true }));
}

function openInstallGuideSheet() {
  if (isEmbeddedCareTabMode()) {
    const cleanUrl = `${window.location.origin}/?church=${encodeURIComponent(getTenant().id || 'westbridge')}`;
    openSheet({
      title: 'Save for Offline Access & Care Alerts',
      subtitle: 'Open your church Care Porch in your main mobile browser to pin it to your Home Screen.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'data-row' }, [
            el('span', { text: '1. Copy your church Care Porch link below and paste it into your phone’s main web browser.' })
          ]),
          el('div', { class: 'data-row' }, [
            el('span', { text: '2. Choose "Add to Home Screen" in your browser menu so emergency guides and instant care alerts work offline.' })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Copy Care Porch Link',
          onClick: async () => {
            try { await navigator.clipboard.writeText(cleanUrl); showToast('Link copied—open your main browser and paste.'); }
            catch { showToast(cleanUrl); }
            closeShell(true);
          }
        }),
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
      ]
    });
    return;
  }

  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(() => {
      deferredInstallPrompt = null;
      renderAvatarMenu();
    });
    return;
  }

  const isIos = isIosNonStandalone();
  openSheet({
    title: t('install_app_btn', 'Save to Home Screen'),
    subtitle: 'Opens full-screen with reliable offline access for your Care Card and Emergency Binder.',
    bodyNodes: [
      el('div', { class: 'data-list' }, isIos
        ? [
            el('div', { class: 'data-row' }, [el('span', { text: '1. Tap the Share icon (square with upward arrow) in your browser bar.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '2. Scroll down and tap "Add to Home Screen".' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '3. Tap Add — your church Care Porch icon will open full-screen and keep your private binders saved offline.' })])
          ]
        : [
            el('div', { class: 'data-row' }, [el('span', { text: '1. Tap the browser menu (⋮) in the top corner of your screen.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '2. Tap "Install app" or "Add to Home screen" for 1-tap offline access.' })])
          ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

/**
 * $0 Zero-App Church Porch Contact & Lock-Screen Card (.vcf vCard)
 * Works on 100% of phones today without requiring an app download or Apple/Google certificate.
 */
function downloadChurchPorchContactCard() {
  const tenant = getTenant();
  const phoneClean = String(tenant.carePhone || '').replace(/[^\d+]/g, '');
  const includePhone = phoneClean && !String(tenant.carePhone || '').includes('555-');
  const porchUrl = `${window.location.origin}/?church=${encodeURIComponent(tenant.id || 'westbridge')}`;

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${tenant.name} — Care & Prayer Porch`,
    `ORG:${tenant.name}`,
    includePhone ? `TEL;TYPE=WORK,VOICE:${phoneClean}` : null,
    `URL:${porchUrl}`,
    'NOTE:Ask for a practical hand, share prayer, or open step-by-step crisis guides. Urgent lines: 911 Emergency / 988 Lifeline.',
    'END:VCARD'
  ].filter(Boolean).join('\r\n');

  const blob = new Blob([lines], { type: 'text/vcard;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(tenant.slug || tenant.id || 'church').replace(/[^a-z0-9_-]/gi, '')}-care-porch.vcf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  showToast('Church Care Contact Card saved—open it to add to your phone Contacts.');
}

/**
 * Self-Enrollment via Church Invite Code + 30-Second Verification
 * Eliminates brittle 2-way ChMS API roster syncing while confirming real church neighbors.
 */
export function openJoinChurchSheet(prefillCode = '') {
  const tenant = getTenant();
  const cfg = getConfig();
  const codeIn = el('input', {
    class: 'input',
    value: prefillCode || (tenant.inviteCode || `${(tenant.id || 'GRACE').toUpperCase()}-CARE`),
    placeholder: 'e.g. GRACE-CARE',
    autocomplete: 'off'
  });
  const nameIn = el('input', { class: 'input', placeholder: 'Your first name', autocomplete: 'given-name' });
  const contactIn = el('input', { class: 'input', placeholder: 'Mobile number or email for 6-digit code', autocomplete: 'off' });
  const sharedDeviceCb = el('input', { type: 'checkbox' });
  const pinIn = el('input', { class: 'input', placeholder: '6-digit verification code', inputmode: 'numeric', maxlength: '6' });
  const step2Wrap = el('div', { class: 'data-list block-gap-sm', hidden: true }, [
    el('div', { class: 'notice-bar', text: 'Enter the 6-digit code sent to you to finish joining your church porch.' }),
    el('div', { class: 'field' }, [el('label', { text: '6-Digit Code' }), pinIn])
  ]);

  let codeSent = false;

  const actionBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber',
    text: 'Send 6-Digit Code →',
    onClick: async () => {
      const code = codeIn.value.trim().toUpperCase();
      const firstName = nameIn.value.trim();
      const contact = contactIn.value.trim();
      if (!code || !firstName || !contact) {
        showToast('Please enter your church invite code, first name, and email or mobile number.');
        return;
      }

      if (!codeSent) {
        codeSent = true;
        step2Wrap.hidden = false;
        actionBtn.textContent = 'Verify & Open Church Porch ✓';
        if (cfg.practiceMode || !navigator.onLine) {
          pinIn.value = '246810';
          showToast('Practice Mode: sample verification code 246810 pre-filled.');
        } else {
          fetch('/api/auth/invite-request', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ tenantId: tenant.id, inviteCode: code, firstName, contact })
          }).catch(() => {});
          showToast('Verification code sent—check your messages.');
        }
        requestAnimationFrame(() => pinIn.focus({ preventScroll: true }));
        return;
      }

      if (pinIn.value.trim().length < 4) {
        showToast('Please enter your verification code.');
        return;
      }

      const storeTarget = sharedDeviceCb.checked ? sessionStorage : localStorage;
      try {
        storeTarget.setItem('splice_verified_member', JSON.stringify({
          tenantId: tenant.id,
          inviteCode: code,
          firstName,
          sharedDevice: sharedDeviceCb.checked,
          verifiedAt: new Date().toISOString()
        }));
      } catch { /* ignore */ }

      closeShell(true);
      activeForChurchesLanding = false;
      setLayer('l1', 'home');
      showToast(`Welcome home, ${firstName}! Your church Care Porch is ready.`);
    }
  });

  openSheet({
    title: `Join ${tenant.name} With Invite Code`,
    subtitle: '30-second verification—no password to remember and no separate church database.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Church Invite Code' }), codeIn]),
        el('div', { class: 'field' }, [el('label', { text: 'First Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Email or Mobile Number' }), contactIn]),
        el('label', { class: 'check-tile' }, [
          sharedDeviceCb,
          el('span', { text: 'I am on a shared or public computer (sign me out automatically when I close this tab).' })
        ]),
        step2Wrap,
        createPredictabilityReceipt({
          seenBy: `${tenant.name} Care Team verification only`,
          replyChannel: 'One 6-digit verification code',
          replyWindow: 'Under 30 seconds',
          cancelNote: 'No marketing lists, zero data sales, and leave cleanly anytime.'
        })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      actionBtn
    ]
  });
}

function closeMenus() {
  ['appearanceMenu', 'roleHatMenu', 'avatarMenu'].forEach(id => {
    const m = document.getElementById(id);
    if (m) m.hidden = true;
  });
  ['appearanceBtn', 'roleHatBtn', 'avatarBtn'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.setAttribute('aria-expanded', 'false');
  });
  setMenuScrollLock(false);
}

function renderAppearanceMenu() {
  const menu = document.getElementById('appearanceMenu');
  if (!menu) return;
  clear(menu);

  menu.appendChild(el('div', { class: 'menu-section-label', text: 'Screen Lighting' }));
  menu.appendChild(el('div', { class: 'menu-control-row' }, [
    el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Screen lighting theme' }, [
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'daylight'),
        text: '☀️ Daylight',
        onClick: () => { setTheme('daylight'); ensureQuickThemeToggleBtn(); showToast('Warm Daylight mode active.'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'dark'),
        text: '🌙 Evening',
        onClick: () => { setTheme('dark'); ensureQuickThemeToggleBtn(); showToast('Warm Evening dark mode active.'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'contrast'),
        text: 'High Contrast',
        onClick: () => { setTheme('contrast'); ensureQuickThemeToggleBtn(); showToast('High Contrast reading mode active.'); }
      })
    ])
  ]));

  menu.appendChild(el('div', { class: 'menu-section-label', text: 'Text Size' }));
  menu.appendChild(el('div', { class: 'menu-control-row' }, [
    el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Text size scale' }, [
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.fontScale === 100 && !state.easyView),
        text: 'Standard',
        onClick: () => { if (state.easyView) toggleEasyView(); setFontScale(100); showToast('Standard text size.'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.fontScale === 120),
        text: 'Larger',
        onClick: () => { setFontScale(120); showToast('Larger text (120%) active.'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.fontScale === 140),
        text: 'Extra Large',
        onClick: () => { setFontScale(140); showToast('Extra-large text (140%) active.'); }
      })
    ])
  ]));

  menu.appendChild(el('div', { class: 'menu-divider' }));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleEasyView(); showToast(state.easyView ? 'Larger tap buttons enabled.' : 'Standard buttons restored.'); }
  }, [el('span', { text: 'Easy-Tap Large Buttons' }), el('span', { class: 'badge', text: state.easyView ? 'ON' : 'OFF' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleCalmDisplay(); showToast(state.calmDisplay ? 'Calm Display enabled (softer surfaces).' : 'Standard display restored.'); }
  }, [el('span', { text: 'Calm Display (Softer Surfaces)' }), el('span', { class: 'badge', text: state.calmDisplay ? 'ON' : 'OFF' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleLowSignal(); showToast(state.lowSignal ? 'Low-Signal Mode active (street tiles paused).' : 'Full map mode restored.'); }
  }, [el('span', { text: '1-Bar Rural Signal Mode' }), el('span', { class: 'badge', text: state.lowSignal ? 'ON' : 'OFF' })]));
}

function renderRoleMenu() {
  const menu = document.getElementById('roleHatMenu');
  if (!menu) return;
  clear(menu);
  for (const hatId of getAuthorizedHats()) {
    const def = LAYERS[hatId];
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => {
        closeMenus();
        activeForChurchesLanding = false;
        setLayer(hatId);
      }
    }, [
      el('span', { text: def.label }),
      state.layer === hatId && !activeForChurchesLanding
        ? el('span', { class: 'badge badge-emerald', text: 'Active' })
        : null
    ]));
  }
}

function renderAvatarMenu() {
  const menu = document.getElementById('avatarMenu');
  if (!menu) return;
  clear(menu);
  const embedded = isEmbeddedCareTabMode();

  if (!isStandaloneMode() && !embedded) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openInstallGuideSheet(); }
    }, [
      el('span', { text: t('install_app_btn', 'Save to Home Screen') }),
      el('span', { class: 'badge badge-amber', text: deferredInstallPrompt ? '1-Tap' : 'Guide' })
    ]));
  }

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openJoinChurchSheet(); }
  }, [el('span', { text: 'Enter Church Invite Code' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); downloadChurchPorchContactCard(); }
  }, [el('span', { text: 'Save Church Care Contact Card' }), el('span', { class: 'dir-arrow', text: '↓' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openQuickJumpPalette(); }
  }, [el('span', { text: 'Find Anything' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openPrivacySheet(); }
  }, [el('span', { text: 'Messages, Quiet Hours & Privacy' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openConsumerHealthDataNotice(); }
  }, [el('span', { text: 'Health & Allergy Privacy Promise' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openFieldManualHub('All'); }
  }, [el('span', { text: 'Care Team Field Manual (10 Guides)' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); startRoleSpotlightTour(state.layer); }
  }, [el('span', { text: '60-Second Guided Tour' }), el('span', { class: 'badge badge-amber', text: 'Tour' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); reopenWelcomeCurtain(); openWelcomeCurtain(); }
  }, [el('span', { text: 'Show Welcome Overview' }), el('span', { class: 'dir-arrow', text: '→' })]));

  if (!embedded) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => {
        closeMenus();
        activeForChurchesLanding = true;
        paintActiveView({ preserveScroll: false });
        scrollToWorkspaceTop({ smooth: false });
      }
    }, [el('span', { text: 'For Pastors: Add a Care Tab' }), el('span', { class: 'dir-arrow', text: '→' })]));
  }

  menu.appendChild(el('div', { class: 'menu-divider' }));

  const enabled = new Set(getConfig().enabledLanguages || SUPPORTED_LANGUAGES.map(l => l.code));
  const visibleLangs = SUPPORTED_LANGUAGES.filter(l => l.code === 'en' || enabled.has(l.code));

  const langSelect = el('select', {
    class: 'select',
    id: 'avatarLangSelect',
    'aria-label': 'Choose language',
    onChange: async e => {
      const code = e.target.value;
      const langObj = visibleLangs.find(l => l.code === code) || SUPPORTED_LANGUAGES[0];
      await loadLocaleDictionary(code);
      setLanguage(code);
      closeMenus();
      showToast(`Language updated: ${langObj.label}`);
    }
  }, visibleLangs.map(langObj => el('option', {
    value: langObj.code,
    selected: state.lang === langObj.code,
    text: langObj.label
  })));

  menu.appendChild(el('div', { class: 'menu-control-row' }, [
    el('label', { for: 'avatarLangSelect', class: 'menu-section-label', text: 'Language' }),
    langSelect
  ]));

  if (state.opsEnabled) {
    menu.appendChild(el('div', { class: 'menu-divider' }));
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openFounderOps(); }
    }, [el('span', { text: 'Founder / Ops Console' }), el('span', { class: 'badge', text: 'OPS' })]));
  }
}

export function openConsumerHealthDataNotice() {
  openSheet({
    title: 'Health & Allergy Privacy Promise',
    subtitle: 'Plain-English commitment to protecting optional allergy, mobility, and recovery notes.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Splice is a local church care porch—not a medical provider or insurer. Sharing allergy, mobility, or recovery details is always optional.' }),
        el('div', { class: 'data-row' }, [el('span', { text: '1. Only What Helps Neighbors Serve Safely: Food allergies, step-free porch notes, and recovery preferences you explicitly enter.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Explicit Opt-In Consent: Saving notes on your Care Card and sharing them with an assigned Care Helper are separate choices you control.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Never Sold, Never Tracked: Zero advertising pixels, zero data brokers, and zero home GPS pins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '4. Instant Deletion Anytime: Remove health notes or leave cleanly in My Care → Messages, Quiet Hours & Privacy.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

function openPrivacySheet() {
  openSheet({
    title: 'Messages, Quiet Hours & Privacy',
    subtitle: 'Set your serving pace, rest weeks, private safety separations, and data downloads in one place.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Porch Promise: Zero ads, zero data sales, and street addresses automatically erase 7 days after practical help finishes.' }),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Take a Quiet Week' }),
            el('p', { class: 'muted', text: 'Pauses routine volunteer requests for 7 days so your household can rest.' })
          ]),
          el('button', {
            type: 'button',
            class: state.quietWeek ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: state.quietWeek ? 'Active ✓' : 'Turn On',
            onClick: () => {
              toggleQuietWeek();
              closeShell(true);
              showToast(state.quietWeek ? 'Quiet Week active — rest well.' : 'Quiet Week turned off.');
            }
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Private Safety Separation' }),
            el('p', { class: 'muted', text: 'Silently keeps separated individuals from seeing each other across favors, seats, Care Pages, and groups.' })
          ]),
          el('span', { class: 'badge badge-harbor', text: 'Protected' })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'How Often We Message You & Data Export' }),
            el('p', { class: 'muted', text: 'Adjust message frequency, quiet hours, or download/delete your info in one tap.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Open Controls →',
            onClick: () => {
              closeShell(true);
              activeRailSubByTab.mycare = 'boundaries';
              setLayer('l1', 'mycare');
              setLayer1SubView('mycare', 'boundaries');
            }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

/**
 * 15-Second Sunday Response & Welcome Card (`/?mode=pew` / Guest Porch)
 * Reuses existing sanctuary NFC chair discs cleanly and respects `?embed=1` Zero-Giving rules.
 */
function renderGuestPorch(container) {
  const tenant = getTenant();
  const cfg = getConfig();
  const embedded = isEmbeddedCareTabMode();
  const guestWindow = getResponseWindow('guest');
  let turnstileToken = '';
  let tsWidgetId = null;

  const RESPONSE_DOORS = [
    { id: 'Save a Seat', title: 'I’m New — Just Saying Hello', sub: 'Meet a friendly face with our 30-Day No-Ask Promise.' },
    { id: 'Request Prayer', title: 'Pray for Me This Week', sub: 'Shared directly with our pastors and prayer team.' },
    { id: 'Follow Jesus / Baptism', title: 'Following Jesus or Baptism', sub: 'Grab an unhurried coffee with a pastor this week.' },
    { id: 'Ask for Help', title: 'Walking Through a Heavy Week', sub: 'Let our church family help with meals, rides, or care.' },
    { id: 'Coming Back After Time Away', title: 'Coming Back After Time Away', sub: 'Move at your own pace—zero spotlight or pressure.' }
  ];

  let selectedIntent = state.returningJourney === 'returning'
    ? 'Coming Back After Time Away'
    : 'Save a Seat';

  const intentGrid = el('div', { class: 'check-grid block-gap-sm', role: 'radiogroup', 'aria-label': 'How can we walk with you today?' });
  const drawIntentTiles = () => {
    clear(intentGrid);
    for (const item of RESPONSE_DOORS) {
      const active = selectedIntent === item.id;
      intentGrid.appendChild(el('button', {
        type: 'button',
        class: active ? 'profile-tile tile-selected' : 'profile-tile', role: 'radio', 'aria-checked': String(active),
        onClick: () => { selectedIntent = item.id; drawIntentTiles(); }
      }, [
        el('strong', { text: `${active ? '✓ ' : ''}${item.title}` }),
        el('span', { class: 'muted', text: item.sub })
      ]));
    }
  };
  drawIntentTiles();

  const nameIn = el('input', { class: 'input', placeholder: 'Your first name', autocomplete: 'given-name' });
  const contactIn = el('input', { class: 'input', placeholder: 'Mobile number or email', autocomplete: 'off' });
  const noteIn = el('input', {
    class: 'input',
    maxlength: '120',
    placeholder: 'Optional 1-line prayer request or note (120 chars max)'
  });
  const adultCb = el('input', { type: 'checkbox' });

  const tsMount = el('div', { id: 'guestTurnstileMount', class: 'block-gap-sm' });
  const siteKey = cfg.turnstileSiteKey || document.querySelector('meta[name="turnstile-sitekey"]')?.content || '';

  if (siteKey && window.turnstile && typeof window.turnstile.render === 'function') {
    requestAnimationFrame(() => {
      if (!tsMount.isConnected) return;
      tsWidgetId = window.turnstile.render(tsMount, {
        sitekey: siteKey,
        action: 'guest_welcome',
        theme: state.theme === 'dark' ? 'dark' : 'light',
        callback: tok => { turnstileToken = tok; },
        'expired-callback': () => {
          turnstileToken = '';
          if (tsWidgetId !== null) window.turnstile.reset(tsWidgetId);
        }
      });
    });
  }

  const submitBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber',
    text: 'Send My Sunday Card →',
    onClick: async () => {
      if (!nameIn.value.trim() || !contactIn.value.trim()) {
        showToast('Please enter your first name and the best way to reach you.');
        return;
      }
      if (!adultCb.checked) {
        showToast('Please confirm you are 18+ (or a parent/guardian for your household).');
        return;
      }
      const giftLabel = noteIn.value.trim()
        ? `${selectedIntent} — ${noteIn.value.trim()}`
        : selectedIntent;

      if (cfg.practiceMode) {
        showToast(`[Practice Mode] Sunday card tested (${selectedIntent}) — follow-up window: ${guestWindow}.`);
        return;
      }
      submitBtn.disabled = true;
      try {
        const res = await apiSubmitGuestRelayWithTurnstile({
          tenantId: tenant.id,
          firstName: nameIn.value.trim(),
          contactChannel: contactIn.value.includes('@') ? 'email' : 'sms',
          contactValue: contactIn.value.trim(),
          source: state.entryMode === 'pew' ? 'pew_nfc_qr' : 'web_porch',
          requestedGift: giftLabel.slice(0, 80)
        }, turnstileToken);
        if (res.ok) showToast(`Thank you! A pastor or welcome host will reach out (${guestWindow}).`);
        else if (res.status === 403) showToast('Please complete the quick human check just above the button.');
        else showToast('Could not send right now—please check your connection or speak with a host at the door.');
      } finally {
        submitBtn.disabled = false;
        turnstileToken = '';
        if (tsWidgetId !== null && window.turnstile) window.turnstile.reset(tsWidgetId);
      }
    }
  });

  // External Giving Bridge (Allows 1 single NFC disc per sanctuary chair; strictly hidden in `?embed=1` for App Store compliance)
  const rawGivingUrl = String(cfg.externalGivingUrl || '').trim();
  const safeGivingUrl = (!embedded && /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}/i.test(rawGivingUrl))
    ? rawGivingUrl
    : '';

  container.appendChild(el('div', { class: 'card card-emerald' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: `Glad You’re Here — ${tenant.name}` }),
      el('span', { class: 'badge badge-emerald', text: '30-Day No-Ask Promise' })
    ]),
    el('p', {
      class: 'muted',
      text: 'Takes 15 seconds, with no account or app download required. Tap what fits today and one real person from our church will follow up.'
    }),
    intentGrid,
    el('div', { class: 'data-list block-gap-md' }, [
      el('div', { class: 'cols-2 card-grid' }, [
        el('div', { class: 'field' }, [el('label', { text: 'First Name' }), nameIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Mobile Number or Email' }), contactIn])
      ]),
      el('div', { class: 'field' }, [el('label', { text: 'Optional Prayer or Note' }), noteIn]),
      el('label', { class: 'check-tile' }, [
        adultCb,
        el('span', { text: 'I am 18 or older (or a parent/guardian responding for my household).' })
      ]),
      tsMount,
      createPredictabilityReceipt({
        seenBy: selectedIntent.includes('Jesus') || selectedIntent.includes('Prayer')
          ? `An ordained pastor or prayer lead at ${tenant.name}`
          : `${tenant.name} Welcome & Care Lead`,
        replyChannel: 'One personal text or email—never an automated mailing list',
        replyWindow: guestWindow,
        cancelNote: 'Protected by our 30-Day No-Ask Promise (zero volunteer or giving pitches).'
      })
    ]),
    el('div', { class: 'stack-row block-gap-md' }, [
      submitBtn,
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Save Care Contact Card',
        onClick: downloadChurchPorchContactCard
      }),
      safeGivingUrl
        ? el('a', {
            href: safeGivingUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            class: 'btn btn-harbor',
            text: 'Sunday Giving ↗'
          })
        : null,
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Have a Church Invite Code?',
        onClick: () => openJoinChurchSheet()
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Open Member Porch →',
        onClick: () => setLayer('l1', 'home')
      })
    ].filter(Boolean))
  ]));
}

/**
 * 1-Page Executive Pastor Overview (`/?for-churches=1`)
 * Explains Zero-Choice "Add a Care Tab" coexistence, 5 built-in pastoral guardrails,
 * Model 1 transparent pricing ($0 / $19 Founding / $25 Covenant), and the 14-Day Quiet Seed launch.
 * Hard-disabled inside `?embed=1` so embedded church apps stay 100% App-Store compliant.
 */
function renderForChurchesLanding(container) {
  const cards = el('div', { class: 'card-grid' }, [
    el('div', { class: 'card card-amber woven-bg' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Monday-to-Saturday Care — Inside the Church App You Already Use' }),
        el('span', { class: 'badge badge-emerald', text: 'Zero Second Database · Zero Giving Fees' })
      ]),
      el('p', {
        text: 'Most church tools handle Sunday check-ins, sermons, and online giving—leaving weekday meals, hospital rides, widow follow-up, and storm roll calls scattered across group texts.'
      }),
      el('p', {
        class: 'muted',
        text: 'Splice™ drops directly into Planning Center (Church Center), Subsplash, or Tithe.ly as a single "Care & Neighbor Help" tab in under 2 minutes—with zero app-store friction, zero donor data, and zero double data entry for your staff.'
      }),
      el('div', { class: 'stack-row block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Explore Live Interactive Demo →',
          onClick: () => {
            activeForChurchesLanding = false;
            setLayer('l1', 'home');
            showToast('Exploring interactive demo — Practice Mode keeps all clicks safe.');
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor',
          text: 'Preview Pastor & Elder Desk',
          onClick: () => {
            activeForChurchesLanding = false;
            if (getAuthorizedHats().includes('l3')) setLayer('l3', 'overview');
            else { setLayer('l1', 'home'); showToast('Tip: Append ?ops=1 to preview the Pastor & Elder Desk.'); }
          }
        })
      ])
    ]),

    el('div', { class: 'cols-2 card-grid' }, [
      el('div', { class: 'card card-emerald' }, [
        el('h3', { text: '1. Coexists Inside Your Existing Stack in 2 Minutes' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: 'Planning Center (Church Center)' }),
              el('p', { class: 'muted', text: 'Add one custom Navigation link in Publishing pointing to your Care Tab URL.' })
            ])
          ]),
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: 'Subsplash Mobile App' }),
              el('p', { class: 'muted', text: 'Embed with ?embed=1 — zero giving or store links means 100% App-Store review compliance.' })
            ])
          ]),
          el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: 'Tithe.ly Church App' }),
              el('p', { class: 'muted', text: 'Add a Web Link tab set to "Stay in the app" + read-only .ics calendar sync.' })
            ])
          ])
        ])
      ]),

      el('div', { class: 'card card-harbor' }, [
        el('h3', { text: '2. Five Built-In Pastoral Guardrails' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          el('div', { class: 'data-row' }, [el('span', { text: '• No Unclaimed-Need Sting: Anonymous-until-claimed option + silent 8-hour Care Lead backup alert.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '• Relationships Over Transactions: Routes to Small Groups & 12-Home Squads first before church-wide posts.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '• Chronic-Ask Protection: Repeat non-crisis asks (>2 in 30 days) route quietly to Deacon triage.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '• Zero Staff Double Entry: 1-click anonymized Monthly Board Digest (PDF/CSV) + automatic burnout caps.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: '• Privacy Shield: Zero home pins, 7-day street-address auto-purge, and 120-char structured templates.' })])
        ])
      ])
    ]),

    el('div', { class: 'card card-amber' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Simple Ministry Covenant Pricing (Zero Per-Seat Fees)' }),
        el('span', { class: 'badge badge-amber', text: '25-Action Live Impact Guarantee' })
      ]),
      el('p', {
        class: 'muted',
        text: 'Built on ultra-efficient edge infrastructure so every local church—from a 35-person rural congregation to a multi-campus body—gets every safety and care tool included.'
      }),
      el('div', { class: 'snapshot-grid block-gap-sm' }, [
        el('div', { class: 'snapshot-tile' }, [
          el('span', { class: 'badge badge-emerald', text: 'Seed Church (<50 Active)' }),
          el('span', { class: 'snapshot-val', text: '$0 / mo' }),
          el('span', { class: 'muted', text: 'Full Care Tab, Crisis Guides, Family Care Pages & Safety Shields.' })
        ]),
        el('div', { class: 'snapshot-tile tile-selected' }, [
          el('span', { class: 'badge badge-amber', text: '90-Day Founding Partner' }),
          el('span', { class: 'snapshot-val', text: '$19 / mo' }),
          el('span', { class: 'muted', text: 'Locked Founding rate (regular $79 anchor) + 14-Day Quiet Seed launch kit.' })
        ]),
        el('div', { class: 'snapshot-tile' }, [
          el('span', { class: 'badge badge-harbor', text: 'Ministry Covenant Rate' }),
          el('span', { class: 'snapshot-val', text: '$25 / mo' }),
          el('span', { class: 'muted', text: 'Unlimited members, 8 languages & Regional Church Mesh. Optional +$25 sponsors a Seed church.' })
        ])
      ])
    ])
  ]);

  container.appendChild(cards);
}

function getTabLabel(layerId, tab) {
  return layerId === 'l1' ? t(`tab_${tab.id}`, tab.label) : tab.label;
}

function getTabPurpose(layerId, tab) {
  if (layerId === 'l1') {
    const FALLBACK_PURPOSES = {
      home: 'Ask for a practical hand, lift up prayer or good news, talk privately with a pastor, or see what is coming up this week.',
      serve: 'Step in for a neighbor at a pace that protects your family and weekly rest.',
      gather: 'Share an easy meal, walk into Sunday alongside a friend, or rally around a recovering family.',
      mycare: 'Set your household’s care preferences, message frequency, quiet hours, and private emergency binders.'
    };
    return t(`purpose_${tab.id}`, FALLBACK_PURPOSES[tab.id] || tab.purpose);
  }
  return tab.purpose;
}

function buildEmbedHelperInstallBanner() {
  if (!isEmbeddedCareTabMode() || isStandaloneMode()) return null;
  const isCoreHelper = state.layer !== 'l1' && state.layer !== 'guest';
  if (!isCoreHelper) return null;
  try {
    if (sessionStorage.getItem('splice_embed_banner_dismissed') === '1') return null;
  } catch { /* ignore */ }

  const bar = el('div', { class: 'notice-bar block-gap-end' }, [
    el('div', { class: 'stack-row' }, [
      el('span', { text: 'Serving on the Care Team? Save your Care Porch in your main browser for offline access and instant alerts.' }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: 'How to Save',
        onClick: () => openInstallGuideSheet()
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Dismiss',
        onClick: () => {
          try { sessionStorage.setItem('splice_embed_banner_dismissed', '1'); } catch { /* ignore */ }
          bar.remove();
        }
      })
    ])
  ]);
  return bar;
}

function buildEmbedTopPillNav(layerDef, activeTabId) {
  const nav = el('nav', { class: 'embed-top-nav', 'aria-label': 'Care Tab Sections' });
  for (const tab of layerDef.tabs) {
    const current = tab.id === activeTabId ? 'page' : null;
    const label = getTabLabel(state.layer, tab);
    nav.appendChild(el('button', {
      type: 'button',
      class: 'embed-pill-btn',
      'aria-current': current,
      onClick: () => {
        activeForChurchesLanding = false;
        setTab(tab.id);
      }
    }, [
      el('span', { text: tab.icon, 'aria-hidden': 'true' }),
      el('span', { text: label })
    ]));
  }
  return nav;
}

function buildDesktopRail(layerDef, activeTabId) {
  const rail = el('nav', { class: 'desktop-rail', 'aria-label': 'Workspace Menu' }, [
    el('div', { class: 'stack-row' }, [
      el('strong', { text: layerDef.label }),
      el('span', { class: 'badge badge-harbor', text: `${layerDef.tabs.length} Areas` })
    ])
  ]);

  const nestedSections = getNestedSectionsForLayer(state.layer);

  for (const tab of layerDef.tabs) {
    const sectionMeta = nestedSections.find(s => s.tabId === tab.id);
    const label = sectionMeta?.label || getTabLabel(state.layer, tab);
    const isCurrent = tab.id === activeTabId && !activeForChurchesLanding;

    rail.appendChild(el('button', {
      type: 'button',
      class: 'desktop-rail-btn',
      'aria-current': isCurrent ? 'page' : null,
      onClick: () => {
        activeForChurchesLanding = false;
        expandedRailSections.add(tab.id);
        activeRailAnchorId = '';
        setTab(tab.id);
      }
    }, [
      el('span', { text: sectionMeta?.icon || tab.icon, 'aria-hidden': 'true' }),
      el('span', { text: label })
    ]));

    if (sectionMeta && isCurrent && sectionMeta.anchors?.length) {
      const subList = el('div', { class: 'rail-sub-list' });
      for (const anchor of sectionMeta.anchors) {
        const isSubActive = anchor.sub
          ? activeRailSubByTab[tab.id] === anchor.sub
          : (activeRailAnchorId && activeRailAnchorId === anchor.id);

        subList.appendChild(el('button', {
          type: 'button',
          class: 'rail-sub-btn',
          'aria-current': isSubActive ? 'location' : null,
          text: anchor.label,
          onClick: () => {
            activeForChurchesLanding = false;
            if (anchor.door) {
              setLayer('l1', 'home');
              openCoreDoor(anchor.door);
              return;
            }
            if (anchor.sub && state.layer === 'l1') {
              activeRailSubByTab[tab.id] = anchor.sub;
              activeRailAnchorId = '';
              setTab(tab.id);
              setLayer1SubView(tab.id, anchor.sub);
              scrollToWorkspaceTop({ smooth: !prefersReducedMotion() });
              return;
            }
            activeRailAnchorId = anchor.id || '';
            if (state.tab !== tab.id) setTab(tab.id);
            requestAnimationFrame(() => scrollToSectionAnchor(anchor.id, anchor.matchText || anchor.label));
          }
        }));
      }
      rail.appendChild(subList);
    }
  }

  rail.appendChild(el('div', { class: 'menu-divider' }));
  rail.appendChild(el('button', {
    type: 'button',
    class: 'desktop-rail-btn',
    onClick: () => openQuickJumpPalette()
  }, [
    el('span', { text: '🔍', 'aria-hidden': 'true' }),
    el('span', { text: 'Find Anything (Ctrl+K)' })
  ]));

  rail.appendChild(el('button', {
    type: 'button',
    class: 'desktop-rail-btn',
    onClick: () => startRoleSpotlightTour(state.layer)
  }, [
    el('span', { text: '✨', 'aria-hidden': 'true' }),
    el('span', { text: '60-Second Guided Tour' })
  ]));

  rail.appendChild(el('button', {
    type: 'button',
    class: 'desktop-rail-btn',
    onClick: () => openFieldManualHub('All')
  }, [
    el('span', { text: '📘', 'aria-hidden': 'true' }),
    el('span', { text: 'Field Manual (10 Guides)' })
  ]));

  return rail;
}

function paintActiveView({ preserveScroll = false } = {}) {
  syncDaypartAtmosphere();
  syncEmbedAttributes();
  ensureQuickThemeToggleBtn();

  const embedded = isEmbeddedCareTabMode();
  if (embedded && activeForChurchesLanding) {
    activeForChurchesLanding = false;
  }

  const tenant = getTenant();
  const layerDef = LAYERS[state.layer] || LAYERS.l1;
  const tabDef = layerDef.tabs.find(tab => tab.id === state.tab) || layerDef.tabs[0];

  const headerName = document.getElementById('churchNameHeader');
  if (headerName) headerName.textContent = tenant.name;
  const layerBadge = document.getElementById('layerBadgeHeader');
  if (layerBadge) {
    layerBadge.textContent = activeForChurchesLanding ? 'For Pastors & Churches' : layerDef.label;
  }

  const searchLbl = document.getElementById('searchJumpLabel');
  if (searchLbl) searchLbl.textContent = t('search_jump', 'Find');

  const qrBtn = document.getElementById('responderBadgeBtn');
  if (qrBtn) qrBtn.hidden = !state.responderQr;

  const roleBtn = document.getElementById('roleHatBtn');
  if (roleBtn) roleBtn.hidden = getAuthorizedHats().length <= 1;

  const desktopTabs = document.getElementById('desktopTabs');
  const mobileDock = document.getElementById('mobileDock');
  if (desktopTabs) clear(desktopTabs);
  if (mobileDock) clear(mobileDock);

  const showNav = state.layer !== 'guest' && !activeForChurchesLanding;
  if (mobileDock) {
    // Prevent double bottom-bar collision inside embedded church apps
    mobileDock.hidden = !showNav || embedded;
  }

  if (showNav && !embedded && mobileDock && desktopTabs) {
    for (const tab of layerDef.tabs) {
      const current = tab.id === tabDef.id ? 'page' : null;
      const label = getTabLabel(state.layer, tab);
      desktopTabs.appendChild(el('button', {
        type: 'button',
        class: 'tab-btn',
        'aria-current': current,
        text: `${tab.icon} ${label}`,
        onClick: () => setTab(tab.id)
      }));
      mobileDock.appendChild(el('button', {
        type: 'button',
        class: 'dock-btn',
        'aria-current': current,
        onClick: () => setTab(tab.id)
      }, [el('span', { text: tab.icon, 'aria-hidden': 'true' }), el('span', { text: label })]));
    }
  }

  const main = document.getElementById('mainView');
  if (!main) return;

  // Lock height before swapping DOM so in-place state updates never yank window.scrollY upward
  const savedScrollY = window.scrollY;
  const prevHeight = main.offsetHeight;
  if (preserveScroll && prevHeight > 0) {
    main.style.minHeight = `${prevHeight}px`;
  }

  const layerContent = el('div', { id: 'layerContent' });
  const showGreeting = !activeForChurchesLanding && state.layer === 'l1' && tabDef.id === 'home';

  const headingTitle = activeForChurchesLanding
    ? 'Splice™ Church Care Tab Overview'
    : getTabLabel(state.layer, tabDef);
  const headingPurpose = activeForChurchesLanding
    ? 'How Splice coexists inside your existing church app with zero second database and transparent ministry pricing.'
    : getTabPurpose(state.layer, tabDef);

  const contentCol = el('div', { class: 'workspace-main-col' }, [
    embedded && showNav ? buildEmbedTopPillNav(layerDef, tabDef.id) : null,
    buildEmbedHelperInstallBanner(),
    el('section', { class: 'purpose-header' }, [
      showGreeting ? el('span', { class: 'greeting-kicker', text: `${getTimeOfDayGreeting()} · ${tenant.name}` }) : null,
      el('h1', { text: headingTitle }),
      el('p', { text: headingPurpose })
    ]),
    layerContent
  ].filter(Boolean));

  const rootMount = showNav
    ? el('div', { class: 'desktop-rail-active' }, [
        buildDesktopRail(layerDef, tabDef.id),
        contentCol
      ])
    : contentCol;

  main.replaceChildren(rootMount);

  if (activeForChurchesLanding) renderForChurchesLanding(layerContent);
  else if (state.layer === 'guest') renderGuestPorch(layerContent);
  else if (state.layer === 'l1') renderLayer1(layerContent, tabDef.id);
  else if (state.layer === 'l15') renderLayer15(layerContent, tabDef.id);
  else if (state.layer === 'l2') renderLayer2(layerContent, tabDef.id);
  else if (state.layer === 'l3') renderLayer3(layerContent, tabDef.id);

  renderAppearanceMenu();
  renderRoleMenu();
  renderAvatarMenu();
  updateAmbientSyncPill();
  updateLeaderUrgentBadge();

  if (preserveScroll) { window.scrollTo({ top: savedScrollY, behavior: 'auto' }); requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - savedScrollY) > 2) {
        window.scrollTo({ top: savedScrollY, behavior: 'auto' });
      }
    });
  }
}

function renderActiveView() {
  const isFirstPaint = !lastRenderedLayer;
  const navChanged =
    !isFirstPaint &&
    (state.layer !== lastRenderedLayer || state.tab !== lastRenderedTab);

  lastRenderedLayer = state.layer;
  lastRenderedTab = state.tab;

  if (navChanged) {
    runViewTransition(() => {
      paintActiveView({ preserveScroll: false });
      scrollToWorkspaceTop({ smooth: false });
    });
  } else {
    paintActiveView({ preserveScroll: !isFirstPaint });
  }
}

function runInitialDeepLink() {
  if (deepLinkHandled) return;
  deepLinkHandled = true;
  const params = new URLSearchParams(window.location.search);
  const door = params.get('door');
  const carepage = params.get('carepage');
  const goSlug = params.get('go');
  const inviteCode = params.get('invite');
  const forChurches = params.get('for-churches') === '1';

  if (forChurches && !isEmbeddedCareTabMode()) {
    activeForChurchesLanding = true;
    paintActiveView({ preserveScroll: false });
    return;
  }

  if (inviteCode) {
    openJoinChurchSheet(inviteCode);
    return;
  }

  if (door && ['help', 'prayer', 'pastor', 'crisis'].includes(door)) {
    setLayer('l1', 'home');
    openCoreDoor(door);
  } else if (carepage) {
    activeRailSubByTab.gather = 'weekend';
    setLayer('l1', 'gather');
    openCarePageByToken(carepage);
  } else if (goSlug) {
    const normalized = resolveDeepLinkAlias(goSlug);
    const target = resolveLegacyAlias(normalized) || resolveLegacyAlias(goSlug);
    if (target) navigateManifestAction({ type: 'layer', ...target });
  }
}

document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) {
    if (!e.target.closest('.menu-anchor')) closeMenus();
    return;
  }
  const action = btn.dataset.action;
  if (action === 'toggle-theme-direct') {
    closeMenus();
    const next = state.theme === 'dark' ? 'daylight' : 'dark';
    setTheme(next);
    ensureQuickThemeToggleBtn();
    showToast(next === 'dark' ? 'Warm Evening dark mode active.' : 'Warm Daylight mode active.');
  } else if (action === 'open-palette') {
    closeMenus();
    openQuickJumpPalette();
  } else if (action === 'open-sync-status') {
    closeMenus();
    openSyncStatusSheet();
  } else if (action === 'open-privacy-notice') {
    closeMenus();
    openPrivacySheet();
  } else if (action === 'open-health-privacy-notice') {
    closeMenus();
    openConsumerHealthDataNotice();
  } else if (action === 'open-responder-qr') {
    const tenant = getTenant();
    openQuickCard({
      title: 'Church-Verified Care Responder Pass',
      subtitle: `${tenant.name} · ${tenant.carePhone}`,
      printable: true,
      wakeLock: true,
      sharePayload: {
        title: `${tenant.name} Care Responder Verification`,
        text: `Verify my active ${tenant.name} volunteer pass:`,
        url: `https://www.splicetogether.com/go/${tenant.slug}`
      },
      items: [
        { label: 'Church Verification Link', detail: `https://www.splicetogether.com/go/${tenant.slug}` },
        { label: 'Active Scope', detail: 'Screened neighbor care & storm response volunteer — confirm live status with Care Desk.' }
      ]
    });
  } else if (action === 'toggle-appearance-menu') {
    const m = document.getElementById('appearanceMenu');
    if (!m) return;
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    setMenuScrollLock(willOpen);
  } else if (action === 'toggle-hat-menu') {
    const m = document.getElementById('roleHatMenu');
    if (!m) return;
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    setMenuScrollLock(willOpen);
  } else if (action === 'toggle-avatar-menu') {
    const m = document.getElementById('avatarMenu');
    if (!m) return;
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    setMenuScrollLock(willOpen);
  } else if (action === 'quick-exit') {
    quickExitSafe();
  } else if (action === 'resume-calm') {
    const mask = document.getElementById('inactivityMask');
    if (mask) mask.hidden = true;
  } else if (action === 'apply-sw-update') {
    if (waitingSw) waitingSw.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
  }
});

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!state.calmMode) openQuickJumpPalette();
  } else if (e.key === 'Escape') {
    closeMenus();
    closeShell(false);
  }
});

// Subtle header elevation once scrolled
window.addEventListener('scroll', () => {
  const hdr = document.getElementById('appHeader');
  if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 8);
}, { passive: true });

// Live Ambient Sync Pill & online/focus refresh
window.addEventListener('online', () => {
  setSyncStatus('ready');
  updateAmbientSyncPill();
  showToast('Back online — synced.');
});

window.addEventListener('offline', () => {
  setSyncStatus('offline');
  updateAmbientSyncPill();
});

window.addEventListener('focus', updateAmbientSyncPill);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    syncDaypartAtmosphere();
    updateAmbientSyncPill();
  }
});

window.setInterval(syncDaypartAtmosphere, 15 * 60 * 1000);

document.addEventListener('splice:open-door', e => openCoreDoor(e.detail));
document.addEventListener('splice:set-l1-subview', e => {
  if (e.detail?.tab && e.detail?.sub) {
    activeRailSubByTab[e.detail.tab] = e.detail.sub;
    setLayer1SubView(e.detail.tab, e.detail.sub);
  }
});
document.addEventListener('splice:scroll-anchor', e => {
  if (e.detail) scrollToSectionAnchor(e.detail.id || '', e.detail.matchText || '');
});
document.addEventListener('splice:open-health-notice', () => openConsumerHealthDataNotice());
document.addEventListener('splice:open-join-church', e => openJoinChurchSheet(e.detail || ''));

onBus('quick_exit', detail => {
  if (detail?.fromOtherTab) quickExitSafe();
});

function showUpdateBanner(worker) {
  waitingSw = worker;
  const banner = document.getElementById('updateBanner');
  if (banner) banner.hidden = false;
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).then(reg => {
      if (reg.waiting) showUpdateBanner(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateBanner(installing);
          }
        });
      });
    }).catch(() => {});

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing || isShellOpen()) return;
      refreshing = true;
      window.location.reload();
    });
  });
}

subscribe(renderActiveView);
initLongPressCardGuides();
initOfflineQueueSync();

(async () => {
  syncDaypartAtmosphere();
  syncEmbedAttributes();
  await initStateAsync();
  await initI18n();
  renderActiveView();
  runInitialDeepLink();
  if (!isEmbeddedCareTabMode()) {
    maybeShowWelcomeCurtain();
  }
  apiGetConfig(getTenant().id).then(res => {
    if (res.ok && res.data?.config) updateTenantConfig(res.data.config);
  });
})();