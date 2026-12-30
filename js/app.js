import { openChurchSafetyCompanionCard } from './layers/l2-benevolence-ops.js';
import { openShareTargetIntakeSheet, openTwoTapClaimSheet } from './core/zero-wall-v290.js';
import { initResilienceV289, isSteadyScreenMode, setSteadyScreenMode, isOutdoorCrispMode, setOutdoorCrispMode } from './core/resilience-v289.js';
import { openSpliceLaunchpadSheet, openHeaderLanguagePickerSheet, triggerImmediateSafeQuickExit } from './layers/w19-launchpad-personas.js';
import { mountFloatingQuickNavPill } from './layers/w18-visual-micro-sheets.js';
import { openRegisteredGuiTileById, openResetAndBlankTemplateSheet } from './layers/w17-gui-cockpit.js';
import { renderClinicSchoolWelcomeView, initBuildDClientCapabilities } from './layers/w16-build-d-enterprise-freeze.js';
import { initSpliceTrustedTypesPolicy, toTrustedScriptUrl } from './core/trusted-types.js';
import { registerHesitationCallbackHandler, stopSpeakingSafely } from './core/shells.js';
import { applyDocumentLanguageAttributes, refreshActiveLanguagePhraseMap } from './core/i18n.js';
import { renderZeroShellExternalClaimView } from './layers/w13-build-a-analytics-pantry.js';
import { renderFellowshipKioskView, openVendorBillConfirmPortalSheet } from './layers/w12-wave4-stewardship-os.js';
initSpliceTrustedTypesPolicy();
import {
  initAdaptiveDeviceEngine, initVisualViewportEngine, initGlobalTactileHaptics,
  pushCloseGuard, getDeviceProfile, subscribeDeviceProfile, triggerTactileHaptic,
  initBiologicalTouchPhysics, setSteadyTouchEnabled
} from './core/device.js';
import { el, clear, showToast, iconEl, initFocusNotObscuredGuard, runViewTransition, scrollToWorkspaceTop, setMenuScrollLock, setLeaderAppBadge, clearLeaderAppBadge, initTouchRowSwipeAccelerator, recordReversibleAction, getReversibleActions, undoReversibleAction, announce, isImeComposingEvent } from './core/dom.js';
import {
  LAYERS, state, initStateAsync, getTenant, getConfig, getTerm, getResponseWindow,
  getAuthorizedHats, setLayer, setTab, setLanguage, setTheme, setFontScale,
  toggleEasyView, toggleCalmDisplay, isLargeSimpleViewActive, toggleLargeSimpleView, toggleLowSignal, toggleQuietWeek,
  updateTenantConfig, saveProfile, addTeamKey, isIosNonStandalone, resolveDeepLinkAlias,
  setSyncStatus, reopenWelcomeCurtain, subscribe,
  UNIFIED_SPACES, LEGACY_ROUTE_MAP, PILOT_SCALE_PRESETS, PILOT_PERSONAS,
  canAccessHelperTools, canAccessDesk, getVisibleUnifiedSpaces,
  setSpace, setPilotScale, setPilotPersona, togglePilotLensCollapsed,
  isPlaceholderPhone, pushCareQueueItem,
  isVigilPacingActive, setVigilOverride, toggleLowOverwhelm, toggleSteadyTouch, setBedsideMode, resetCurrentMemberProfile, getChurchDNA , applyImportedChurchProfile } from './core/state.js';
import { openPrivatePastorSanctuarySheet } from './layers/w10-wave2-caregiving.js';
import { renderAlertsAndBoundariesView } from './layers/l1-my-care.js';
import {
  renderColdVisitorDemoStrip,
  openPastorChampionKitSheet,
  openStandaloneCarePageBuilderSheet,
  openStandaloneCarePageByToken,
  openTwoLaneFeedbackSheet
, openPastorQuietPreviewSheet } from './layers/w7-champion-feedback.js';
import {
  hydrateDynamicTenantFromEdge,
  openSelfServeChurchProvisionerSheet,
  openPastorKeyUnlockSheet,
  enableDeclarativeCarePushAlerts
} from './layers/w9-provision-radar-prf.js';
import { onBus } from './core/bus.js';
import {
  getSearchableManifestEntries, resolveLegacyAlias, getNestedSectionsForLayer
} from './core/nav-manifest.js';
import {
  apiSubmitGuestRelayWithTurnstile, apiGetConfig, apiRequestInviteCode, apiVerifyInviteCode, apiFetchLatestSignedPack,
  apiCreatePorchHandoff,
  apiRedeemPorchHandoff,
  apiCrawlChurchWebsite
} from './core/api.js';
import { loadActionRecipesV21, loadSignalTaxonomyV22, applySignedWatchtowerEnvelope } from './core/data.js';
import { idbGet, idbSet } from './core/storage-idb.js';
import { SUPPORTED_LANGUAGES, initI18n, loadLocaleDictionary, t } from './core/i18n.js';
import {
  isShellOpen, closeShell, openSheet, openQuickCard, quickExitSafe, createPredictabilityReceipt
} from './core/shells.js';
import { openCommandPalette } from './core/palette.js';
import { openFounderOps } from './ops/founder.js';
import { renderLayer1, openCoreDoor, openCarePageByToken, setLayer1SubView } from './layers/l1-member.js';
import { createGuestWelcomePackageSelector } from './layers/l1-welcome-kit.js';
import { renderLayer15 } from './layers/l15-helper.js';
import { renderLayer2 } from './layers/l2-care.js';
import { renderLayer3 } from './layers/l3-leader.js';
import { openFieldManualHub } from './layers/l3-field-manual.js';
import {
  startRoleSpotlightTour, stopRoleSpotlightTour, pauseRoleSpotlightTourToPill,
  launchWavetopTour, launchCompleteTutorial, initLongPressCardGuides,
  openWelcomeCurtain, maybeShowWelcomeCurtain
} from './core/tours.js';
import { initOfflineQueueSync } from './core/offline-queue.js';
import { initWaveDOutboxAndContinuity, renderFriendOfferAcceptanceSheet } from './core/audit-hardening-v3061.js';
import { registerReadOnlyWebMcpTools } from './core/frontier-care-kits-v3062.js';
import { renderPewConnectCardSheet } from './core/clean-fit-wave-a-v305.js';

let deferredInstallPrompt = (typeof window !== 'undefined' && window.__spliceDeferredInstall) || null;
let relatedAppInstalled = Boolean(typeof window !== 'undefined' && window.__spliceAppInstalled);
let waitingSw = null;
let deepLinkHandled = false;
let lastRenderedLayer = '';
let lastRenderedTab = '';
let activeForChurchesLanding = false;
let iosPointerEl = null;
let activeMenuCloseGuard = null;

// Preserved initial query string before state.js scrubs sensitive tokens (?ops=1, ?invite_role=)
const INITIAL_BOOT_SEARCH = typeof window !== 'undefined' ? (window.location.search || '') : '';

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
    const params = new URLSearchParams(window.location.search || INITIAL_BOOT_SEARCH);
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
  if (isVigilPacingActive()) {
    document.documentElement.dataset.daypart = 'vigil';
    document.documentElement.dataset.vigil = 'true';
    return;
  }
  document.documentElement.dataset.vigil = 'false';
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

// ===== 4-STATE UNIVERSAL PWA INSTALL ENGINE =====
function isStandaloneMode() {
  return Boolean(
    relatedAppInstalled ||
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.matchMedia?.('(display-mode: window-controls-overlay)').matches ||
    window.navigator.standalone === true
  );
}

function detectInstallEnvironment() {
  if (isEmbeddedCareTabMode()) return { mode: 'embedded_church_app' };
  if (isStandaloneMode()) return { mode: 'installed' };

  const activePrompt = window.__spliceDeferredInstall || deferredInstallPrompt;
  if (activePrompt) return { mode: 'native_prompt', promptEvent: activePrompt };

  const ua = String(navigator.userAgent || '');
  const isIosDevice = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInAppSocialOrSmsWebView = /\b(FBAN|FBAV|Instagram|Line|MicroMessenger|Slack|GSA\/|Twitter|TikTok|wv\b)/i.test(ua);
  const isNonSafariOnIos = isIosDevice && /\b(CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo)\b/i.test(ua);

  if (isInAppSocialOrSmsWebView || isNonSafariOnIos) {
    return {
      mode: 'in_app_webview',
      targetBrowser: isIosDevice ? 'Safari' : 'Chrome'
    };
  }

  if (isIosDevice && isIosNonStandalone()) {
    return { mode: 'ios_safari' };
  }

  return { mode: 'manual_browser_menu' };
}

function syncHeaderInstallButton() {
  const btn = document.getElementById('headerInstallBtn');
  if (!btn) return;
  const env = detectInstallEnvironment();
  // Show 1-tap header Install button whenever native prompt is ready, on iOS Safari, or inside a WebView needing breakout
  const shouldShow =
    env.mode === 'native_prompt' ||
    env.mode === 'ios_safari' ||
    env.mode === 'in_app_webview';
  btn.hidden = !shouldShow;
  const lbl = btn.querySelector('.install-btn-label');
  if (lbl) {
    lbl.textContent = env.mode === 'native_prompt' ? 'Install' : 'Save App';
  }
}

function dismissIosSharePointer() {
  if (iosPointerEl && iosPointerEl.isConnected) {
    iosPointerEl.remove();
  }
  iosPointerEl = null;
}

function showIosSafariSharePointer() {
  dismissIosSharePointer();
  iosPointerEl = el('div', {
    class: 'ios-share-pointer',
    role: 'status',
    'aria-live': 'polite'
  }, [
    el('div', { class: 'ios-share-pointer-text' }, [
      el('strong', { text: 'Tap Safari’s Share button below' }),
      el('span', { text: 'Then choose "Add to Home Screen" → "Add"' })
    ]),
    el('div', { class: 'stack-row' }, [
      el('span', { class: 'ios-share-arrow', 'aria-hidden': 'true', text: '↓' }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Got It',
        onClick: dismissIosSharePointer
      })
    ])
  ]);
  document.body.appendChild(iosPointerEl);
  window.setTimeout(dismissIosSharePointer, 14000);
}

// Sync with synchronous <head> pwa-capture.js events + Chromium getInstalledRelatedApps
window.addEventListener('splice:install-ready', () => {
  deferredInstallPrompt = window.__spliceDeferredInstall || deferredInstallPrompt;
  syncHeaderInstallButton();
  if (!document.getElementById('avatarMenu')?.hidden) renderAvatarMenu();
});

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  if (isEmbeddedCareTabMode()) return;
  deferredInstallPrompt = event;
  window.__spliceDeferredInstall = event;
  syncHeaderInstallButton();
  if (!document.getElementById('avatarMenu')?.hidden) renderAvatarMenu();
});

window.addEventListener('splice:app-installed', () => {
  deferredInstallPrompt = null;
  relatedAppInstalled = true;
  dismissIosSharePointer();
  syncHeaderInstallButton();
  showToast('Installed on your Home Screen — offline Care Pass & binders active.');
  renderAvatarMenu();
});

if (typeof navigator !== 'undefined' && typeof navigator.getInstalledRelatedApps === 'function') {
  navigator.getInstalledRelatedApps().then(apps => {
    if (Array.isArray(apps) && apps.length > 0) {
      relatedAppInstalled = true;
      syncHeaderInstallButton();
  if (!document.getElementById('avatarMenu')?.hidden) renderAvatarMenu();
    }
  }).catch(() => {});
}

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

function getTimeOfDayGreeting() {
  if (isVigilPacingActive()) return 'Peaceful night watch';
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
    txt.textContent = queued > 0 ? `Saved · ${queued} Queued` : 'Ready';
  } else if (state.syncStatus === 'syncing') {
    pill.dataset.syncState = 'syncing';
    txt.textContent = 'Syncing…';
  } else if (queued > 0) {
    pill.dataset.syncState = 'queued';
    txt.textContent = `${queued} Waiting to Send`;
  } else {
    pill.dataset.syncState = 'ready';
    txt.textContent = 'Ready';
  }
}

function openSyncStatusSheet() {
  const online = navigator.onLine !== false;
  const embedded = isEmbeddedCareTabMode();
  const iosWarn = isIosNonStandalone() && !embedded;
  const rows = [
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: online ? 'Connected & Cached Offline' : 'Working Offline — Saved on Your Device' }),
        el('p', {
          class: 'muted',
          text: online
            ? 'Crisis checklists, your Care & Serve Pass, and private household binders keep working even if cell reception drops.'
            : 'Everything you enter stays safe on your device and syncs automatically once signal returns.'
        })
      ]),
      el('span', { class: online ? 'badge badge-emerald' : 'badge badge-amber', text: online ? 'Online' : 'Offline' })
    ]),
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('strong', { text: isStandaloneMode() ? 'Installed on Home Screen ✓' : 'Home Screen App Status' }),
        el('p', {
          class: 'muted',
          text: isStandaloneMode()
            ? 'Full-screen offline storage is locked in on this device.'
            : 'Install Splice to your Home Screen for 1-tap full-screen launch and permanent offline binder storage.'
        })
      ]),
      el('span', {
        class: isStandaloneMode() ? 'badge badge-emerald' : 'badge badge-amber',
        text: isStandaloneMode() ? 'Installed ✓' : 'Browser Tab'
      })
    ])
  ];

  if (iosWarn) {
    rows.push(
      el('div', { class: 'notice-bar notice-amber' }, [
        el('strong', { text: 'iPhone / iPad Storage Tip: ' }),
        el('span', {
          text: 'Safari clears temporary browser tabs after 7 inactive days. Save Splice to your Home Screen so your private Peace-of-Mind Binder stays stored permanently.'
        })
      ])
    );
  }

  openSheet({
    title: 'Connection & Home Screen Readiness',
    subtitle: 'Your church care tools work reliably even in 1-bar rural reception.',
    bodyNodes: [el('div', { class: 'data-list' }, rows)],
    footerNodes: [
      !isStandaloneMode() && !embedded
        ? el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Install to Home Screen →',
            onClick: () => { closeShell(true); openInstallGuideSheet(); }
          })
        : null,
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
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
    let p = target.parentElement;
    while (p) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; }
    for (let anc = target; anc; anc = anc.parentElement) {
      if (anc.tagName === 'DETAILS') anc.open = true;
    }
    const guiTile = target.closest?.('[data-gui-tile="true"]') || (target.dataset?.guiTile === 'true' ? target : null);
    const focusTarget = guiTile || target;
    focusTarget.scrollIntoView({ behavior, block: 'start' });
    flashSectionTarget(focusTarget);
    if (anchorId && guiTile) openRegisteredGuiTileById(anchorId);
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
      sub: 'Request a meal, ride, grocery drop, yard or storm help, or household hand.',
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
      label: 'Install Splice to Home Screen',
      sub: 'Pin Splice as a full-screen offline app on iPhone, Android, or Desktop.',
      keywords: 'install app home screen download offline pwa',
      run: () => openInstallGuideSheet()
    },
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
      label: 'Guided Tours Hub (60s Spotlight · Wavetop · Complete Tutorial)',
      sub: 'Choose a 60-second preview, 3-minute all-app flyover, or A-to-Z hands-on tutorial.',
      keywords: 'tour walkthrough guide help spotlight wavetop tutorial',
      run: () => startRoleSpotlightTour(state.layer)
    },
    {
      group: 'Comfort & Help Guides',
      label: '3-Minute Wavetop All-App Walkthrough',
      sub: 'Follow a real church week from Startup/ZIP import across Member, Helper, Care Team & Pastor.',
      keywords: 'wavetop overview adopter pastor evaluation tour',
      run: () => launchWavetopTour(0)
    },
    {
      group: 'Comfort & Help Guides',
      label: 'Complete Splice Interactive Tutorial (A-to-Z)',
      sub: 'Self-paced 6-module hands-on walkthrough with try-live resume pill.',
      keywords: 'complete tutorial learn training onboarding modules',
      run: () => launchCompleteTutorial(0, 0)
    },
    {
      group: 'Comfort & Help Guides',
      label: 'Quiet Hours & Texts',
      sub: 'Adjust how often we message you, turn on a Quiet Week, or export your data.',
      keywords: 'privacy quiet week messages safety separation delete export',
      run: () => openPrivacySheet()
    }
  ];

  const searchIn = el('input', {
    class: 'input',
    type: 'search',
    placeholder: 'Type what you need—meals, install, prayer, dark mode, shared table, map…',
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
          text: 'Nothing matched that phrase—try "meals", "install", "prayer", "care card", or "map".'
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
    if (e.key === 'Enter' && !isImeComposingEvent(e) && firstVisible) {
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

async function openInstallGuideSheet() {
  const tenant = getTenant();
  const cleanUrl = `${window.location.origin}/`;
  const env = detectInstallEnvironment();

  // State 4: Already installed in standalone / WebAPK mode
  if (env.mode === 'installed') {
    showToast('Splice is already installed on your Home Screen ✓');
    return;
  }

  // Embedded inside Church Center / Subsplash / Tithe.ly app tab
  if (env.mode === 'embedded_church_app') {
    openSheet({
      title: 'Save Full-Screen Offline Copy',
      subtitle: 'Open your church Care Porch in your main phone browser to pin it to your Home Screen.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'data-row' }, [
            el('span', { text: '1. Tap "Copy Link" below and paste it into Safari (iPhone/iPad) or Chrome (Android).' })
          ]),
          el('div', { class: 'data-row' }, [
            el('span', { text: '2. Choose "Add to Home Screen" / "Install App" so your Peace-of-Mind Binder stays stored permanently offline.' })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Copy Link →',
          onClick: async () => {
            try { await navigator.clipboard.writeText(cleanUrl); showToast('Link copied—paste into Safari or Chrome.'); }
            catch { showToast(cleanUrl); }
            closeShell(true);
          }
        }),
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
      ]
    });
    return;
  }

  // State 1: Native 1-Tap Chromium / Android / Desktop Prompt Ready!
  if (env.mode === 'native_prompt' && env.promptEvent) {
    try {
      await env.promptEvent.prompt();
      const choice = await env.promptEvent.userChoice;
      deferredInstallPrompt = null;
      window.__spliceDeferredInstall = null;
      delete document.documentElement.dataset.installReady;
      if (choice?.outcome === 'accepted') {
        relatedAppInstalled = true;
        showToast('Installing Splice to your Home Screen ✓');
      }
    } catch { /* prompt already consumed; fall through cleanly */ }
    syncHeaderInstallButton();
  if (!document.getElementById('avatarMenu')?.hidden) renderAvatarMenu();
    return;
  }

  // State 2: In-App SMS / Social WebView or Non-Safari Browser on iOS
  if (env.mode === 'in_app_webview') {
    openSheet({
      title: `Open in ${env.targetBrowser} to Install`,
      subtitle: `In-app browsers hide the Home Screen button—open in ${env.targetBrowser} to save Splice to your phone.`,
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', {
            class: 'notice-bar notice-amber',
            text: `Quick Escape: Tap the ⋯ or compass icon in the corner of this window and choose "Open in ${env.targetBrowser}"—or copy the link below.`
          }),
          el('div', { class: 'data-row' }, [
            el('span', { text: `1. Open ${cleanUrl} in ${env.targetBrowser}.` })
          ]),
          el('div', { class: 'data-row' }, [
            el('span', {
              text: env.targetBrowser === 'Safari'
                ? '2. Tap Safari’s Share button (square with upward arrow) → "Add to Home Screen".'
                : '2. Tap Chrome’s menu (⋮) → "Install app" or "Add to Home screen".'
            })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: `Copy Link for ${env.targetBrowser} →`,
          onClick: async () => {
            try { await navigator.clipboard.writeText(cleanUrl); showToast(`Copied! Paste into ${env.targetBrowser} to install.`); }
            catch { showToast(cleanUrl); }
            closeShell(true);
          }
        }),
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
      ]
    });
    return;
  }

  // State 3: iOS Safari (With Visual Bottom-Toolbar Share Pointer!)
  if (env.mode === 'ios_safari') {
    openSheet({
      title: 'Add Splice to Your iPhone / iPad Home Screen',
      subtitle: `Opens ${tenant.name} full-screen and protects your offline binders from 7-day tab cleanup.`,
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'data-row' }, [
            el('span', { text: '1. Tap the Share button (square with upward arrow ⬆️) in Safari’s toolbar.' })
          ]),
          el('div', { class: 'data-row' }, [
            el('span', { text: '2. Scroll down slightly and tap "Add to Home Screen".' })
          ]),
          el('div', { class: 'data-row' }, [
            el('span', { text: '3. Tap "Add" in the top-right corner — done!' })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral',
          text: 'Save Contact Card (.vcf)',
          onClick: () => { closeShell(true); downloadChurchPorchContactCard(); }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Point to Share Button ↓',
          onClick: () => {
            closeShell(true);
            showIosSafariSharePointer();
          }
        })
      ]
    });
    return;
  }

  // Fallback: Desktop Safari / Firefox / Android Browser Menu (or already installed in Chrome)
  openSheet({
    title: t('install_app_btn', 'Save Splice to Your Device'),
    subtitle: 'Save Splice to your Home Screen for quick access, even offline.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Already installed? Check your phone’s Home Screen or app drawer for the Splice arch icon—browsers hide the install prompt once an app is already installed.'
        }),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Android Chrome / Edge: Tap the browser menu (⋮) → "Install app" or "Add to Home screen".' })
        ]),
        el('div', { class: 'data-row' }, [
          el('span', { text: 'Desktop Chrome / Edge / Safari: Click the Install icon in the right side of the address bar (or File → Add to Dock).' })
        ])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Save Care Contact Card (.vcf)',
        onClick: () => { closeShell(true); downloadChurchPorchContactCard(); }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

function downloadChurchPorchContactCard() {
  const tenant = getTenant();
  const phoneClean = String(tenant.carePhone || '').replace(/[^\d+]/g, '');
  const includePhone = phoneClean && !String(tenant.carePhone || '').includes('555-');
  const porchUrl = `${window.location.origin}/`;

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
 * 7-Day Self-Accept Role Invite Sheet (`/?invite_role=care_helper&exp=7d`)
 * Lets invited helpers/deacons/elders confirm their own Confidentiality Pledge,
 * communication consent, and protected weekly rest day directly on their own device.
 */
export function openSelfAcceptRoleInviteSheet(rawRole = 'care_helper', expLabel = '7d') {
  const tenant = getTenant();
  const ROLE_TITLES = {
    care_helper: 'Care Helper',
    care_team: `${getTerm('careTeam', 'Care Team')} Lead`,
    ordained_pastor: `${getTerm('pastor', 'Pastor')} / Elder`,
    ops_admin: 'Church Setup & Media Admin'
  };
  const roleKey = ROLE_TITLES[rawRole] ? rawRole : 'care_helper';
  const roleTitle = ROLE_TITLES[roleKey];

  const nameIn = el('input', { class: 'input', placeholder: 'Your first name & last initial (e.g., Sarah M.)', autocomplete: 'name' });
  const sabbathSel = el('select', { class: 'select', 'aria-label': 'Protected weekly rest day' },
    ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day =>
      el('option', { value: day, text: `${day} (Protected Rest Day)`, selected: (state.profile?.sabbathDay || 'Saturday') === day })
    )
  );
  const capSel = el('select', { class: 'select', 'aria-label': 'Comfortable monthly serving cap' }, [
    el('option', { value: '2', text: 'Up to 2 touches / month (Light & Steady)' }),
    el('option', { value: '4', text: 'Up to 4 favors / month (Once a Week)', selected: true }),
    el('option', { value: '6', text: 'Up to 6 touches / month (Point Lead)' })
  ]);
  const pledgeCb = el('input', { type: 'checkbox' });
  const consentCb = el('input', { type: 'checkbox' });

  openSheet({
    title: `Accept ${roleTitle} Invitation — ${tenant.name}`,
    subtitle: `Self-consent onboarding (${expLabel} invite link) · You set your own rest day and monthly pace.`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar notice-emerald',
          text: 'Healthy Ministry Promise: You control your weekly rest day, quiet hours (8 PM–9 AM), and monthly cap—and you can turn on a Quiet Week anytime.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Your Name' }), nameIn]),
        el('div', { class: 'cols-2 card-grid' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Weekly Protected Rest Day' }), sabbathSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Care Pace Cap' }), capSel])
        ]),
        el('label', { class: 'check-tile' }, [
          pledgeCb,
          el('span', {
            text: 'Confidentiality & Safety Pledge: I will hold household care details in strict confidence, respect Two-Adult youth boundaries, and contact 911 / statutory protection immediately for any life-safety emergency.'
          })
        ]),
        el('label', { class: 'check-tile' }, [
          consentCb,
          el('span', {
            text: `Optional SMS Care Alerts (${tenant.name}): Receive care coordination text updates during non-quiet hours. Message frequency varies. Message and data rates may apply. Reply STOP to opt out anytime or HELP for help. Mobile info is never shared with third parties (see /privacy & /terms).`
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Not Now', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: `Accept ${roleTitle} Role ✓`,
        onClick: () => {
          const nm = nameIn.value.trim();
          if (!nm) { showToast('Please enter your name first.'); return; }
          if (!pledgeCb.checked) { showToast('Please confirm the Confidentiality & Safety Pledge to accept.'); return; }

          state.profile.sabbathDay = sabbathSel.value;
          state.profile.monthlyCap = Number(capSel.value) || 4;
          state.profile.smsConsentCategories.serving_shifts = Boolean(consentCb.checked);
          saveProfile();
          addTeamKey(nm, roleKey, false);

          state.opsEnabled = true;
          state.leaderVerified = true;
          try {
            sessionStorage.setItem('splice_ops_session', '1');
            sessionStorage.setItem('splice_leader_verified', '1');
          } catch { /* ignore */ }

          closeShell(true);
          const targetLayer = roleKey === 'care_helper' ? 'l15' : (roleKey === 'care_team' ? 'l2' : 'l3');
          setLayer(targetLayer);
          showToast(`Welcome aboard, ${nm}! Your ${sabbathSel.value} rest shield is active.`);
        }
      })
    ]
  });
}

export function openJoinChurchSheet(prefillCode = '') {
  const tenant = getTenant();
  const cfg = getConfig();
  const codeIn = el('input', {
    class: 'input',
    value: prefillCode || (tenant.inviteCode || `${(tenant.id || 'WESTBRIDGE').toUpperCase()}-CARE`),
    placeholder: 'e.g. MEADOWBROOK-CARE',
    autocomplete: 'off'
  });
  const nameIn = el('input', { class: 'input', placeholder: 'Your first name', autocomplete: 'given-name' });
  const contactIn = el('input', { class: 'input', placeholder: 'Mobile number or email for 6-digit code', autocomplete: 'off' });
  const sharedDeviceCb = el('input', { type: 'checkbox' });
  const joinSmsOptInCb = el('input', { type: 'checkbox' });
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
          await apiRequestInviteCode({ tenantId: tenant.id, inviteCode: code, firstName, contact, smsOptIn: Boolean(joinSmsOptInCb.checked) });
          showToast('Verification code sent—check your messages.');
        }
        requestAnimationFrame(() => pinIn.focus({ preventScroll: true }));
        return;
      }

      if (pinIn.value.trim().length < 4) {
        showToast('Please enter your verification code.');
        return;
      }

      let memberToken = '';
      if (!cfg.practiceMode && navigator.onLine) {
        const verifyRes = await apiVerifyInviteCode({
          tenantId: tenant.id,
          contact,
          code: pinIn.value.trim(),
          inviteCode: code
        });
        if (!verifyRes.ok) {
          showToast(verifyRes.friendlyMessage);
          return;
        }
        memberToken = verifyRes.data?.memberToken || '';
      }

      const storeTarget = sharedDeviceCb.checked ? sessionStorage : localStorage;
      try {
        if (memberToken) storeTarget.setItem('splice_member_token', memberToken);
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
        el('label', { class: 'check-tile' }, [
          joinSmsOptInCb,
          el('span', { class: 'ctia-disclosure-note', text: 'Optional SMS Alerts: Opt in to occasional care check-ins or requested volunteer texts from ' + tenant.name + '. Message frequency varies; message and data rates may apply. Reply STOP to opt out anytime or HELP for help. No mobile information is shared with third parties (/privacy \u00B7 /terms).' })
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

let avatarMenuOriginalParent = null;
let avatarMenuNodeRef = null;

function restoreAvatarMenuHome() {
  const menu = avatarMenuNodeRef || document.getElementById('avatarMenu');
  if (menu) {
    avatarMenuNodeRef = menu;
    menu.classList.remove('me-sheet-hosted');
    menu.hidden = true;
    if (avatarMenuOriginalParent && menu.parentElement !== avatarMenuOriginalParent) {
      avatarMenuOriginalParent.appendChild(menu);
    }
  }
  const btn = document.getElementById('avatarBtn');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

function closeMenus() {
  if (activeMenuCloseGuard) { const g = activeMenuCloseGuard; activeMenuCloseGuard = null; g.dismissSilently(); }
  const hostedMenu = avatarMenuNodeRef || document.getElementById('avatarMenu');
  const wasHostedInOpenShell = Boolean(hostedMenu?.classList.contains('me-sheet-hosted') && isShellOpen());
  restoreAvatarMenuHome();
  ['appearanceMenu', 'roleHatMenu', 'avatarMenu'].forEach(id => {
    const m = document.getElementById(id);
    if (m) m.hidden = true;
  });
  ['appearanceBtn', 'roleHatBtn', 'avatarBtn'].forEach(id => {
    const b = document.getElementById(id);
    if (b) b.setAttribute('aria-expanded', 'false');
  });
  setMenuScrollLock(false);
  if (wasHostedInOpenShell) closeShell(true);
}

function renderAppearanceMenu() {
  const menu = document.getElementById('appearanceMenu');
  if (!menu) return;
  clear(menu);

  const largeSimpleOn = isLargeSimpleViewActive();
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = toggleLargeSimpleView();
      setSteadyTouchEnabled(Boolean(next || state.steadyTouch));
      renderAppearanceMenu();
      showToast(next ? 'Large & Simple View active ✓' : 'Standard reading density restored.');
    }
  }, [el('span', { text: '👓 Large & Simple View (1-Tap Zoom)' }), el('span', { class: largeSimpleOn ? 'badge badge-emerald' : 'badge', text: largeSimpleOn ? 'ON' : 'OFF' })]));
  const calmEyesActive = Boolean(state.fontScale >= 120 && state.easyView && state.steadyTouch);
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      if (!calmEyesActive) {
        setFontScale(120);
        if (!state.easyView) toggleEasyView();
        if (!state.steadyTouch) toggleSteadyTouch();
        if (!state.calmDisplay) toggleCalmDisplay();
        setSteadyTouchEnabled(true);
        showToast("Calm Eyes & Hands active (larger text, wider buttons & steady touch) \u2713");
      } else {
        setFontScale(100);
        if (state.easyView) toggleEasyView();
        if (state.steadyTouch) toggleSteadyTouch();
        if (state.calmDisplay) toggleCalmDisplay();
        setSteadyTouchEnabled(false);
        showToast("Standard reading & button density restored.");
      }
    }
  }, [el('span', { text: '\u{1F33F} Calm Eyes & Hands (1-Tap Comfort)' }), el('span', { class: calmEyesActive ? 'badge badge-emerald' : 'badge', text: calmEyesActive ? 'ON' : 'OFF' })]));
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = setBedsideMode(!state.bedsideMode);
      if (next) setSpace("porch");
      showToast(next ? "Simple 3-Button Hospital View active \u2713" : "Standard Porch restored.");
    }
  }, [el('span', { text: '\u{1F3E5} Simple 3-Button Hospital View' }), el('span', { class: state.bedsideMode ? 'badge badge-amber' : 'badge', text: state.bedsideMode ? 'ON' : 'OFF' })]));
  menu.appendChild(el('div', { class: 'menu-divider' }));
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

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = toggleLowOverwhelm();
      recordReversibleAction({
        id: 'pref_low_overwhelm',
        label: next ? 'Turned on One-Step Focus' : 'Turned off One-Step Focus',
        onUndo: () => toggleLowOverwhelm()
      });
      showToast(next ? 'One-Step Focus active \u2014 secondary cards tucked away.' : 'Full view restored.');
    }
  }, [el('span', { text: 'One-Step Focus (Low Overwhelm)' }), el('span', { class: 'badge', text: state.lowOverwhelm ? 'ON' : 'OFF' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = toggleSteadyTouch();
      setSteadyTouchEnabled(Boolean(next || state.easyView));
      recordReversibleAction({
        id: 'pref_steady_touch',
        label: next ? 'Turned on Steady-Touch Assist' : 'Turned off Steady-Touch Assist',
        onUndo: () => { const r = toggleSteadyTouch(); setSteadyTouchEnabled(Boolean(r || state.easyView)); }
      });
      showToast(next ? 'Steady-Touch Assist (+10px target cushion) active.' : 'Standard touch targets restored.');
    }
  }, [el('span', { text: 'Steady-Touch Tremor Assist (+10px)' }), el('span', { class: 'badge', text: (state.steadyTouch || state.easyView) ? 'ON' : 'OFF' })]));

  const vigilCycleLabel = state.vigilOverride === 'on' ? 'ON' : (state.vigilOverride === 'off' ? 'OFF' : 'AUTO');
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const prev = state.vigilOverride;
      const next = prev === 'auto' ? 'on' : (prev === 'on' ? 'off' : 'auto');
      setVigilOverride(next);
      recordReversibleAction({
        id: 'pref_vigil_override',
        label: 'Candlelight Night Pacing: ' + next.toUpperCase(),
        onUndo: () => setVigilOverride(prev)
      });
      showToast('Late-Night Candlelight Pacing: ' + next.toUpperCase());
    }
  }, [el('span', { text: 'Candlelight Night Pacing (10:30p\u20135:30a)' }), el('span', { class: 'badge', text: vigilCycleLabel })]));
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
        pauseRoleSpotlightTourToPill({ reason: 'role_switch' });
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
  document.documentElement.dataset.meUnified = 'true';
  const menu = document.getElementById('avatarMenu');
  if (!menu) return;
  clear(menu);
  const embedded = isEmbeddedCareTabMode();
  const installEnv = detectInstallEnvironment();
  const hats = getAuthorizedHats();
  const nextScale = state.fontScale === 100 ? 120 : (state.fontScale === 120 ? 140 : 100);

  menu.appendChild(el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm r5-menu-switch-btn',
    text: '\u2630 Switch Space or Tab',
    onClick: () => {
      closeMenus();
      document.dispatchEvent(new CustomEvent('splice:open-quick-switcher'));
    }
  }));

  menu.appendChild(el('div', { class: 'me-quick-grid', role: 'group', 'aria-label': 'Quick display and role controls' }, [
    el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: state.theme === 'dark' ? '☀️ Warm Daylight' : '🌙 Evening Dark',
      onClick: () => {
        const prev = state.theme;
        const next = prev === 'dark' ? 'daylight' : 'dark';
        setTheme(next);
        ensureQuickThemeToggleBtn();
        recordReversibleAction({ id: 'pref_theme', label: next === 'dark' ? 'Switched to Evening Dark' : 'Switched to Warm Daylight', onUndo: () => { setTheme(prev); ensureQuickThemeToggleBtn(); } });
        renderAvatarMenu();
      }
    }),
    el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: `Aa Text: ${state.fontScale}%`,
      onClick: () => {
        const prevScale = state.fontScale;
        if (state.easyView && nextScale === 100) toggleEasyView();
        setFontScale(nextScale);
        recordReversibleAction({ id: 'pref_font_scale', label: 'Changed text size to ' + nextScale + '%', onUndo: () => setFontScale(prevScale) });
        renderAvatarMenu();
        showToast(`Text size: ${nextScale}%`);
      }
    }),
    hats.length > 1
      ? el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: `Role: ${LAYERS[state.layer]?.label || "Member"} ↻`,
          onClick: () => {
            const nextHat = hats[(hats.indexOf(state.layer) + 1) % hats.length];
            closeMenus();
            pauseRoleSpotlightTourToPill({ reason: 'role_switch' });
            activeForChurchesLanding = false;
            setLayer(nextHat);
            showToast(`Switched role to ${LAYERS[nextHat]?.label || nextHat}`);
          }
        })
      : el('button', {
          type: 'button',
          class: state.quietWeek ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: state.quietWeek ? 'Quiet Week ✓' : 'Quiet Week',
          onClick: () => {
            toggleQuietWeek();
            recordReversibleAction({ id: 'pref_quiet_week', label: state.quietWeek ? 'Turned on Quiet Week' : 'Turned off Quiet Week', onUndo: () => toggleQuietWeek() });
            renderAvatarMenu();
            showToast(state.quietWeek ? 'Quiet Week active — rest well.' : 'Quiet Week off.');
          }
        }),
    !embedded
      ? el('button', {
          type: 'button',
          class: installEnv.mode === 'installed' ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: installEnv.mode === 'installed' ? '📲 Installed ✓' : '📲 Save App',
          onClick: () => { closeMenus(); openInstallGuideSheet(); }
        })
      : el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Offline Ready ✓',
          onClick: () => { closeMenus(); openSyncStatusSheet(); }
        })
  ]));
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: '📲 Carry My House to Home-Screen Icon (6-Digit Code)',
      onClick: () => { closeMenus(); openIosPassHandoffSheet(); }
    }));
  }

  if (!embedded) {
    const installed = installEnv.mode === 'installed';
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openInstallGuideSheet(); }
    }, [
      el('span', { text: installed ? 'Installed on Home Screen' : t('install_app_btn', 'Install to Home Screen') }),
      el('span', {
        class: installed ? 'badge badge-emerald' : 'badge badge-amber',
        text: installed ? 'Active ✓' : (installEnv.mode === 'native_prompt' ? '1-Tap' : 'Guide')
      })
    ]));
  }

  const undoItems = getReversibleActions();
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openRecentUndoDrawerSheet(); }
  }, [
    el('span', { text: '\u21A9\uFE0F Recent Changes & Undo' }),
    el("span", {
      class: undoItems.length > 0 ? "badge badge-amber" : "badge",
      text: undoItems.length > 0 ? (undoItems.length + " Ready") : "0"
    })
  ]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); openCalmEscapeHatchSheet(); }
  }, [
    el('span', { text: '\u{1F4DE} Skip Forms \u2014 Quick Voice or Callback' }),
    el('span', { class: 'dir-arrow', text: '\u2192' })
  ]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = toggleLowOverwhelm();
      recordReversibleAction({ id: 'pref_low_overwhelm', label: next ? 'Turned on One-Step Focus' : 'Turned off One-Step Focus', onUndo: () => toggleLowOverwhelm() });
      renderAvatarMenu();
      showToast(next ? 'One-Step Focus active.' : 'Full view restored.');
    }
  }, [
    el('span', { text: '\u{1F33F} One-Step Focus (Low Overwhelm)' }),
    el('span', { class: state.lowOverwhelm ? 'badge badge-emerald' : 'badge', text: state.lowOverwhelm ? 'ON' : 'OFF' })
  ]));
  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      closeMenus();
      const lb = document.getElementById('headerLangBtn');
      if (lb) lb.click();
    }
  }, [el('span', { text: '🌐 Language / Idioma' }), el('span', { class: 'badge', text: String(state.lang || 'en').toUpperCase() })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = !isOutdoorCrispMode();
      setOutdoorCrispMode(next);
      renderAvatarMenu();
      showToast(next ? 'Outdoor Crisp Mode ON (high-sunlight contrast).' : 'Outdoor Crisp Mode OFF.');
    }
  }, [
    el('span', { text: '☀️ Outdoor Crisp (Direct Sunlight)' }),
    el('span', { class: isOutdoorCrispMode() ? 'badge badge-emerald' : 'badge', text: isOutdoorCrispMode() ? 'ON' : 'OFF' })
  ]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => {
      const next = !isSteadyScreenMode();
      setSteadyScreenMode(next);
      renderAvatarMenu();
      renderActiveView();
      showToast(next ? 'Steady-Screen Lock ON (familiar layout pinned).' : 'Steady-Screen Lock OFF.');
    }
  }, [
    el('span', { text: '🔒 Keep My Screen Steady' }),
    el('span', { class: isSteadyScreenMode() ? 'badge badge-emerald' : 'badge', text: isSteadyScreenMode() ? 'ON' : 'OFF' })
  ]));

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
  }, [el('span', { text: 'Quiet Hours & Texts' }), el('span', { class: 'dir-arrow', text: '→' })]));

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
  }, [el('span', { text: 'Guided Tours & Tutorial' }), el('span', { class: 'badge badge-amber', text: 'Tour' })]));

  menu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    role: 'menuitem',
    onClick: () => { closeMenus(); reopenWelcomeCurtain(); openWelcomeCurtain(); }
  }, [el('span', { text: 'Show Welcome Overview' }), el('span', { class: 'dir-arrow', text: '→' })]));

  if (getConfig().practiceMode || state.opsEnabled) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => {
        closeMenus();
        resetCurrentMemberProfile({ reopenWelcome: false });
        showToast('Member profile, My House answers & drafts reset (church setup kept) ✓');
      }
    }, [el('span', { text: '\u21BA Reset My Member Info (Keep Church)' }), el('span', { class: 'badge badge-harbor', text: 'Demo' })]));
  }

  if (!embedded && (getConfig().practiceMode || state.opsEnabled)) {
    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => {
        closeMenus();
        openPastorChampionKitSheet({ onOpenForPastors: () => { activeForChurchesLanding = true; paintActiveView({ preserveScroll: false }); scrollToWorkspaceTop({ smooth: false }); } });
      }
    }, [el('span', { text: '\u{1F49B} Share Splice With My Pastor' }), el('span', { class: 'badge badge-amber', text: '1-Pager + QR' })]));

    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openSelfServeChurchProvisionerSheet(); }
    }, [el('span', { text: '\u{1F680} Launch Your Church\u2019s Care Porch (60 Sec)' }), el('span', { class: 'badge badge-emerald', text: 'Free Pilot' })]));

    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openPastorKeyUnlockSheet(); }
    }, [el('span', { text: '\u{1F511} Enter Pastor or Care Lead Key' }), el('span', { class: 'dir-arrow', text: '\u2192' })]));

    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); enableDeclarativeCarePushAlerts(); }
    }, [el('span', { text: '\u{1F514} Turn On Instant Zero-SMS Care Alerts' }), el('span', { class: 'dir-arrow', text: '\u2192' })]));

    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openStandaloneCarePageBuilderSheet(); }
    }, [el('span', { text: '\u{1F372} Create Free 14-Day Family Meal Page' }), el('span', { class: 'dir-arrow', text: '\u2192' })]));

    menu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      role: 'menuitem',
      onClick: () => { closeMenus(); openTwoLaneFeedbackSheet({ onOpenDoor: d => openCoreDoor(d) }); }
    }, [el('span', { text: '\u{1F4A1} Suggest an Idea or Report a Snag' }), el('span', { class: 'dir-arrow', text: '\u2192' })]));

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

  if (state.opsEnabled || state.opsSession) {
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
    title: 'Consumer Health & Allergy Privacy Notice',
    subtitle: 'Unbundled, plain-English commitment covering optional allergy, mobility, and recovery signals.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Splice is a local church care porch—not a medical provider or insurer. Sharing allergy, mobility, or recovery notes is 100% optional and governed by separate opt-in consent.' }),
        el('div', { class: 'data-row' }, [el('span', { text: '1. Only What Helps Neighbors Serve Safely: Food allergies, step-free porch notes, and recovery preferences you explicitly confirm.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '2. Unbundled Opt-In Consent: Saving notes on your Care Pass and sharing them with an assigned Care Helper are separate switches you control.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '3. Never Sold, Never Profiled for Ads: Zero advertising pixels, zero data brokers, and zero home GPS pins.' })]),
        el('div', { class: 'data-row' }, [el('span', { text: '4. Clear Anytime: Remove your health or allergy notes anytime in My House → Quiet Hours & Texts.' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

export function openPrivacySheet() {
  const fullControlsHost = el('div', { class: 'data-list' });
  renderAlertsAndBoundariesView(fullControlsHost);
  openSheet({
    title: 'Quiet Hours & Texts',
    subtitle: 'Adjust message categories, quiet hours, rest weeks, health-note clearing, or personal data backup right here.',
    detent: 'full',
    bodyNodes: [
      el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
        el('span', { text: 'Porch Promise: Zero ads, zero data sales, and street addresses automatically erase 7 days after practical help finishes.' })
      ]),
      fullControlsHost
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done \u2713', onClick: () => closeShell(true) })
    ]
  });
}

function renderGuestPorch(container) {
  const tenant = getTenant();
  const cfg = getConfig();
  const embedded = isEmbeddedCareTabMode();
  const guestWindow = getResponseWindow('guest');
  const bootParams = new URLSearchParams(INITIAL_BOOT_SEARCH);
  const visitBoot = (bootParams.get('visit') || '').trim().toLowerCase();
  if (visitBoot === 'friend-offer' || visitBoot === 'connect') {
    if (typeof window !== 'undefined') window._v3061PendingVisit = visitBoot;
  }
  initWaveDOutboxAndContinuity({ visitBoot, renderConnectSheet: renderPewConnectCardSheet });
  registerReadOnlyWebMcpTools();
  if (visitBoot === 'senior-fridge') {
    state.largeSimpleView = true;
    state.easyView = true;
    state.steadyTouch = true;
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-large-simple', 'true');
      document.documentElement.setAttribute('data-easy-view', 'true');
      document.documentElement.setAttribute('data-steady-touch', 'true');
    }
  } else if (visitBoot === 'cooler-return') {
    setTimeout(() => showToast('Loaner Cooler / Gear Return logged — thank you for bringing it back clean! ✓'), 260);
  }
  const entrySource = bootParams.get('source') || (state.entryMode === 'pew' ? 'pew_nfc_qr' : 'web_porch');

  let turnstileToken = '';
  let tsWidgetId = null;

  const RESPONSE_DOORS = [
    { id: 'Save a Seat', title: 'I’m New — Just Saying Hello', sub: 'Meet a friendly face with our 30-Day No-Ask Promise.' },
    { id: 'Request Prayer', title: 'Pray for Me This Week', sub: 'Shared directly with our pastors and prayer team.' },
    { id: 'Follow Jesus / Baptism', title: 'Following Jesus or Baptism', sub: 'Grab an unhurried coffee with a pastor this week.' },
    { id: 'Ask for Help', title: 'Need a Hand This Week', sub: 'Easily get the right help with meals, rides, or everyday support.' },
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
        class: active ? 'profile-tile tile-selected' : 'profile-tile',
        role: 'radio',
        'aria-checked': String(active),
        onClick: () => { selectedIntent = item.id; drawIntentTiles(); }
      }, [
        el('strong', { text: `${active ? '✓ ' : ''}${item.title}` }),
        el('span', { class: 'muted', text: item.sub })
      ]));
    }
  };
  drawIntentTiles();
  const welcomePkgCtl = createGuestWelcomePackageSelector();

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
      if (!welcomePkgCtl.validateDelivery()) return;
      const giftLabel = welcomePkgCtl.buildGiftSummaryString(selectedIntent, noteIn.value.trim());

      if (cfg.practiceMode) {
        showToast(`[Practice Mode] Sunday card tested (${giftLabel}) — follow-up window: ${guestWindow}.`);
        welcomePkgCtl.openPostSubmitKitIfRequested();
        return;
      }
      submitBtn.disabled = true;
      try {
        const res = await apiSubmitGuestRelayWithTurnstile({
          tenantId: tenant.id,
          firstName: nameIn.value.trim(),
          contactChannel: contactIn.value.includes('@') ? 'email' : 'sms',
          contactValue: contactIn.value.trim(),
          source: String(entrySource).slice(0, 32),
          requestedGift: giftLabel.slice(0, 80)
        }, turnstileToken);
        if (res.ok) { showToast(`Thank you! A pastor or welcome host will reach out (${guestWindow}).`); welcomePkgCtl.openPostSubmitKitIfRequested(); }
        else showToast(res.friendlyMessage || 'Could not send right now—please speak with a host at the door.');
      } finally {
        submitBtn.disabled = false;
        turnstileToken = '';
        if (tsWidgetId !== null && window.turnstile) window.turnstile.reset(tsWidgetId);
      }
    }
  });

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
    el('div', { class: 'notice-bar block-gap-sm' }, [
      el('span', { text: 'Walking through something deeply personal and not ready to share your name or phone number? ' }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F512} Private Note to a Pastor (Zero Account)', onClick: () => openPrivatePastorSanctuarySheet() })
    ]),
    welcomePkgCtl.node,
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
            else { setLayer('l1', 'home'); showToast('Tip: Append ?ops=1 in Practice Mode to preview the Pastor & Elder Desk.'); }
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral',
          text: '\u{1F49B} Print / Text 1-Page Pastor Overview',
          onClick: () => openPastorChampionKitSheet()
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
              el('p', { class: 'muted', text: 'Add one custom Navigation link in Publishing pointing to your Care Tab link.' })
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
              el('p', { class: 'muted', text: 'Add a Web Link tab set to "Stay in the app" + read-only calendar sync.' })
            ])
          ])
        ])
      ]),

      el('div', { class: 'card card-harbor' }, [
        el('h3', { text: '2. Five Built-In Pastoral Guardrails' }),
        el('div', { class: 'data-list block-gap-sm' }, [
          el('div', { class: 'data-row' }, [el('span', { text: 'No Unclaimed-Need Sting: Anonymous-until-claimed option + silent 8-hour Care Lead backup alert.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Relationships Over Transactions: Routes to Small Groups & 12-Home Care Teams first before church-wide posts.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Repeat-Request Care: Frequent requests (>2 in 30 days) go quietly to a Care Lead for a personal check-in.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Zero Staff Double Entry: 1-click private Monthly Board Digest + automatic volunteer rest caps.' })]),
          el('div', { class: 'data-row' }, [el('span', { text: 'Privacy Shield: Zero home pins, 7-day street-address auto-purge, and 120-char structured templates.' })])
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

function getSpaceLabel(space) {
  if (space?.id === 'porch') {
    const dna = getChurchDNA();
    if (dna?.polity?.homeSpaceLabel && dna.polity.homeSpaceLabel !== 'Porch') return dna.polity.homeSpaceLabel;
  }
  return t(space.i18nKey, space.label);
}

function getSpacePurpose(space) {
  return t(space.purposeKey, space.purpose);
}

function renderPilotLensRibbon() {
  const ribbon = document.getElementById('practiceRibbon');
  if (!ribbon) return;
  const cfg = getConfig();
  const embedded = isEmbeddedCareTabMode();
  const allowed = Boolean(cfg.practiceMode || state.opsEnabled) && !(embedded && !cfg.practiceMode);
  if (!allowed) {
    ribbon.hidden = true;
    return;
  }
  ribbon.hidden = false;
  clear(ribbon);

  if (state.layer === 'guest' && state.entryMode === 'kiosk') {
    ribbon.appendChild(el('div', { class: 'pilot-lens-capsule-row' }, [
      el('span', { class: 'pilot-lens-status', text: '\u{1F4F1} Fellowship-Hall Shared Tablet Kiosk (20-Sec Idle Auto-Clear \u00B7 Zero Saved History)' }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '\u2190 Exit Kiosk Mode', onClick: () => { state.entryMode = 'standard'; setSpace('porch'); } })
    ]));
    return;
  }
  if (state.layer === 'guest' && state.entryMode === 'pew') {
    ribbon.appendChild(el('div', { class: 'pilot-lens-capsule-row' }, [
      el('span', { class: 'pilot-lens-status', text: '\u{1F4F1} Sunday Pew QR Preview (15-Sec Guest Card \u00B7 30-Day No-Ask Promise)' }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        text: '\u2190 Return to 5-Space Porch',
        onClick: () => {
          state.entryMode = 'standard';
          if (state.pilotPersona === 'pew_guest') state.pilotPersona = 'member';
          setSpace('porch');
        }
      })
    ]));
    return;
  }

  const activePersonaId = state.layer === "guest" ? "pew_guest" : (
    state.layer === "l3" ? "pastor" : (
      state.layer === "l2" ? "care_lead" : (
        state.layer === "l15" ? "helper" : state.pilotPersona
      )
    )
  );
  const activeRoleObj = PILOT_PERSONAS.find(r => r.id === activePersonaId) || PILOT_PERSONAS[0];
  const activeScaleObj = PILOT_SCALE_PRESETS.find(p => p.id === state.pilotScale) || PILOT_SCALE_PRESETS[2];

  ribbon.classList.add('lens-command-strip');
  const lensScaleObj = PILOT_SCALE_PRESETS.find(p => p.id === state.pilotScale) || PILOT_SCALE_PRESETS[1];
  const lensSeen = (() => { try { return localStorage.getItem('splice_v288_lens_seen') === '1'; } catch { return true; } })();

  const switchBtn = el('button', {
    type: 'button',
    class: 'lens-cmd-cta',
    id: 'pilotLensSwitchBtn',
    'aria-expanded': String(!state.pilotLensCollapsed),
    onClick: () => {
      try { localStorage.setItem('splice_v288_lens_seen', '1'); } catch {}
      togglePilotLensCollapsed();
    }
  }, [
    !lensSeen && state.pilotLensCollapsed ? el('span', { class: 'lens-beacon-dot', 'aria-hidden': 'true' }) : null,
    el('span', { text: state.pilotLensCollapsed ? '👁 Switch Role & Size ▾' : 'Done Switching ▴' })
  ].filter(Boolean));

  let isLensMini = false;
  try { isLensMini = localStorage.getItem('splice_r5_lens_mini') === '1'; } catch {}
  const restoreMiniBtn = el('button', {
    type: 'button',
    class: 'r5-lens-mini-pill',
    'aria-label': 'Expand Demo Lens bar',
    text: '\u{1F441} Demo',
    onClick: () => {
      try { localStorage.setItem('splice_r5_lens_mini', '0'); } catch {}
      ribbon.classList.remove('is-r5-mini');
    }
  });
  const hideMiniBtn = el('button', {
    type: 'button',
    class: 'r5-lens-hide-btn',
    title: 'Minimize Demo Lens to corner badge',
    'aria-label': 'Minimize Demo Lens to corner badge',
    text: '\u2212',
    onClick: () => {
      try { localStorage.setItem('splice_r5_lens_mini', '1'); } catch {}
      if (!state.pilotLensCollapsed) togglePilotLensCollapsed();
      ribbon.classList.add('is-r5-mini');
    }
  });
  ribbon.classList.toggle('is-r5-mini', Boolean(isLensMini && state.pilotLensCollapsed));
  ribbon.appendChild(restoreMiniBtn);

  const summaryRow = el('div', { class: 'lens-cmd-bar' }, [
    el('span', {
      class: 'lens-cmd-summary',
      text: (cfg.practiceMode ? 'Demo Lens \u00b7 ' : 'Preview \u00b7 ') + activeRoleObj.label + ' \u00b7 ' + lensScaleObj.shortLabel
    }),
    el('div', { class: 'stack-row' }, [switchBtn, hideMiniBtn])
  ]);
  ribbon.appendChild(summaryRow);

  if (!lensSeen && state.pilotLensCollapsed) {
    ribbon.appendChild(el('div', {
      class: 'lens-nudge-line',
      text: 'Tap "Switch Role & Size" anytime to preview Member, Care Team, or Pastor across 7 church sizes.'
    }));
  }

  if (state.pilotLensCollapsed) return;

  const drawerUtilities = el('div', { class: 'lens-drawer-utilities' }, [
    el('div', { class: 'pilot-lens-actions' }, [
      el('button', {
        type: 'button',
        class: 'pilot-pill',
        text: '🚀 Setup & Import Your Church',
        onClick: () => openSpliceLaunchpadSheet()
      }),
      el('button', {
        type: 'button',
        class: 'pilot-pill',
        title: 'Clear your test member profile, My House answers & drafts while keeping church setup',
        text: '↺ Reset Member',
        onClick: () => {
          resetCurrentMemberProfile({ reopenWelcome: false });
          showToast('Member profile, My House answers & drafts reset (church setup kept) ✓');
        }
      }),
      ...(state.opsEnabled ? [el('button', {
        type: 'button',
        class: 'pilot-pill',
        text: '⚙️ Ops',
        onClick: () => openFounderOps()
      })] : [])
    ])
  ]);

  const storyRow = el('div', { class: 'lens-story-row', role: 'group', 'aria-label': 'One-tap guided previews' }, [
    el('button', {
      type: 'button',
      class: 'pilot-pill',
      text: '1. Member Asks for Help',
      onClick: () => {
        activeForChurchesLanding = false;
        setPilotPersona('member');
        setSpace('porch');
        if (!state.pilotLensCollapsed) togglePilotLensCollapsed();
        showToast('Previewing Member Porch — tap any of the 4 Doors to try a request.');
      }
    }),
    el('button', {
      type: 'button',
      class: 'pilot-pill',
      text: '2. Care Team Desk',
      onClick: () => {
        activeForChurchesLanding = false;
        setPilotPersona('care_lead');
        setSpace('desk', { deskLayer: 'l2' });
        if (!state.pilotLensCollapsed) togglePilotLensCollapsed();
        showToast('Previewing Care Team Desk — see open neighbor needs and coordinate care.');
      }
    }),
    el('button', {
      type: 'button',
      class: 'pilot-pill',
      text: '3. Pastor Monday Brief',
      onClick: () => {
        activeForChurchesLanding = false;
        setPilotPersona('pastor');
        setSpace('desk', { deskLayer: 'l3' });
        if (!state.pilotLensCollapsed) togglePilotLensCollapsed();
        showToast('Previewing Pastor & Leadership Desk — 3-minute pastoral overview.');
      }
    })
  ]);
  ribbon.appendChild(storyRow);
  ribbon.appendChild(drawerUtilities);

  const personaRow = el('div', { class: 'lens-seg-grid lens-seg-5', role: 'group', 'aria-label': 'Preview role or Sunday pew scan' },
    PILOT_PERSONAS.map(role => el("button", {
      type: "button",
      class: "lens-seg-btn" + (activePersonaId === role.id ? " is-active" : ""),
      "aria-pressed": String(activePersonaId === role.id),
      text: role.label,
      onClick: () => {
        activeForChurchesLanding = false;
        setPilotPersona(role.id);
      }
    }))
  );

  const scaleRow = el('div', { class: 'lens-seg-grid lens-seg-7', role: 'group', 'aria-label': 'Church size preset' },
    PILOT_SCALE_PRESETS.map(p => el("button", {
      type: "button",
      class: "lens-seg-btn" + (state.pilotScale === p.id ? " is-active" : ""),
      "aria-pressed": String(state.pilotScale === p.id),
      title: p.badgeLabel,
      text: p.shortLabel,
      onClick: () => {
        const applied = setPilotScale(p.id);
        if (applied) showToast(applied.toast);
      }
    }))
  );

  ribbon.appendChild(el('div', { class: 'lens-capsule-card' }, [
    el('div', { class: 'lens-row-wrap' }, [el('span', { class: 'lens-row-lbl', text: '1. View As:' }), personaRow]),
    el('div', { class: 'lens-row-wrap' }, [el('span', { class: 'lens-row-lbl', text: '2. Church Size:' }), scaleRow])
  ]));
}

function buildPitchInWorkspaceBar() {
  if (state.space !== 'pitchin' || !canAccessHelperTools()) return null;
  const items = [
    { id: 'serve', isL1: true, label: '\u{1F91D} Neighbor Favors' },
    ...LAYERS.l15.tabs.map(tb => ({ id: tb.id, isL1: false, label: tb.icon + ' ' + tb.label }))
  ];
  return el('nav', { class: 'space-subbar block-gap-end', 'aria-label': 'Pitch In & Helper Views' },
    items.map(it => {
      const active = it.isL1 ? (state.layer === 'l1' && state.tab === 'serve') : (state.layer === 'l15' && state.tab === it.id);
      return el("button", {
        type: "button",
        class: "chip-btn chip-compact" + (active ? " is-active" : ""),
        "aria-current": active ? "page" : null,
        text: it.label,
        onClick: () => {
          if (it.isL1) {
            state.pitchInMode = 'serve';
            setLayer('l1', 'serve');
          } else {
            state.pitchInMode = it.id;
            setLayer('l15', it.id);
          }
        }
      });
    })
  );
}

function buildDeskWorkspaceBar() {
  if (state.space !== 'desk' || !canAccessDesk()) return null;
  const hats = getAuthorizedHats();
  const canL2 = hats.includes('l2') || (getConfig().practiceMode && ['care_lead', 'pastor'].includes(state.pilotPersona));
  const canL3 = hats.includes('l3') || (getConfig().practiceMode && state.pilotPersona === 'pastor');
  const activeDeskLayer = (state.layer === 'l2' || state.layer === 'l3') ? state.layer : (canL3 ? 'l3' : 'l2');
  const scaleObj = PILOT_SCALE_PRESETS.find(p => p.id === state.pilotScale) || PILOT_SCALE_PRESETS[1];

  const rows = [];
  if (canL2 && canL3) {
    rows.push(el('div', { class: 'space-subbar-top' }, [
      el('div', { class: 'wp-chip-grid', role: 'group', 'aria-label': 'Desk role lens' }, [
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (activeDeskLayer === 'l2' ? ' is-active' : ''),
          text: '\u{1F6A8} ' + getTerm('careTeam', 'Care Team') + ' Desk',
          onClick: () => setSpace('desk', { deskLayer: 'l2' })
        }),
        el('button', {
          type: 'button',
          class: 'chip-btn chip-compact' + (activeDeskLayer === 'l3' ? ' is-active' : ''),
          text: '\u{1F9ED} ' + getTerm('pastor', 'Pastor') + ' & Elders Desk',
          onClick: () => setSpace('desk', { deskLayer: 'l3' })
        })
      ]),
      el('span', { class: 'badge badge-harbor', text: scaleObj.badgeLabel })
    ]));
  }

  const deskTabs = LAYERS[activeDeskLayer].tabs;
  rows.push(el('div', { class: 'wp-chip-grid', role: 'tablist', 'aria-label': 'Desk sections' },
    deskTabs.map(tb => {
      const active = state.layer === activeDeskLayer && state.tab === tb.id;
      return el("button", {
        type: "button",
        role: "tab",
        "aria-selected": String(active),
        class: "chip-btn chip-compact" + (active ? " is-active" : ""),
        text: tb.icon + " " + tb.label,
        onClick: () => setLayer(activeDeskLayer, tb.id)
      });
    })
  ));

  return el('section', { class: 'card card-spaced space-desk-bar', 'data-desk-role': state.layer === 'l2' ? 'care' : 'pastor' }, rows);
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

function buildEmbedTopPillNav() {
  const nav = el('nav', { class: 'embed-top-nav', 'aria-label': 'Care Tab Spaces' });
  for (const sp of getVisibleUnifiedSpaces()) {
    const current = sp.id === state.space ? 'page' : null;
    const label = getSpaceLabel(sp);
    nav.appendChild(el('button', {
      type: 'button',
      class: 'embed-pill-btn',
      'aria-current': current,
      onClick: () => {
        activeForChurchesLanding = false;
        setSpace(sp.id);
      }
    }, [
      iconEl(({ porch: 'porch', pitchin: 'pitchin', together: 'together', mypass: 'myhouse', desk: 'desk' }[sp.id] || 'porch'), { size: 18, className: 'embed-nav-ico' }),
      el('span', { text: label })
    ]));
  }
  return nav;
}

/**
 * Portrait-First Mobile Section Jump-Chip Strip (< 960px)
 * Surfaces 100% of the section jump-anchors & sub-views from `buildDesktopRail`
 * on portrait phones so rotating between portrait and landscape never hides navigation.
 */
function buildMobileSectionJumpBar(activeTabId) {
  const nestedSections = getNestedSectionsForLayer(state.layer);
  const sectionMeta = nestedSections.find(s => s.tabId === activeTabId);
  const anchors = sectionMeta?.anchors || [];
  if (!anchors.length || (state.layer === "l1" && ["serve", "gather", "mycare"].includes(activeTabId))) return null;

  const makeJumpAction = anchor => () => {
    activeForChurchesLanding = false;
    if (anchor.door) {
      setLayer('l1', 'home');
      openCoreDoor(anchor.door);
      return;
    }
    if (anchor.sub && state.layer === 'l1') {
      activeRailSubByTab[activeTabId] = anchor.sub;
      activeRailAnchorId = '';
      setTab(activeTabId);
      setLayer1SubView(activeTabId, anchor.sub);
      scrollToWorkspaceTop({ smooth: !prefersReducedMotion() });
      return;
    }
    activeRailAnchorId = anchor.id || '';
    requestAnimationFrame(() => scrollToSectionAnchor(anchor.id, anchor.matchText || anchor.label));
  };

  const maxPrimary = anchors.length <= 4 ? 4 : 3;
  const primaryAnchors = anchors.slice(0, maxPrimary);
  const overflowAnchors = anchors.slice(maxPrimary);

  const bar = el('nav', {
    class: 'mobile-jump-strip',
    'aria-label': 'Jump to section on this screen'
  });

  const row = el('div', { class: 'mobile-jump-grid' });
  for (const anchor of primaryAnchors) {
    const isSubActive = anchor.sub
      ? activeRailSubByTab[activeTabId] === anchor.sub
      : Boolean(activeRailAnchorId && activeRailAnchorId === anchor.id);
    row.appendChild(el('button', {
      type: 'button',
      class: 'mobile-jump-chip' + (isSubActive ? ' is-active' : ''),
      'aria-current': isSubActive ? 'location' : null,
      text: anchor.label,
      onClick: makeJumpAction(anchor)
    }));
  }

  const moreDetails = el('details', { class: 'mobile-jump-more' });
  moreDetails.addEventListener('toggle', () => {
    if (!moreDetails.open) return;
    const r = moreDetails.getBoundingClientRect();
    moreDetails.dataset.align = (r.left < window.innerWidth * 0.5) ? 'start' : 'end';
  });
  moreDetails.appendChild(el('summary', { class: 'mobile-jump-chip mobile-jump-chip-util', text: 'More \u25BE' }));
  const moreMenu = el('div', { class: 'mobile-jump-popover' });
  for (const anchor of overflowAnchors) {
    moreMenu.appendChild(el('button', {
      type: 'button',
      class: 'menu-item',
      text: anchor.label,
      onClick: () => { moreDetails.open = false; makeJumpAction(anchor)(); }
    }));
  }
  moreMenu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    text: '✨ Guided Tours',
    onClick: () => { moreDetails.open = false; startRoleSpotlightTour(state.layer); }
  }));
  moreMenu.appendChild(el('button', {
    type: 'button',
    class: 'menu-item',
    text: '\u{1F4D8} Field Guides',
    onClick: () => { moreDetails.open = false; openFieldManualHub('All'); }
  }));
  moreDetails.appendChild(moreMenu);
  row.appendChild(moreDetails);
  bar.appendChild(row);
  return bar;
}

function buildDesktopRail(layerDef, activeTabId) {
  const visibleSpaces = getVisibleUnifiedSpaces();
  const rail = el('nav', { class: 'desktop-rail', 'aria-label': 'Workspace Menu' }, [
    el('div', { class: 'stack-row' }, [
      el('strong', { text: (() => { const d = getChurchDNA(); return d.posture === 'stealth' ? 'Community Hub' : `One ${d.polity.homeSpaceLabel}`; })() }),
      el('span', { class: 'badge badge-harbor', text: visibleSpaces.length + ' Spaces' })
    ])
  ]);

  const nestedSections = getNestedSectionsForLayer(state.layer);
  const activeSectionMeta = nestedSections.find(s => s.tabId === activeTabId);

  for (const sp of visibleSpaces) {
    const isCurrent = sp.id === state.space && !activeForChurchesLanding;
    const label = getSpaceLabel(sp);

    rail.appendChild(el('button', {
      type: 'button',
      class: 'desktop-rail-btn',
      'aria-current': isCurrent ? 'page' : null,
      onClick: () => {
        activeForChurchesLanding = false;
        activeRailAnchorId = '';
        setSpace(sp.id);
        if (sp.id === 'porch') {
          setLayer('l1', 'home');
          scrollToWorkspaceTop({ smooth: !prefersReducedMotion() });
        }
      }
    }, [
      el('span', { class: 'dock-icon', 'aria-hidden': 'true' }, [iconEl(({ porch: 'porch', pitchin: 'pitchin', together: 'together', mypass: 'myhouse', desk: 'desk' }[sp.id] || 'porch'), { size: 20, className: 'dock-svg-ico' })]), el('span', { class: 'dock-label', text: label })
    ]));

    if (isCurrent && activeSectionMeta?.anchors?.length) {
      const subList = el('div', { class: 'rail-sub-list' });
      for (const anchor of activeSectionMeta.anchors) {
        const isSubActive = anchor.sub
          ? activeRailSubByTab[activeTabId] === anchor.sub
          : Boolean(activeRailAnchorId && activeRailAnchorId === anchor.id);

        subList.appendChild(el('button', {
          type: 'button',
          class: 'rail-sub-btn',
          'aria-current': isSubActive ? 'location' : null,
          text: anchor.label,
          onClick: () => {
            activeForChurchesLanding = false;
            if (anchor.door) {
              setSpace('porch');
              openCoreDoor(anchor.door);
              return;
            }
            if (anchor.sub && state.layer === 'l1') {
              activeRailSubByTab[activeTabId] = anchor.sub;
              activeRailAnchorId = anchor.id || '';
              setTab(activeTabId);
              setLayer1SubView(activeTabId, anchor.sub, { forceNotify: true });
              scrollToWorkspaceTop({ smooth: !prefersReducedMotion() });
              if (anchor.id) requestAnimationFrame(() => scrollToSectionAnchor(anchor.id, anchor.label || ''));
              return;
            }
            activeRailAnchorId = anchor.id || '';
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
    el('span', { text: '\u{1F50D}', 'aria-hidden': 'true' }),
    el('span', { text: 'Find Anything (Ctrl+K)' })
  ]));

  rail.appendChild(el('button', {
    type: 'button',
    class: 'desktop-rail-btn',
    onClick: () => startRoleSpotlightTour(state.layer)
  }, [
    el('span', { text: '\u2728', 'aria-hidden': 'true' }),
    el('span', { text: 'Guided Tours & Tutorial' })
  ]));

  rail.appendChild(el('button', {
    type: 'button',
    class: 'desktop-rail-btn',
    onClick: () => openFieldManualHub('All')
  }, [
    el('span', { text: '\u{1F4D8}', 'aria-hidden': 'true' }),
    el('span', { text: 'Field Manual (10 Guides)' })
  ]));

  return rail;
}

function paintActiveView({ preserveScroll = false } = {}) {
  syncDaypartAtmosphere();
  syncEmbedAttributes();
  setSteadyTouchEnabled(Boolean(state.steadyTouch || state.easyView));
  ensureQuickThemeToggleBtn();
  syncHeaderInstallButton();
  renderPilotLensRibbon();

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
  const pilotRibbonVisible = !document.getElementById('practiceRibbon')?.hidden;
  if (roleBtn) roleBtn.hidden = pilotRibbonVisible || getAuthorizedHats().length <= 1;

  const desktopTabs = document.getElementById('desktopTabs');
  const mobileDock = document.getElementById('mobileDock');
  if (desktopTabs) clear(desktopTabs);
  if (mobileDock) clear(mobileDock);

  const showNav = state.layer !== 'guest' && !activeForChurchesLanding;
  if (mobileDock) {
    mobileDock.hidden = !showNav || embedded;
  }

  const visibleSpaces = getVisibleUnifiedSpaces();
  if (showNav && !embedded && mobileDock && desktopTabs) {
    mobileDock.dataset.spaceCount = String(visibleSpaces.length);
    for (const sp of visibleSpaces) {
      const current = sp.id === state.space ? 'page' : null;
      const label = getSpaceLabel(sp);
      desktopTabs.appendChild(el('button', {
        type: 'button',
        class: 'tab-btn',
        'aria-current': current,
        onClick: () => { activeForChurchesLanding = false; setSpace(sp.id); }
      }, [iconEl(({ porch: 'porch', pitchin: 'pitchin', together: 'together', mypass: 'myhouse', desk: 'desk' }[sp.id] || 'porch'), { size: 18, className: 'tab-nav-ico' }), el('span', { text: label })]));
      mobileDock.appendChild(el('button', {
        type: 'button',
        class: 'dock-btn',
        'aria-current': current,
        onClick: () => {
          if (sp.id === state.space && !activeForChurchesLanding) {
            scrollToWorkspaceTop({ smooth: !prefersReducedMotion() });
            triggerTactileHaptic('light');
            return;
          }
          activeForChurchesLanding = false;
          setSpace(sp.id);
        }
      }, [el('span', { text: sp.icon, 'aria-hidden': 'true' }), el('span', { text: label })]));
    }
  }

  const main = document.getElementById('mainView');
  if (!main) return;

  const savedScrollY = window.scrollY;
  const layerContent = el('div', { id: 'layerContent' });
  const showGreeting = !activeForChurchesLanding && state.layer === 'l1' && tabDef.id === 'home';

  const activeSpaceObj = UNIFIED_SPACES.find(s => s.id === state.space) || UNIFIED_SPACES[0];
  const headingTitle = activeForChurchesLanding
    ? 'Splice\u2122 Church Care Tab Overview'
    : (state.layer === 'guest' ? tabDef.label : (state.space === 'desk' ? (getSpaceLabel(activeSpaceObj) + ' \u00B7 ' + tabDef.label) : getSpaceLabel(activeSpaceObj)));
  const headingPurpose = activeForChurchesLanding
    ? 'How Splice coexists inside your existing church app with zero second database and transparent ministry pricing.'
    : (state.layer === 'guest' ? tabDef.purpose : getSpacePurpose(activeSpaceObj));

  const contentCol = el('div', { class: 'workspace-main-col' }, [
    embedded && showNav ? buildEmbedTopPillNav() : null,
    buildEmbedHelperInstallBanner(),
    el('section', { class: 'purpose-header' }, [
      showGreeting ? el('span', { class: 'greeting-kicker', text: getTimeOfDayGreeting() + ' \u00B7 ' + tenant.name }) : null,
      el('h1', { text: headingTitle }),
      el('p', { text: headingPurpose })
    ]),
    (!activeForChurchesLanding && document.getElementById('publicLandingOverview')?.hidden !== false) ? renderColdVisitorDemoStrip(null || document.body, {
      onOpenForPastors: () => { activeForChurchesLanding = true; paintActiveView({ preserveScroll: false }); scrollToWorkspaceTop({ smooth: false }); },
      onOpenDoor: d => openCoreDoor(d)
    }) : null,
    buildCircadianVigilStrip(),
    buildLowOverwhelmBanner(),
    showNav ? buildDeskWorkspaceBar() : null,
    showNav ? buildPitchInWorkspaceBar() : null,
    (showNav && !state.lowOverwhelm) ? buildMobileSectionJumpBar(tabDef.id) : null,
    layerContent
  ].filter(Boolean));

  const rootMount = showNav
    ? el('div', { class: 'desktop-rail-active' }, [
        buildDesktopRail(layerDef, tabDef.id),
        contentCol
      ])
    : contentCol;

  main.replaceChildren(rootMount);

  const bootQ = new URLSearchParams(INITIAL_BOOT_SEARCH || "");
  const welcomeRx = !window.__spliceZeroShellDismissed ? (bootQ.get("welcome_rx") || "") : "";
  const extCareId = !window.__spliceZeroShellDismissed ? (bootQ.get("carepage") || bootQ.get("table") || "") : "";
  if (welcomeRx && bootQ.get("shell") !== "full") {
    renderClinicSchoolWelcomeView(layerContent, {
      onExploreFullPorch: () => { window.__spliceZeroShellDismissed = true; paintActiveView(); }
    });
  } else if (extCareId && bootQ.get("shell") !== "full") {
    renderZeroShellExternalClaimView(layerContent, {
      kind: bootQ.get("table") ? "table" : "carepage",
      targetId: extCareId,
      onExitToFullPorch: () => { window.__spliceZeroShellDismissed = true; paintActiveView(); }
    });
  } else if (activeForChurchesLanding) renderForChurchesLanding(layerContent);
  else if (state.layer === 'guest' && state.entryMode === 'kiosk') renderFellowshipKioskView(layerContent);
  else if (state.layer === 'guest') renderGuestPorch(layerContent);
  else if (state.layer === 'l1') renderLayer1(layerContent, tabDef.id);
  else if (state.layer === 'l15') renderLayer15(layerContent, tabDef.id);
  else if (state.layer === 'l2') renderLayer2(layerContent, tabDef.id);
  else if (state.layer === 'l3') renderLayer3(layerContent, tabDef.id);

  if (state.lowOverwhelm && !activeForChurchesLanding && state.layer !== 'guest') {
    applyLowOverwhelmProgressiveFocus(layerContent);
  }

  if (!document.getElementById('appearanceMenu')?.hidden) renderAppearanceMenu();
  if (!document.getElementById('roleHatMenu')?.hidden) renderRoleMenu();
  if (!document.getElementById('avatarMenu')?.hidden) renderAvatarMenu();
  updateAmbientSyncPill();
  updateLeaderUrgentBadge();

  if (preserveScroll) {
    window.scrollTo({ top: savedScrollY, behavior: 'auto' });
    requestAnimationFrame(() => {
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
  const params = new URLSearchParams(window.location.search || INITIAL_BOOT_SEARCH);
  const door = params.get('door');
  const carepage = params.get('carepage');
  const careTideToken = params.get('care_tide');
  const goSlug = params.get('go');
  const inviteCode = params.get('invite');
  const inviteRole = params.get('invite_role');
  const expWindow = params.get('exp') || '7d';
  const mapArea = params.get('area');
  const mapLat = params.get('lat');
  const mapLng = params.get('lng');
  const sourceParam = params.get('source');
  const forChurches = params.get('for-churches') === '1';
  const churchMirror = params.get('church');

  if (sourceParam) {
    state.entrySource = String(sourceParam).slice(0, 32);
  }

  if (churchMirror) {
    const mirrorName = params.get('name') || churchMirror.replace(new RegExp('^https?://', 'i'), '').replace(new RegExp('^www\.', 'i'), '').split('/')[0];
    const mirrorCity = params.get('city') || '';
    const mirrorSt = params.get('st') || '';
    const mirrorFrom = params.get('from') || 'member';
    const mirrorPledge = params.get('pledge') === '1';
    const websiteUrl = churchMirror.includes('.') ? (churchMirror.startsWith('http') ? churchMirror : ('https://' + churchMirror)) : '';
    try {
      applyImportedChurchProfile({
        churchName: mirrorName,
        city: mirrorCity,
        stateCode: mirrorSt,
        websiteUrl
      }, websiteUrl);
    } catch { /* ignore */ }
    paintActiveView({ preserveScroll: false });
    openPastorQuietPreviewSheet({
      churchName: mirrorName,
      fromRole: mirrorFrom,
      hasPledge: mirrorPledge,
      shareUrl: typeof window !== 'undefined' ? window.location.href : ''
    });
    return;
  }

  if (forChurches && !isEmbeddedCareTabMode()) {
    activeForChurchesLanding = true;
    paintActiveView({ preserveScroll: false });
    return;
  }

  if (inviteRole) {
    try {
      if (window.history?.replaceState) {
        const clean = new URLSearchParams(window.location.search);
        clean.delete('invite_role');
        clean.delete('exp');
        const qs = clean.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
      }
    } catch { /* ignore */ }
    openSelfAcceptRoleInviteSheet(inviteRole, expWindow);
    return;
  }

  if (inviteCode) {
    openJoinChurchSheet(inviteCode);
    return;
  }

  const claimFavorToken = params.get('claim_favor');
  if (claimFavorToken) {
    openTwoTapClaimSheet(claimFavorToken);
    return;
  }

  if (params.get('share_target') === '1' || params.get('shared_text') || params.get('shared_title')) {
    const stTitle = params.get('shared_title') || '';
    const stText = params.get('shared_text') || '';
    const stUrl = params.get('shared_url') || '';
    try {
      if (window.history?.replaceState) {
        const clean = new URLSearchParams(window.location.search);
        ['share_target', 'shared_title', 'shared_text', 'shared_url'].forEach(k => clean.delete(k));
        const qs = clean.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
      }
    } catch {}
    openShareTargetIntakeSheet({ title: stTitle, text: stText, url: stUrl });
    return;
  }

  if (mapArea || (mapLat && mapLng)) {
    state.mapFocusTarget = {
      area: mapArea || '',
      lat: mapLat ? Number(mapLat) : null,
      lng: mapLng ? Number(mapLng) : null
    };
    if (getAuthorizedHats().includes('l3')) {
      setLayer('l3', 'mission');
    }
    document.dispatchEvent(new CustomEvent('splice:map-focus', { detail: state.mapFocusTarget }));
    return;
  }

  if (door && ['help', 'prayer', 'pastor', 'crisis'].includes(door)) {
    setLayer('l1', 'home');
    openCoreDoor(door);
  } else if (careTideToken) {
    openStandaloneCarePageByToken(careTideToken);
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
    if (!e.target.closest('.menu-anchor') && !e.target.closest('.shell-panel')) closeMenus();
    return;
  }
  const action = btn.dataset.action;
  if (action === 'toggle-theme-direct') {
    closeMenus();
    const next = state.theme === 'dark' ? 'daylight' : 'dark';
    setTheme(next);
    ensureQuickThemeToggleBtn();
    showToast(next === 'dark' ? 'Warm Evening dark mode active.' : 'Warm Daylight mode active.');
  } else if (action === 'open-install-guide') {
    closeMenus();
    openInstallGuideSheet();
  } else if (action === 'open-palette') {
    closeMenus();
    openQuickJumpPalette();
  } else if (action === 'open-sync-status') {
    closeMenus();
    openSyncStatusSheet();
  } else if (action === 'open-privacy-notice') {
    closeMenus();
    openPrivacySheet();
  } else if (action === 'open-church-provisioner') {
    closeMenus();
    openSelfServeChurchProvisionerSheet();
  } else if (action === 'open-champion-kit') {
    closeMenus();
    openPastorChampionKitSheet({ onOpenForPastors: () => { activeForChurchesLanding = true; paintActiveView({ preserveScroll: false }); scrollToWorkspaceTop({ smooth: false }); } });
  } else if (action === 'open-feedback-box') {
    closeMenus();
    openTwoLaneFeedbackSheet({ onOpenDoor: d => openCoreDoor(d) });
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
    e.stopPropagation();
    const m = document.getElementById('appearanceMenu');
    if (!m) return;
    const willOpen = Boolean(m.hidden);
    closeMenus();
    if (willOpen) {
      if (typeof renderAppearanceMenu === 'function') renderAppearanceMenu();
      m.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }
  } else if (action === 'toggle-hat-menu') {
    e.stopPropagation();
    const m = document.getElementById('roleHatMenu');
    if (!m) return;
    const willOpen = Boolean(m.hidden);
    closeMenus();
    if (willOpen) {
      if (typeof renderRoleMenu === 'function') renderRoleMenu();
      m.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }
  } else if (action === 'toggle-avatar-menu') {
    e.stopPropagation();
    const m = document.getElementById('avatarMenu');
    if (!m) return;
    const willOpen = Boolean(m.hidden);
    closeMenus();
    if (willOpen) {
      if (typeof renderAvatarMenu === 'function') renderAvatarMenu();
      m.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
    }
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

export function openKeyboardShortcutsSheet() {
  const shortcuts = [
    ['Ctrl/Cmd + K  or  /', 'Find Anything / Quick Jump'],
    ['1 \u2013 5', 'Switch directly to Unified Spaces 1\u20135 (Porch \u00B7 Pitch In \u00B7 Together \u00B7 My House \u00B7 Desk)'],
    ['N', 'Open Practical Help (Member) or Active Triage (Leaders)'],
    ['T', 'Toggle Warm Daylight / Evening Dark theme'],
    ['?', 'Open this Keyboard Shortcut Cheat-Sheet'],
    ['Esc', 'Close open menu, spotlight tour, or sheet']
  ];
  openSheet({
    title: 'Desktop Keyboard Shortcuts',
    subtitle: 'Zero-mouse navigation across your church Care Porch & Shepherd Desk.',
    drawer: false,
    detent: 'peek',
    bodyNodes: [
      el('div', { class: 'kbd-shortcut-grid' }, shortcuts.map(([keys, desc]) =>
        el('div', { class: 'data-row' }, [
          el('span', { text: desc }),
          el('kbd', { class: 'plus-code-pill', text: keys })
        ])
      ))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Got It', onClick: () => closeShell(true) })
    ]
  });
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (!state.calmMode) openQuickJumpPalette();
    return;
  }
  if (e.key === 'Escape') {
    closeMenus();
    dismissIosSharePointer();
    closeShell(false);
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || state.calmMode) return;
  if (!getDeviceProfile().isDesktop) return;
  if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;

  if (e.key === '/' && !isShellOpen()) {
    e.preventDefault();
    openQuickJumpPalette();
  } else if (e.key === '?') {
    e.preventDefault();
    openKeyboardShortcutsSheet();
  } else if (/^[1-5]$/.test(e.key) && !isShellOpen() && state.layer !== 'guest') {
    const spaces = getVisibleUnifiedSpaces();
    const targetSpace = spaces[Number(e.key) - 1];
    if (targetSpace) { activeForChurchesLanding = false; setSpace(targetSpace.id); }
  } else if (e.key.toLowerCase() === 't' && !isShellOpen()) {
    const next = state.theme === 'dark' ? 'daylight' : 'dark';
    setTheme(next);
    ensureQuickThemeToggleBtn();
    showToast(next === 'dark' ? 'Warm Evening dark mode active.' : 'Warm Daylight mode active.');
  } else if (e.key.toLowerCase() === 'n' && !isShellOpen()) {
    if (state.layer === 'l1') openCoreDoor('help');
    else if (state.layer === 'l2') setTab('active');
    else if (state.layer === 'l3') setTab('overview');
  }
});

window.addEventListener('scroll', () => {
  const hdr = document.getElementById('appHeader');
  if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 8);
}, { passive: true });

window.addEventListener('online', () => {
  setSyncStatus('ready');
  updateAmbientSyncPill();
  showToast('Back online — everything is up to date.');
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
    setLayer1SubView(e.detail.tab, e.detail.sub, { silent: true });
    if (state.layer !== 'l1' || state.tab !== e.detail.tab) {
      setLayer('l1', e.detail.tab);
    } else {
      paintActiveView({ preserveScroll: false });
      scrollToWorkspaceTop({ smooth: false });
    }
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

['church_profile_changed', 'member_assets_changed', 'sanctuary_lock_toggled', 'my_care_updated'].forEach(evt => {
  onBus(evt, () => {
    if (typeof renderActiveView === 'function') renderActiveView();
  });
});

function showUpdateBanner(worker) {
  waitingSw = worker;
  const banner = document.getElementById('updateBanner');
  if (banner) banner.hidden = false;
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(toTrustedScriptUrl('/sw.js'), { updateViaCache: 'none' }).then(reg => {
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

    // Guarded SW upgrade reload is handled exclusively by Wave 0 (reloadArmed + splice_sw_reloaded_ver) so first-visit clients.claim() never reloads the page.
  });
}

initResilienceV289();
subscribe(renderActiveView);
document.documentElement.dataset.meUnified = 'true';
initAdaptiveDeviceEngine();
initFocusNotObscuredGuard();
(() => {
  const q = new URLSearchParams(INITIAL_BOOT_SEARCH || window.location.search || '');
  const syncLandingOverview = () => {
    const band = document.getElementById('publicLandingOverview');
    const showBtn = document.getElementById('showOverviewFooterBtn');
    if (!band || band.dataset.userOpened === 'true') return;
    const bootCfg = typeof getConfig === 'function' ? getConfig() : null;
    const hasImportedChurch = Boolean(bootCfg && (bootCfg.churchNameOverride || bootCfg.churchWebsiteUrl || bootCfg.websiteUrl || bootCfg.websiteImportedAt));
    if (hasImportedChurch || q.has('ops') || q.has('embed') || q.has('mode') || q.has('door') || q.has('go') || q.has('church') || q.has('tenant')) {
      band.hidden = true;
      if (showBtn) showBtn.hidden = false;
    }
  };
  const showBtnEl = document.getElementById('showOverviewFooterBtn');
  if (showBtnEl && !showBtnEl.dataset.boundOverviewFlag) {
    showBtnEl.dataset.boundOverviewFlag = 'true';
    showBtnEl.addEventListener('click', () => {
      const band = document.getElementById('publicLandingOverview');
      if (band) band.dataset.userOpened = 'true';
    });
  }
  syncLandingOverview();
  subscribe(syncLandingOverview);
})();
initVisualViewportEngine();
initGlobalTactileHaptics();
initTouchRowSwipeAccelerator();
initBiologicalTouchPhysics();
initWave0MobileMeAndSafeSwReload();
subscribeDeviceProfile(() => paintActiveView({ preserveScroll: true }));
initLongPressCardGuides();
initOfflineQueueSync();

(async () => {
  syncDaypartAtmosphere();
  syncEmbedAttributes();
  await initStateAsync();
  hydrateDynamicTenantFromEdge(state.tenantId);
  await initI18n();
  // Ensure deep-link flags (?invite_role=, ?door=, ?carepage=, ?for-churches=1) bypass Welcome Curtain
  const bootParams = new URLSearchParams(INITIAL_BOOT_SEARCH);
  if (bootParams.get('church') || bootParams.get('invite_role') || bootParams.get('invite') || bootParams.get('care_tide') || bootParams.get('for-churches') === '1' || bootParams.get('claim_favor') || bootParams.get('share_target') === '1' || bootParams.get('shared_text') || bootParams.get('shared_title') || bootParams.get('door') || bootParams.get('carepage') || bootParams.get('welcome_rx') || bootParams.get('kiosk') === '1' || bootParams.get('go')) {
  state.bypassWelcome = true;
}
  renderActiveView();
  runInitialDeepLink();
  if (bootParams.get("practice_dryrun") === "1") {
    showToast("2-Phone Dry Run Active \u2014 submit 1 practice request to watch it land on Care Desk (zero real texts).");
  }
  const boardLens = bootParams.get("board_lens");
  if (boardLens === "treasurer") {
    setPilotPersona("care_lead");
    setSpace("desk", { deskLayer: "l2" });
    setTab("carefund");
    setTimeout(() => openRegisteredGuiTileById("l2-vault"), 120);
  } else if (boardLens === "security") {
    setPilotPersona("pastor");
    setSpace("desk", { deskLayer: "l3" });
    setTab("board");
    setTimeout(() => openRegisteredGuiTileById("l3-tile-trust-billing"), 120);
  } else if (boardLens === "pastor") {
    setPilotPersona("pastor");
    setSpace("desk", { deskLayer: "l3" });
    setTab("overview");
  }
  if (!isEmbeddedCareTabMode()) {
    maybeShowWelcomeCurtain();
  }
  for (const pType of ['recipes', 'compliance', 'onet', 'taxonomy']) {
    const cachedEnv = idbGet('splice_wt_pack_' + pType, null);
    if (cachedEnv) applySignedWatchtowerEnvelope(cachedEnv);
  }
  loadActionRecipesV21().catch(() => {});
  loadSignalTaxonomyV22().catch(() => {});
  if (navigator.onLine !== false) {
    let lastWtSync = 0;
    try { lastWtSync = Number(localStorage.getItem('splice_wt_sync_at') || '0'); } catch { /* ignore */ }
    if (Date.now() - lastWtSync > 6 * 60 * 60 * 1000) {
      try { localStorage.setItem('splice_wt_sync_at', String(Date.now())); } catch { /* ignore */ }
      for (const pType of ['recipes', 'compliance', 'taxonomy']) {
        apiFetchLatestSignedPack(pType).then(res => {
          if (res.ok && res.data?.hasSignedOverride && res.data?.signatureValid && res.data?.envelope) {
            idbSet('splice_wt_pack_' + pType, res.data.envelope);
            applySignedWatchtowerEnvelope(res.data.envelope);
          }
        }).catch(() => {});
      }
    }
  }
  apiGetConfig(getTenant().id).then(res => {
    const tid = getTenant().id;
    const isDemo = ['westbridge', 'grace', 'meadowbrook', 'harbor'].includes(tid);
    const isUnregistered = !isDemo && ((!res.ok && res.status === 404) || (res.ok && res.data?.registered === false));
    if (isUnregistered) {
      updateTenantConfig({
        practiceMode: true,
        churchNameOverride: 'Splice Preview (Unlisted Church Link)',
        cityOverride: ''
      });
      return;
    }
    if (res.ok && res.data?.config) {
      const normCfg = { ...res.data.config };
      if (normCfg.churchName && !normCfg.churchNameOverride) normCfg.churchNameOverride = String(normCfg.churchName).trim();
      if (normCfg.city && !normCfg.cityOverride) normCfg.cityOverride = String(normCfg.city).trim();
      updateTenantConfig(normCfg);
    }
  });
})();
// ===== v22.1.0 WAVE 0: MOBILE ME BOTTOM SHEET, GUARDED SW UPGRADE, iOS HANDOFF & LAUNCH QUEUE =====
// avatarMenuNodeRef & restoreAvatarMenuHome hoisted above closeMenus()

document.addEventListener('splice:shell-closed', restoreAvatarMenuHome);

export function openMobileMeBottomSheet() {
  const menu = avatarMenuNodeRef || document.getElementById('avatarMenu');
  const btn = document.getElementById('avatarBtn');
  if (!menu) return;
  avatarMenuNodeRef = menu;
  if (!avatarMenuOriginalParent && menu.parentElement) avatarMenuOriginalParent = menu.parentElement;
  restoreAvatarMenuHome();
  closeMenus();
  renderAvatarMenu();
  menu.hidden = false;
  menu.classList.add("me-sheet-hosted");
  if (btn) btn.setAttribute("aria-expanded", "true");
  openSheet({
    title: 'Menu, Display & Privacy',
    subtitle: 'Adjust text size, daylight/evening theme, quiet week, or account settings.',
    detent: 'full',
    drawer: false,
    bodyNodes: [menu],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close Menu', onClick: () => closeShell(true) })
    ]
  });
}

export function openIosPassHandoffSheet() {
  const codeIn = el('input', { class: 'input', type: 'text', inputmode: 'numeric', maxlength: '6', placeholder: 'Enter 6-digit code from Safari…', 'aria-label': '6-digit transfer code' });
  const codeOut = el('div', { class: 'notice-bar notice-emerald', hidden: true });
  openSheet({
    title: 'Carry Your Pass to Your Home-Screen Icon',
    subtitle: 'iPhones keep Safari and Home-Screen icons in separate pockets. Generate a 10-minute code in Safari, then enter it after opening your new Home-Screen icon.',
    detent: 'peek',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '1. Generate 6-Digit Transfer Code (In Safari)',
          onClick: async () => {
            const packet = { profile: state.profile, journal: idbGet("splice_v22_porch_journal", null) };
            const res = await apiCreatePorchHandoff({ tenantId: getTenant().id, packet }).catch(() => ({ ok: false }));
            if (res.ok && res.data?.code) {
              codeOut.textContent = `Your 10-minute code: ${res.data.code} — open Splice from your Home Screen and enter it below.`;
              codeOut.hidden = false;
            } else {
              try {
                await navigator.clipboard.writeText(JSON.stringify(packet));
                showToast("Offline backup copied to clipboard — paste inside your Home-Screen app.");
              } catch { showToast("Connect briefly to generate a 6-digit code, or use Save Backup Copy."); }
            }
          }
        }),
        codeOut,
        el('div', { class: 'field' }, [el('label', { text: '2. Redeem Code (Inside Home-Screen App)' }), codeIn]),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor btn-sm',
          text: 'Restore My House ✓',
          onClick: async () => {
            const c = codeIn.value.trim();
            if (!/^[0-9]{6}$/.test(c)) { showToast("Enter all 6 digits."); return; }
            const res = await apiRedeemPorchHandoff(getTenant().id, c);
            if (!res.ok || !res.data?.packet) { showToast("Code expired or not found."); return; }
            if (res.data.packet.profile) { Object.assign(state.profile, res.data.packet.profile); }
            if (res.data.packet.journal) { idbSet("splice_v22_porch_journal", res.data.packet.journal); }
            closeShell(true);
            paintActiveView({ preserveScroll: true });
            showToast("Household Pass restored ✓");
          }
        })
      ])
    ]
  });
}

function initWave0MobileMeAndSafeSwReload() {
  const avatarBtn = document.getElementById('avatarBtn');
  if (avatarBtn && !avatarBtn.dataset.wave0SheetWired) {
    avatarBtn.dataset.wave0SheetWired = "1";
    avatarBtn.addEventListener('click', e => {
      if (!getDeviceProfile().isPhone) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (isShellOpen() && document.getElementById("avatarMenu")?.classList.contains("me-sheet-hosted")) {
        closeShell(true);
      } else {
        openMobileMeBottomSheet();
      }
    }, true);
  }

  if ('serviceWorker' in navigator) {
    let reloadArmed = false;
    const triggerUpgradeWhenIdle = worker => {
      if (!worker) return;
      const isBusy = () => isShellOpen() || Boolean(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
      const fire = () => {
        if (isBusy()) return false;
        reloadArmed = true;
        try { worker.postMessage({ type: 'SKIP_WAITING' }); worker.postMessage({ type: 'SPLICE_SKIP_WAITING' }); } catch {}
        return true;
      };
      if (!fire()) {
        const retry = () => { if (fire()) { document.removeEventListener("splice:shell-closed", retry); document.removeEventListener("focusout", retry); } };
        document.addEventListener("splice:shell-closed", retry);
        document.addEventListener("focusout", retry);
      }
    };
    navigator.serviceWorker.getRegistration().then(reg => {
      if (!reg) return;
      if (reg.waiting && navigator.serviceWorker.controller) triggerUpgradeWhenIdle(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const inst = reg.installing;
        if (!inst) return;
        inst.addEventListener('statechange', () => {
          if (inst.state === 'installed' && navigator.serviceWorker.controller) triggerUpgradeWhenIdle(inst);
        });
      });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!reloadArmed) return;
      reloadArmed = false;
      try {
        if (sessionStorage.getItem("splice_sw_reloaded_ver") === "25.6.8") return;
        sessionStorage.setItem("splice_sw_reloaded_ver", "25.6.8");
      } catch {}
      window.location.reload();
    });
  }

  if ('launchQueue' in window && typeof window.launchQueue?.setConsumer === 'function') {
    window.launchQueue.setConsumer(params => {
      if (!params?.targetURL) return;
      try {
        const u = new URL(params.targetURL);
        const go = String(u.searchParams.get("go") || "").trim().toLowerCase();
        const mappedGo = LEGACY_ROUTE_MAP[go];
        if (mappedGo) { activeForChurchesLanding = false; setLayer(mappedGo.layer, mappedGo.tab); if (mappedGo.sub && mappedGo.layer === "l1") setLayer1SubView(mappedGo.tab, mappedGo.sub); }
        else if (u.searchParams.get("door") === "help") { openCoreDoor("help"); }
      } catch {}
    });
  }
}

// ===== v22.2.1 WAVE 1 (CHUNK W1-2): ESCAPE HATCH, TWO-TIER SAFE UNDO, VIGIL STRIP & ONE-STEP FOCUS =====
function buildCircadianVigilStrip() {
  if (activeForChurchesLanding || state.layer !== 'l1' || state.space !== 'porch' || !isVigilPacingActive()) return null;
  return el('section', { class: 'notice-bar vigil-strip block-gap-end', role: 'region', 'aria-label': 'Late-night quiet support' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        el('strong', { text: '\u{1F56F}\uFE0F Quiet Night Watch (10:30 PM \u2013 5:30 AM)' }),
        el('p', { class: 'muted', text: 'Screen glare is softened for late-night reading. If tonight feels heavy, calm help is one tap away.' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Private Pastor Note', onClick: () => openCoreDoor('pastor') }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: (() => { const c = getChurchDNA().civic; return `${c.crisisLine.split(' ')[0]} & Urgent Guides`; })(), onClick: () => openCoreDoor('crisis') }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Bright Daylight',
          onClick: () => {
            const prev = state.vigilOverride;
            setVigilOverride('off');
            recordReversibleAction({ id: 'pref_vigil_override', label: 'Switched to Bright Daylight', onUndo: () => setVigilOverride(prev) });
            showToast('Standard daylight view active.');
          }
        })
      ])
    ])
  ]);
}

function buildLowOverwhelmBanner() {
  if (!state.lowOverwhelm || activeForChurchesLanding || state.layer === 'guest') return null;
  return el('div', { class: 'notice-bar notice-emerald block-gap-end' }, [
    el('div', { class: 'wp-hero-top' }, [
      el('span', { text: '\u{1F33F} One-Step Focus is active \u2014 extra sections are tucked neatly at the bottom so you can take one thing at a time.' }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Show Full View',
        onClick: () => {
          toggleLowOverwhelm();
          showToast('Full screen view restored.');
        }
      })
    ])
  ]);
}

function applyLowOverwhelmProgressiveFocus(layerContent) {
  if (!layerContent || !layerContent.children || layerContent.querySelector(".gui-tile-grid")) return;
  const kids = Array.from(layerContent.children).filter(n => !n.hidden);
  // Keep primary top action zone visible (max 2 top blocks); tuck remaining cards inside an accessible progressive drawer
  if (kids.length <= 2) return;
  const extraNodes = kids.slice(2);
  const drawer = el('details', { class: 'card card-spaced low-overwhelm-drawer' }, [
    el('summary', { class: 'low-overwhelm-summary', text: 'Show ' + extraNodes.length + ' More Section(s) on This Page \u25BE' }),
    el('div', { class: 'data-list block-gap-sm' }, extraNodes)
  ]);
  layerContent.appendChild(drawer);
}

export function openRecentUndoDrawerSheet() {
  const listHost = el('div', { class: 'data-list' });
  const drawRows = () => {
    clear(listHost);
    const items = getReversibleActions();
    if (!items.length) {
      listHost.appendChild(el('p', { class: 'muted', text: 'No recent changes waiting to undo in this session.' }));
      return;
    }
    for (const item of items) {
      const minsAgo = Math.max(0, Math.round((Date.now() - item.createdAt) / 60000));
      const ageText = minsAgo === 0 ? 'Just now' : (minsAgo + 'm ago');
      listHost.appendChild(el('div', { class: 'data-row wp-check-row' }, [
        el('div', {}, [
          el('strong', { text: item.label }),
          el('p', { class: 'muted', text: (item.detail ? item.detail + ' \u00B7 ' : '') + ageText })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: 'Undo \u21A9',
          onClick: () => {
            const res = undoReversibleAction(item.id);
            if (res.ok) {
              showToast('Undid: ' + res.label);
              drawRows();
              paintActiveView({ preserveScroll: true });
            }
          }
        })
      ]));
    }
  };
  drawRows();

  openSheet({
    title: 'Recent Changes & Safe Undo',
    subtitle: 'Reverse recent taps from the last 30 minutes. Private pastoral or urgent requests are never logged here and clear automatically on Quick Exit.',
    detent: 'peek',
    drawer: false,
    bodyNodes: [listHost],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close List', onClick: () => closeShell(true) })
    ]
  });
}

export function openCalmEscapeHatchSheet() {
  const tenant = getTenant();
  const careLeadTerm = getTerm("careLead", "Care Lead");
  const hasRealPhone = !isPlaceholderPhone(tenant.carePhone);
  const cleanDigits = String(tenant.carePhone || "").replace(/[^\d+]/g, "");

  const noteIn = el('textarea', {
    class: 'textarea',
    rows: '2',
    maxlength: '160',
    placeholder: 'Optional: Say or type 1 short line (e.g., "Please call me today — Sarah 612-...")',
    'aria-label': 'Short voice or callback note'
  });

  const startTenSecVoice = () => {
    const SR = (typeof navigator === "undefined" || !navigator.webdriver) && typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SR) {
      showToast('Voice mic unavailable in this browser \u2014 type a short line or tap Request Callback below.');
      noteIn.focus();
      return;
    }
    try {
      const rec = new SR();
      rec.lang = 'en-US';
      rec.interimResults = false;
      showToast('Listening for up to 10 seconds\u2026 speak naturally.');
      const stopTimer = window.setTimeout(() => { try { rec.stop(); } catch {} }, 10000);
      rec.onresult = ev => {
        window.clearTimeout(stopTimer);
        const spoken = ev.results?.[0]?.[0]?.transcript || '';
        if (spoken) noteIn.value = (noteIn.value ? noteIn.value + " " : "") + spoken.slice(0, 150);
      };
      rec.onerror = () => { window.clearTimeout(stopTimer); noteIn.focus(); };
      rec.start();
    } catch { noteIn.focus(); }
  };

  openSheet({
    title: 'Skip the Screen \u2014 Talk With a Real Person',
    subtitle: 'No multi-step forms needed. Speak a 10-second note, ask for a personal phone call, or dial directly.',
    detent: 'full',
    drawer: false,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '\u{1F399}\uFE0F Speak 10-Second Note', onClick: startTenSecVoice }),
          hasRealPhone
            ? el('a', { href: 'tel:' + cleanDigits, class: 'btn btn-amber btn-sm', text: '\u{1F4DE} Call ' + tenant.name + ' Desk' })
            : null,
          el('a', { href: 'tel:988', class: 'btn btn-neutral btn-sm', text: '988 Lifeline' }),
          el('a', { href: 'tel:911', class: 'btn btn-rose btn-sm', text: '911' })
        ]),
        noteIn,
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: '\u{1F4DE} Have a ' + careLeadTerm + ' Call Me Today \u2713',
          onClick: () => {
            const msg = noteIn.value.trim();
            pushCareQueueItem({
              label: 'Direct Callback Request' + (msg ? (' \u2014 ' + msg.slice(0, 120)) : ' (Skip-Forms Lifeline)'),
              tier: careLeadTerm + ' Personal Callback',
              category: 'help'
            });
            closeShell(true);
            showToast('Callback requested \u2014 your ' + careLeadTerm + ' has your note.');
          }
        })
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

document.addEventListener('splice:steady-touch-auto', () => {
  if (!state.steadyTouch) {
    state.steadyTouch = true;
    showToast('Steady-Touch Assist enabled (+10px button cushion).');
  }
});

document.addEventListener('splice:rage-tap-detected', () => {
  if (state.calmMode || isShellOpen()) return;
  openCalmEscapeHatchSheet();
});

document.addEventListener('splice:member-profile-reset', () => {
  setSteadyTouchEnabled(false);
  closeMenus();
});

document.addEventListener('splice:undo-stack-changed', () => {
  const m = document.getElementById('avatarMenu');
  if (m && !m.hidden) renderAvatarMenu();
});
document.addEventListener('splice:map-focus', e => {
  const area = e?.detail?.area || "";
  requestAnimationFrame(() => {
    scrollToSectionAnchor('l3-map-canvas', area || 'Community Map');
  });
});

// ===== v24.0.0 WAVE 1: LIVE SPLIT-STAGE SCENARIO DRIVER, TEXTAREA AUTO-GROW FALLBACK & NAVIGATION API MODAL GUARD =====
if (typeof window !== "undefined") {
  window.addEventListener("splice:walkthrough-scene", ev => {
    const step = Number(ev?.detail?.step || 0);
    const cfg = getConfig();
    if (!cfg.practiceMode && !state.opsEnabled) return;
    activeForChurchesLanding = false;
    if (step === 0) {
      setPilotPersona("member");
      setSpace("porch");
    } else if (step === 1) {
      setPilotPersona("member");
      setSpace("together");
    } else if (step === 2) {
      setPilotPersona("member");
      setSpace("pitchin");
    } else if (step === 3) {
      setPilotPersona("pastor");
      setSpace("desk", { deskLayer: "l3", deskTab: "overview" });
    }
  });

  // Progressive auto-grow fallback for Samsung Internet & pre-26.2 iOS where CSS field-sizing: content is unsupported
  const supportsFieldSizing = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
  if (!supportsFieldSizing && typeof document !== "undefined") {
    document.addEventListener("input", ev => {
      const ta = ev.target;
      if (!ta || ta.tagName !== "TEXTAREA") return;
      const rows = Math.min(10, Math.max(3, String(ta.value || "").split("\n").length + Math.floor(String(ta.value || "").length / 58)));
      ta.setAttribute("rows", String(rows));
    });
  }

  // Baseline 2026 Navigation API modal back-swipe guard (scoped strictly to open sheets so ?embed=1 parent history is untouched)
  if (window.navigation && typeof window.navigation.addEventListener === "function") {
    window.navigation.addEventListener("navigate", navEv => {
      if (navEv.navigationType === "traverse" && navEv.cancelable && isShellOpen()) {
        navEv.preventDefault();
        closeShell(false);
      } else {
    window.addEventListener("hashchange", () => {
      if (isShellOpen()) closeShell(false);
    });
  }
    });
  }
}

// ===== v24.0.3 WAVE 4: SINGLE-USE VENDOR VERIFY & PWA SHARE-TARGET BOOT HANDLER =====
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    const bp = new URLSearchParams(INITIAL_BOOT_SEARCH || window.location.search || "");
    const peaceBoot = bp.get("peace_status");
    if (peaceBoot) setTimeout(() => showToast("Quiet Green Peace-of-Mind Status: Morning rhythm active today \u2713"), 200);
    const qbBoot = bp.get("quarterback");
    if (qbBoot) setTimeout(() => showToast("Crisis Quarterback 14-day family co-pilot view active \u2713"), 220);
    const vvTok = bp.get("vendor_verify");
    if (vvTok) {
      setTimeout(() => { openVendorBillConfirmPortalSheet(vvTok); }, 180);
    }
    if (bp.get("share_target") === "1") {
      const sharedBlob = [bp.get("shared_title"), bp.get("shared_text"), bp.get("shared_url")].filter(Boolean).join(" \u00B7 ").slice(0, 160);
      if (sharedBlob) {
        setTimeout(() => {
          pushCareQueueItem({ label: "Shared Into Splice: " + sharedBlob, tier: "Porch Draft", category: "help" });
          showToast("Drafted shared note onto your Care Porch \u2713");
        }, 200);
      }
    }
  });
}

// ===== v24.1.0 BUILD A: HESITATION CALLBACK, ?rescue=1 SELF-HEAL, LIVE LANGUAGE SYNC & COARSE KEYBOARD DOCK GUARD =====
const __spliceBuildAWired = true;
registerHesitationCallbackHandler(({ name, phone }) => {
  pushCareQueueItem({ label: `1-Tap Callback Requested: ${name} (${phone}) — "Hard to put into words"`, tier: "Care Lead Personal Call", category: "care" });
});

if (typeof window !== "undefined") {
  const curParams = new URLSearchParams(window.location.search || "");
  if (curParams.get("rescue") === "1") {
    (async () => {
      try {
        await fetch("/api/rescue").catch(() => {});
        if ("serviceWorker" in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations();
          await Promise.all(regs.map(r => r.unregister()));
        }
        if ("caches" in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
      } catch {}
      window.location.replace("/?rescued=1");
    })();
  }
  if (curParams.get("rescued") === "1") {
    window.addEventListener("load", () => {
      showToast("App refreshed cleanly \u2713");
      try { window.history.replaceState(null, "", window.location.pathname); } catch {}
    });
  }
  if (curParams.get("autoprint") === "1") {
    window.addEventListener("load", () => setTimeout(() => window.print(), 350));
  }
  // Coarse-pointer virtual-keyboard dock guard (WCAG 2.4.11 Focus Not Obscured)
  if (window.visualViewport) {
    const syncKb = () => {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const activeTag = document.activeElement?.tagName || "";
      const textFocused = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
      const shrunk = (window.innerHeight - window.visualViewport.height) > 110;
      document.documentElement.classList.toggle("keyboard-open", Boolean(isCoarse && textFocused && shrunk));
    };
    window.visualViewport.addEventListener("resize", syncKb);
    document.addEventListener("focusin", syncKb);
    document.addEventListener("focusout", () => setTimeout(syncKb, 80));
  }
  // Ensure language changes load locale dictionary & update RTL/LTR immediately
  let _lastLang = state.lang || "en";
  subscribe(() => {
    const nextLang = state.lang || "en";
    if (nextLang !== _lastLang) {
      _lastLang = nextLang;
      applyDocumentLanguageAttributes(nextLang);
      loadLocaleDictionary(nextLang).then(() => { refreshActiveLanguagePhraseMap(nextLang); paintActiveView({ preserveScroll: true }); });
    }
  });
}

initBuildDClientCapabilities();

// ===== v24.5.0: PRACTICE RIBBON RESET ACTION & SPA SCREEN-READER WORKSPACE ANNOUNCER =====
if (typeof document !== "undefined") {
  document.addEventListener("click", ev => {
    const btn = ev.target?.closest?.("[data-action='open-reset-sheet']");
    if (btn) { ev.preventDefault(); openResetAndBlankTemplateSheet(); }
    const lpBtn = ev.target?.closest?.("[data-action='open-splice-launchpad']");
    if (lpBtn) { ev.preventDefault(); openSpliceLaunchpadSheet(); }
    const lgBtn = ev.target?.closest?.("[data-action='open-lang-picker']");
    if (lgBtn) { ev.preventDefault(); openHeaderLanguagePickerSheet({ onPicked: () => paintActiveView({ preserveScroll: true }) }); }
    const qeBtn = ev.target?.closest?.("[data-action='quick-exit-safe']");
    if (qeBtn) { ev.preventDefault(); triggerImmediateSafeQuickExit(); }
  });
  let _lastAnnouncedRoute = "";
  subscribe(() => {
    const routeSig = `${state.space}:${state.layer}:${state.tab}`;
    if (routeSig !== _lastAnnouncedRoute) {
      _lastAnnouncedRoute = routeSig;
      stopSpeakingSafely();
      const spObj = UNIFIED_SPACES.find(s => s.id === state.space);
      if (spObj) announce(`${spObj.label} workspace ready`);
    }
  });
}

// ===== v25.0-A: FLOATING THUMB-ZONE [↑ TOP · ☰ SWITCH · 🚨 988] PILL =====
if (typeof window !== "undefined") {
  window.addEventListener("DOMContentLoaded", () => {
    mountFloatingQuickNavPill({ onOpenCrisisDoor: () => openCoreDoor("crisis"), onOpenSafetyCard: () => openChurchSafetyCompanionCard() });
  });
}

// Splice™ v26.0 — Optional Zero-PII Long Animation Frames (LoAF) Diagnostic Observer (Gate 83)
try {
  if (typeof PerformanceObserver === 'function' &&
      Array.isArray(PerformanceObserver.supportedEntryTypes) &&
      PerformanceObserver.supportedEntryTypes.includes('long-animation-frame')) {
    const loafObserver = new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (entry.duration >= 50) {
          globalThis.__spliceLoafSlowFrames = (globalThis.__spliceLoafSlowFrames || 0) + 1;
        }
      }
    });
    loafObserver.observe({ type: 'long-animation-frame', buffered: true });
  }
} catch { /* unsupported browser */ }

// === v29.2.1 Gate 22 Event Listeners & Gate 4 Responsive Header Lang Sync (Splice Launchpad) ===
if (typeof window !== 'undefined' && !window.__spliceV2921Wired) {
  window.__spliceV2921Wired = true;
  const syncHeaderLangVisibility = () => {
    const lb = document.getElementById('headerLangBtn');
    if (lb) lb.hidden = window.innerWidth <= 680;
  };
  syncHeaderLangVisibility();
  window.addEventListener('resize', syncHeaderLangVisibility, { passive: true });
  window.addEventListener('splice:role-revoked', () => {
    try {
      sessionStorage.removeItem('splice_leader_verified');
      sessionStorage.removeItem('splice_leader_role');
    } catch {}
    showToast('Leader session refreshed — please sign in again for Desk tools.');
    paintActiveView({ preserveScroll: true });
  });
  window.addEventListener('splice:cross-tab-sync', () => {
    paintActiveView({ preserveScroll: true });
  });
  window.addEventListener('splice:v285-refresh', () => {
    paintActiveView({ preserveScroll: true });
  });
}

// ===== v30.7.0 WAVE 2: FRONT-DOOR ?preview= EPHEMERAL CHURCH SANDBOX & LOCAL-211 HYDRATOR =====
async function hydrateLocal211ResourcesForChurch(zip, stateCode, city) {
  try {
    if (!zip && !stateCode) return;
    const q = new URLSearchParams();
    if (zip) q.set("zip", String(zip).slice(0, 5));
    if (stateCode) q.set("state", String(stateCode).slice(0, 2));
    if (city) q.set("city", String(city).slice(0, 48));
    const resp = await fetch("/api/local-resources?" + q.toString(), { method: "GET" });
    if (!resp.ok) return;
    const j = await resp.json().catch(() => null);
    if (j?.ok && Array.isArray(j.resources) && j.resources.length) {
      sessionStorage.setItem("splice_v307_hydrated_211", JSON.stringify(j.resources));
    }
  } catch { /* offline safe */ }
}

async function launchEphemeralChurchPreview(rawInput) {
  const cleaned = String(rawInput || "").trim();
  if (!cleaned) { showToast("Enter your church website first (e.g., gracechurch.org)."); return; }
  const normUrl = /^https?:\/\//i.test(cleaned) ? cleaned : ("https://" + cleaned);
  let host = "";
  try { host = new URL(normUrl).hostname.replace(/^www\./i, ""); if (!host.includes(".")) throw new Error("bad"); }
  catch { showToast("Please enter a valid church website address (e.g., trinityag.org)."); return; }

  showToast("Building live preview for " + host + "\u2026");
  let crawled = null;
  try {
    const res = await apiCrawlChurchWebsite(normUrl);
    if (res?.ok && res.data) crawled = res.data;
  } catch { /* offline fallback below */ }

  const guessedName = host.split(".")[0].replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const profileData = crawled || { churchName: guessedName, websiteUrl: normUrl };
  try { sessionStorage.setItem("splice_ephemeral_preview", JSON.stringify({ host, churchName: profileData.churchName || guessedName })); } catch {}
  applyImportedChurchProfile(profileData, normUrl);
  hydrateLocal211ResourcesForChurch(profileData.zipCode || "", profileData.stateCode || "", profileData.city || "");
  const seoBand = document.getElementById("publicLandingOverview");
  if (seoBand) seoBand.hidden = true;
  const showBtn = document.getElementById("showOverviewFooterBtn");
  if (showBtn) showBtn.hidden = false;
  state.bypassWelcome = true;
  setSpace("porch");
  mountEphemeralPreviewBanner(profileData.churchName || guessedName, host);
  showToast("Live preview ready for " + (profileData.churchName || guessedName) + " (temporary sandbox) \u2713");
}

function mountEphemeralPreviewBanner(churchName, host) {
  if (typeof document === "undefined") return;
  const existing = document.getElementById("v307EphemeralPreviewBanner");
  if (existing) existing.remove();
  const main = document.getElementById("mainView");
  if (!main) return;
  const bar = el("div", { id: "v307EphemeralPreviewBanner", class: "card card-emerald card-spaced ephemeral-preview-bar" }, [
    el("div", { class: "wp-hero-top" }, [
      el("div", {}, [
        el("span", { class: "badge badge-emerald", text: "Live Personalized Preview" }),
        el("strong", { text: " " + churchName + " (" + host + ")" }),
        el("p", { class: "muted", text: "Temporary browser sandbox \u2014 zero cloud writes until you click Keep This Workspace." })
      ]),
      el("div", { class: "stack-row" }, [
        el("button", { type: "button", class: "btn btn-amber btn-sm", text: "Keep This Workspace \u2192", onClick: () => openSelfServeChurchProvisionerSheet() }),
        el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "Exit Preview", onClick: () => { try { sessionStorage.removeItem("splice_ephemeral_preview"); } catch {} bar.remove(); showToast("Exited temporary church preview."); } })
      ])
    ])
  ]);
  main.prepend(bar);
}

if (typeof document !== "undefined") {
  document.addEventListener("submit", ev => {
    const form = ev.target?.closest?.("#frontDoorPreviewForm");
    if (!form) return;
    ev.preventDefault();
    const inp = document.getElementById("frontDoorPreviewUrl");
    launchEphemeralChurchPreview(inp?.value || "");
  });
  try {
    const pUrl = new URLSearchParams(window.location.search || "").get("preview");
    if (pUrl) { setTimeout(() => launchEphemeralChurchPreview(pUrl), 180); }
  } catch {}
}
