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
  isShellOpen, closeShell, openSheet, openQuickCard, quickExitSafe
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
const expandedRailSections = new Set(['overview', 'mission', 'outreach', 'setup', 'active', 'fieldops', 'carefund', 'queue']);

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  renderAvatarMenu();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  showToast('Splice is installed on your Home Screen.');
  renderAvatarMenu();
});

function isStandaloneMode() {
  return window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function getTimeOfDayGreeting() {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Quiet evening';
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
    txt.textContent = `${queued} Pending Sync`;
  } else {
    pill.dataset.syncState = 'ready';
    txt.textContent = 'Offline Ready';
  }
}

function openSyncStatusSheet() {
  const online = navigator.onLine !== false;
  const iosWarn = isIosNonStandalone();
  const rows = [
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: online ? 'Connected & Offline Ready' : 'Working Offline — Saved on Your Phone' }),
        el('p', {
          class: 'muted',
          text: online
            ? 'Core guides, your Care & Serve Card, and emergency binders work even if cell signal drops.'
            : 'Anything you save stays safely on your phone. Reopen Splice once signal returns to finish sending.'
        })
      ]),
      el('span', { class: online ? 'badge badge-emerald' : 'badge badge-amber', text: online ? 'Online' : 'Offline' })
    ])
  ];

  if (iosWarn) {
    rows.push(
      el('div', { class: 'notice-bar notice-amber' }, [
        el('strong', { text: 'iPhone / iPad Safari Notice: ' }),
        el('span', {
          text: 'Saved in Safari only — Apple clears browser data after 7 quiet days. Tap Share → Add to Home Screen to keep your Care Card and Fridge Binder permanently.'
        })
      ])
    );
  }

  openSheet({
    title: 'Connection & Offline Status',
    subtitle: 'Local-first storage keeps your church care tools available without signal.',
    bodyNodes: [el('div', { class: 'data-list' }, rows)],
    footerNodes: [
      !isStandaloneMode()
        ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Install App Guide', onClick: () => { closeShell(true); openInstallGuideSheet(); } })
        : null,
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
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

function scrollToSectionAnchor(anchorId, attemptsLeft = 8) {
  if (!anchorId) return;
  const target = document.getElementById(anchorId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (attemptsLeft > 0) {
    window.setTimeout(() => scrollToSectionAnchor(anchorId, attemptsLeft - 1), 100);
  }
}

function navigateManifestAction(action) {
  if (!action) return;
  if (action.type === 'door') {
    setLayer('l1', 'home');
    openCoreDoor(action.door);
    return;
  }
  if (action.type === 'layer') {
    setLayer(action.layer, action.tab);
    if (action.layer === 'l1' && action.sub) {
      setLayer1SubView(action.tab, action.sub);
    }
    if (action.anchor) {
      requestAnimationFrame(() => scrollToSectionAnchor(action.anchor));
    }
  }
}

export function openQuickJumpPalette() {
  const entries = [
    { group: 'The 4 Core Doors', label: '🤝 Ask for Practical Help', keywords: 'help meals rides snow groceries', run: () => openCoreDoor('help') },
    { group: 'The 4 Core Doors', label: '🕊 Request Prayer', keywords: 'prayer watch wall intercessory', run: () => openCoreDoor('prayer') },
    { group: 'The 4 Core Doors', label: '🛡 Private Pastor Talk', keywords: 'pastor grief marriage safe harbor', run: () => openCoreDoor('pastor') },
    { group: 'The 4 Core Doors', label: '✚ Crisis & Care (34 Guides)', keywords: 'crisis 911 988 emergency storm icu', run: () => openCoreDoor('crisis') },
    ...getSearchableManifestEntries().map(item => ({
      group: item.path,
      label: item.label,
      keywords: `${item.path} ${item.keywords || ''}`,
      run: () => navigateManifestAction(item.action)
    })),
    { group: 'Equip & Guides', label: '📘 Care Team Field Manual (10 How-To Guides)', keywords: 'manual how to hospital funeral discharge school', run: () => openFieldManualHub('All') },
    { group: 'Equip & Guides', label: '✨ Start Step-by-Step Walkthrough', keywords: 'tour walkthrough guide help spotlight', run: () => startRoleSpotlightTour(state.layer) },
    { group: 'Equip & Guides', label: '🔒 My Privacy & Boundaries', keywords: 'privacy quiet week safety separation delete export', run: () => openPrivacySheet() }
  ];

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Find Shared Tables, Small Groups, My Care, Shelf, Community Map, or any guide…',
    'aria-label': 'Find anything in Splice'
  });
  const resultsHost = el('div', { class: 'data-list block-gap-sm' });
  let firstVisible = null;

  const drawResults = () => {
    clear(resultsHost);
    const q = searchIn.value.trim().toLowerCase();
    const matches = q
      ? entries.filter(e => `${e.label} ${e.group} ${e.keywords}`.toLowerCase().includes(q))
      : entries.slice(0, 14);
    firstVisible = matches[0] || null;

    if (!matches.length) {
      resultsHost.appendChild(el('p', { class: 'muted', text: 'No matching destination — try "Shared Table", "My Care", "Shelf", "Coverage", or "Community Map".' }));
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
          el('span', { class: 'palette-row-sub', text: item.group })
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
    subtitle: 'Jump straight to any door, group, care tool, or 2-minute guide',
    bodyNodes: [
      el('div', { class: 'data-list' }, [searchIn, resultsHost])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Full Search Palette', onClick: () => { closeShell(true); openCommandPalette(); } }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });

  requestAnimationFrame(() => searchIn.focus());
}

function openInstallGuideSheet() {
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
    title: t('install_app_btn', 'Install Splice App'),
    subtitle: 'Opens full-screen like a native app with zero browser bars and reliable offline storage.',
    bodyNodes: [
      el('div', { class: 'data-list' }, isIos
        ? [
            el('div', { class: 'data-row' }, [el('span', { text: '1. Tap the Share button (square with upward arrow) at the bottom of Safari.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '2. Scroll down and tap "Add to Home Screen", keeping "Open as Web App" turned on.' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '3. Tap Add — the Splice Arch icon will open like a full app and protect your on-device Fridge Binder.' })])
          ]
        : [
            el('div', { class: 'data-row' }, [el('span', { text: '1. Open this page in Chrome or Samsung Internet on Android (or Edge/Chrome on desktop).' })]),
            el('div', { class: 'data-row' }, [el('span', { text: '2. Tap the browser menu (⋮) and choose "Install app" or "Add to Home screen".' })])
          ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Got It', onClick: () => closeShell(true) })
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

  menu.appendChild(el('div', { class: 'menu-section-label', text: 'Theme' }));
  menu.appendChild(el('div', { class: 'menu-control-row' }, [
    el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Color theme' }, [
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'daylight'),
        text: 'Warm',
        onClick: () => { setTheme('daylight'); showToast('Warm Front Porch theme active'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'dark'),
        text: 'Dusk',
        onClick: () => { setTheme('dark'); showToast('Warm Dusk dark mode active'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.theme === 'contrast'),
        text: 'Contrast',
        onClick: () => { setTheme('contrast'); showToast('High Contrast mode active'); }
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
        text: '100%',
        onClick: () => { if (state.easyView) toggleEasyView(); setFontScale(100); showToast('Standard text size'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.fontScale === 120),
        text: '120%',
        onClick: () => { setFontScale(120); showToast('Larger text (120%) active'); }
      }),
      el('button', {
        type: 'button',
        class: 'seg-btn',
        'aria-pressed': String(state.fontScale === 140),
        text: '140%',
        onClick: () => { setFontScale(140); showToast('Extra-large text (140%) active'); }
      })
    ])
  ]));

  menu.appendChild(el('div', { class: 'menu-divider' }));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleEasyView(); showToast(state.easyView ? 'Easy View enabled (54px targets)' : 'Standard View restored'); }
  }, [el('span', { text: 'Easy View (54px Tap Targets)' }), el('span', { class: 'badge', text: state.easyView ? 'ON' : 'OFF' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleCalmDisplay(); showToast(state.calmDisplay ? 'Calm Display enabled (softer surfaces)' : 'Standard display restored'); }
  }, [el('span', { text: 'Calm Display (Low Visual Noise)' }), el('span', { class: 'badge', text: state.calmDisplay ? 'ON' : 'OFF' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { toggleLowSignal(); showToast(state.lowSignal ? '1-Bar Signal Mode active (maps paused)' : 'Full visual mode restored'); }
  }, [el('span', { text: '1-Bar Signal Mode (Low Data)' }), el('span', { class: 'badge', text: state.lowSignal ? 'ON' : 'OFF' })]));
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
      onClick: () => { closeMenus(); setLayer(hatId); }
    }, [
      el('span', { text: def.label }),
      state.layer === hatId ? el('span', { class: 'badge badge-emerald', text: 'Active' }) : null
    ]));
  }
}

function renderAvatarMenu() {
  const menu = document.getElementById('avatarMenu');
  if (!menu) return;
  clear(menu);

  if (!isStandaloneMode()) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openInstallGuideSheet(); }
    }, [
      el('span', { text: t('install_app_btn', 'Install Splice App') }),
      el('span', { class: 'badge badge-amber', text: deferredInstallPrompt ? '1-Tap' : 'Guide' })
    ]));
  }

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
  }, [el('span', { text: 'My Privacy & Boundaries' }), el('span', { class: 'dir-arrow', text: '→' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openConsumerHealthDataNotice(); }
  }, [el('span', { text: 'Consumer Health Data Notice' }), el('span', { class: 'dir-arrow', text: '→' })]));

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
  }, [el('span', { text: 'Step-by-Step Walkthrough' }), el('span', { class: 'badge badge-amber', text: 'Guide' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); reopenWelcomeCurtain(); openWelcomeCurtain(); }
  }, [el('span', { text: 'Show Welcome Screen' }), el('span', { class: 'dir-arrow', text: '→' })]));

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
      showToast(`Language set: ${langObj.label}`);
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
    }, [el('span', { text: 'Founder / Ops Mode' }), el('span', { class: 'badge', text: 'OPS' })]));
  }
}

export function openConsumerHealthDataNotice() {
  openSheet({
    title: 'Consumer Health Data Notice',
    subtitle: 'Plain-English commitment to protecting health, allergy, and recovery notes',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Splice is a church care tool, not a healthcare provider or insurer. Health, allergy, mobility, and recovery details are strictly optional.' }),
        el('div', { class: 'data-row' }, [el('span', { text: '1. What We Collect (Only If You Enter It): Food allergies, step-free entry notes, and optional recovery/flare preferences to help neighbors serve you safely.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Separate Consent: Saving a note to your Care Card and sharing it with assigned Care Helpers require separate opt-in choices.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Zero Sale & Zero Location Tracking: Health notes are never sold, used for advertising, or paired with GPS tracking.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '4. Your Control: Withdraw consent or permanently delete your health notes anytime in My Care → Alerts & Boundaries (backups purged within 45 days).' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

function openPrivacySheet() {
  openSheet({
    title: 'My Privacy & Boundaries',
    subtitle: 'Control your pace, privacy shields, Private Mode list, and data rights in one place.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Data Promise: Zero data sales, zero ads, and zero automated profiling. Core hosting & database run on Cloudflare; optional text alerts use your church’s designated carrier only with your explicit opt-in.' }),
        el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: 'Quiet Week (No Explanation Needed)' }), el('p', { class: 'muted', text: 'Pauses all volunteer pings cleanly for 7 days.' })]),
          el('button', {
            type: 'button',
            class: state.quietWeek ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
            text: state.quietWeek ? 'Active ✓' : 'Turn On',
            onClick: () => { toggleQuietWeek(); closeShell(true); showToast(state.quietWeek ? 'Quiet Week active — rest well.' : 'Quiet Week ended.'); }
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: 'Private Mode (Safety Separation)' }), el('p', { class: 'muted', text: 'Enforced silently across all campuses before favors, Open Seats, Care Pages, or groups appear.' })]),
          el('span', { class: 'badge badge-harbor', text: 'Protected' })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: 'Download My Info or Leave Cleanly' }), el('p', { class: 'muted', text: 'Manage full export or deletion in My Care → Alerts & Boundaries (safety locks & 7-yr IRS records remain legally protected).' })]),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Open Boundaries',
            onClick: () => { closeShell(true); setLayer('l1', 'mycare'); setLayer1SubView('mycare', 'boundaries'); }
          })
        ])
      ])
    ]
  });
}

function renderGuestPorch(container) {
  const tenant = getTenant();
  const cfg = getConfig();
  const guestWindow = getResponseWindow('guest');
  let turnstileToken = '';
  let tsWidgetId = null;

  const nameIn = el('input', { class: 'input', placeholder: 'First name', autocomplete: 'off' });
  const contactIn = el('input', { class: 'input', placeholder: 'Mobile number or email', autocomplete: 'off' });
  const adultCb = el('input', { type: 'checkbox' });
  const choiceSel = el('select', { class: 'select', 'aria-label': 'How can we welcome you?' }, [
    el('option', { value: 'Save a Seat', text: 'Save a Seat This Sunday' }),
    el('option', { value: 'Coming Back After Time Away', selected: state.returningJourney === 'returning', text: 'Coming Back After Time Away (Unhurried, No Callouts)' }),
    el('option', { value: 'Free Bible / Welcome Gift', text: 'Free Bible / Welcome Gift' }),
    el('option', { value: 'Prayer-First On-Ramp', text: 'Pair With a Prayer Friend (No Group Yet)' }),
    el('option', { value: 'Request Prayer', text: 'Request Prayer' }),
    el('option', { value: 'Ask for Help', text: 'Ask for Practical Help' })
  ]);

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
  } else {
    tsMount.appendChild(el('p', {
      class: 'muted',
      text: 'Quick human check activates automatically when your church connects its Turnstile key.'
    }));
  }

  const submitBtn = el('button', {
    type: 'button',
    class: 'btn btn-amber',
    text: 'Say Hello →',
    onClick: async () => {
      if (!nameIn.value.trim() || !contactIn.value.trim()) { showToast('Please enter your first name and contact info.'); return; }
      if (!adultCb.checked) { showToast('Please confirm you are 18+ or a parent/guardian.'); return; }
      if (cfg.practiceMode) {
        showToast(`[Practice Mode] Welcome card tested — real follow-up target: ${guestWindow}.`);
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
          requestedGift: choiceSel.value
        }, turnstileToken);
        if (res.ok) showToast(`Welcome! A real neighbor will reach out (${guestWindow}).`);
        else if (res.status === 403) showToast('Please complete the quick human check before sending.');
        else showToast('We couldn’t send that right now—please check your signal or call the church directly.');
      } finally {
        submitBtn.disabled = false;
        turnstileToken = '';
        if (tsWidgetId !== null && window.turnstile) window.turnstile.reset(tsWidgetId);
      }
    }
  });

  container.appendChild(el('div', { class: 'card card-emerald' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: `Welcome to ${tenant.name}` }),
      el('span', { class: 'badge badge-emerald', text: '30-Day No-Ask Shield' })
    ]),
    el('p', { class: 'muted', text: `No account needed. One real person will follow up (${guestWindow})—and we will not ask you to volunteer for at least 30 days.` }),
    el('div', { class: 'data-list' }, [
      el('div', { class: 'field' }, [el('label', { text: 'First Name' }), nameIn]),
      el('div', { class: 'field' }, [el('label', { text: 'Best Way to Reach You' }), contactIn]),
      el('div', { class: 'field' }, [el('label', { text: 'How Can We Welcome You?' }), choiceSel]),
      el('label', { class: 'check-tile' }, [
        adultCb,
        el('span', { text: 'I am 18 or older (or a parent/guardian submitting on behalf of my household).' })
      ]),
      tsMount
    ]),
    el('div', { class: 'stack-row block-gap-md' }, [
      submitBtn,
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Already Part of Our Church?', onClick: () => setLayer('l1', 'home') })
    ])
  ]));
}

function getTabLabel(layerId, tab) {
  return layerId === 'l1' ? t(`tab_${tab.id}`, tab.label) : tab.label;
}

function getTabPurpose(layerId, tab) {
  return layerId === 'l1' ? t(`purpose_${tab.id}`, tab.purpose) : tab.purpose;
}

function buildDesktopRail(layerDef, activeTabId) {
  const rail = el('nav', { class: 'desktop-rail', 'aria-label': 'Workspace' }, [
    el('div', { class: 'stack-row' }, [
      el('strong', { text: layerDef.label }),
      el('span', { class: 'badge badge-harbor', text: `${layerDef.tabs.length} Doors` })
    ])
  ]);

  const nestedSections = getNestedSectionsForLayer(state.layer);

  for (const tab of layerDef.tabs) {
    const label = getTabLabel(state.layer, tab);
    const isCurrent = tab.id === activeTabId;
    const sectionMeta = nestedSections.find(s => s.tabId === tab.id);

    rail.appendChild(el('button', {
      type: 'button',
      class: 'desktop-rail-btn',
      'aria-current': isCurrent ? 'page' : null,
      onClick: () => {
        if (sectionMeta) expandedRailSections.add(tab.id);
        setTab(tab.id);
      }
    }, [
      el('span', { text: tab.icon, 'aria-hidden': 'true' }),
      el('span', { text: label })
    ]));

    if (sectionMeta && isCurrent && sectionMeta.anchors?.length) {
      const subList = el('div', { class: 'rail-sub-list' });
      for (const anchor of sectionMeta.anchors) {
        subList.appendChild(el('button', {
          type: 'button',
          class: 'rail-sub-btn',
          text: anchor.label,
          onClick: () => scrollToSectionAnchor(anchor.id)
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
    el('span', { text: 'Step-by-Step Walkthrough' })
  ]));

  if (state.layer !== 'l1') {
    rail.appendChild(el('button', {
      type: 'button',
      class: 'desktop-rail-btn',
      onClick: () => openFieldManualHub('All')
    }, [
      el('span', { text: '📘', 'aria-hidden': 'true' }),
      el('span', { text: 'Field Manual (10 Guides)' })
    ]));
  }

  return rail;
}

function paintActiveView() {
  const tenant = getTenant();
  const layerDef = LAYERS[state.layer] || LAYERS.l1;
  const tabDef = layerDef.tabs.find(tab => tab.id === state.tab) || layerDef.tabs[0];

  const headerName = document.getElementById('churchNameHeader');
  if (headerName) headerName.textContent = tenant.name;
  const layerBadge = document.getElementById('layerBadgeHeader');
  if (layerBadge) layerBadge.textContent = layerDef.label;

  const searchLbl = document.getElementById('searchJumpLabel');
  if (searchLbl) searchLbl.textContent = t('search_jump', 'Find Anything');

  const qrBtn = document.getElementById('responderBadgeBtn');
  if (qrBtn) qrBtn.hidden = !state.responderQr;

  const roleBtn = document.getElementById('roleHatBtn');
  if (roleBtn) roleBtn.hidden = getAuthorizedHats().length <= 1;

  const desktopTabs = document.getElementById('desktopTabs');
  const mobileDock = document.getElementById('mobileDock');
  clear(desktopTabs);
  clear(mobileDock);

  const showNav = state.layer !== 'guest';
  mobileDock.hidden = !showNav;
  if (showNav) {
    for (const tab of layerDef.tabs) {
      const current = tab.id === tabDef.id ? 'page' : null;
      const label = getTabLabel(state.layer, tab);
      desktopTabs.appendChild(el('button', {
        type: 'button', class: 'tab-btn', 'aria-current': current,
        text: `${tab.icon} ${label}`,
        onClick: () => setTab(tab.id)
      }));
      mobileDock.appendChild(el('button', {
        type: 'button', class: 'dock-btn', 'aria-current': current,
        onClick: () => setTab(tab.id)
      }, [el('span', { text: tab.icon, 'aria-hidden': 'true' }), el('span', { text: label })]));
    }
  }

  const main = document.getElementById('mainView');
  clear(main);

  const layerContent = el('div', { id: 'layerContent' });
  const showGreeting = state.layer === 'l1' && tabDef.id === 'home';
  const contentCol = el('div', { class: 'workspace-main-col' }, [
    el('section', { class: 'purpose-header' }, [
      showGreeting ? el('span', { class: 'greeting-kicker', text: `${getTimeOfDayGreeting()} · ${tenant.name}` }) : null,
      el('h1', { text: getTabLabel(state.layer, tabDef) }),
      el('p', { text: getTabPurpose(state.layer, tabDef) })
    ]),
    layerContent
  ]);

  if (showNav) {
    main.appendChild(el('div', { class: 'desktop-rail-active' }, [
      buildDesktopRail(layerDef, tabDef.id),
      contentCol
    ]));
  } else {
    main.appendChild(contentCol);
  }

  if (state.layer === 'guest') renderGuestPorch(layerContent);
  else if (state.layer === 'l1') renderLayer1(layerContent, tabDef.id);
  else if (state.layer === 'l15') renderLayer15(layerContent, tabDef.id);
  else if (state.layer === 'l2') renderLayer2(layerContent, tabDef.id);
  else if (state.layer === 'l3') renderLayer3(layerContent, tabDef.id);

  renderAppearanceMenu();
  renderRoleMenu();
  renderAvatarMenu();
  updateAmbientSyncPill();
  updateLeaderUrgentBadge();
}

function renderActiveView() {
  const navChanged =
    Boolean(lastRenderedLayer) &&
    (state.layer !== lastRenderedLayer || state.tab !== lastRenderedTab);

  lastRenderedLayer = state.layer;
  lastRenderedTab = state.tab;

  if (navChanged) {
    runViewTransition(() => {
      paintActiveView();
      scrollToWorkspaceTop({ smooth: false });
    });
  } else {
    paintActiveView();
  }
}

function runInitialDeepLink() {
  if (deepLinkHandled) return;
  deepLinkHandled = true;
  const params = new URLSearchParams(window.location.search);
  const door = params.get('door');
  const carepage = params.get('carepage');
  const goSlug = params.get('go');

  if (door && ['help', 'prayer', 'pastor', 'crisis'].includes(door)) {
    setLayer('l1', 'home');
    openCoreDoor(door);
  } else if (carepage) {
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
  if (action === 'open-palette') {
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
      title: 'Verified Church Care Responder Pass',
      subtitle: `${tenant.name} · ${tenant.carePhone}`,
      printable: true,
      wakeLock: true,
      sharePayload: {
        title: `${tenant.name} Responder Verification`,
        text: `Verify my active ${tenant.name} volunteer pass:`,
        url: `https://www.splicetogether.com/go/${tenant.slug}`
      },
      items: [
        { label: 'Permanent Church Verification Link', detail: `https://www.splicetogether.com/go/${tenant.slug}` },
        { label: 'Scope', detail: 'Active neighbor care & storm response volunteer — confirm live status with Care Desk.' }
      ]
    });
  } else if (action === 'toggle-appearance-menu') {
    const m = document.getElementById('appearanceMenu');
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    setMenuScrollLock(willOpen);
  } else if (action === 'toggle-hat-menu') {
    const m = document.getElementById('roleHatMenu');
    const willOpen = m.hidden;
    closeMenus();
    m.hidden = !willOpen;
    btn.setAttribute('aria-expanded', String(willOpen));
    setMenuScrollLock(willOpen);
  } else if (action === 'toggle-avatar-menu') {
    const m = document.getElementById('avatarMenu');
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

// Live Ambient Sync Pill & iOS-safe online/focus refresh
window.addEventListener('online', () => {
  setSyncStatus('ready');
  updateAmbientSyncPill();
  showToast('Back online — Splice is synced.');
});

window.addEventListener('offline', () => {
  setSyncStatus('offline');
  updateAmbientSyncPill();
});

window.addEventListener('focus', updateAmbientSyncPill);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') updateAmbientSyncPill();
});

document.addEventListener('splice:open-door', e => openCoreDoor(e.detail));
document.addEventListener('splice:set-l1-subview', e => {
  if (e.detail?.tab && e.detail?.sub) setLayer1SubView(e.detail.tab, e.detail.sub);
});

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
  await initStateAsync();
  await initI18n();
  renderActiveView();
  runInitialDeepLink();
  maybeShowWelcomeCurtain();
  apiGetConfig(getTenant().id).then(res => {
    if (res.ok && res.data?.config) updateTenantConfig(res.data.config);
  });
})();