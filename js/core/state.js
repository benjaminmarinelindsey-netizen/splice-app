import { initStorageIdb, setStorageScope, idbClearScope } from './storage-idb.js';

export const SPLICE_VERSION = 19.8;
const STORAGE_KEY = 'splice_state_v19';
const LEGACY_KEYS = ['splice_v18_state', 'splice_state_v18', 'splice_v18'];

export const AREA_LABELS = ['Neighborhood', 'Local Area', 'Campus'];

export const THEME_MODES = ['daylight', 'dark', 'contrast'];
export const FONT_SCALES = [100, 120, 140];
export const ACCENT_PRESETS = ['evergreen', 'navy', 'amber', 'terracotta', 'sage'];

export const LEGACY_GO_ALIASES = {
  'open-table': 'shared-table',
  'open-tables': 'shared-table',
  shape: 'strengths-interests',
  'smart-tribes': 'about-church'
};

export const RESPONSE_OPTIONS = {
  crisis: [
    { value: '15 min', label: '15–30 minutes (Strongly Recommended)' },
    { value: '1 hr', label: 'Within 1 hour' },
    { value: 'next_morning', label: '911 / 988 First + Next-Morning Care Desk' }
  ],
  pastor: [
    { value: '4 hrs', label: 'Within 4 hours (Strongly Recommended)' },
    { value: 'Same day', label: 'Same-day callback' },
    { value: '24 hrs', label: 'Within 24 hours' }
  ],
  help: [
    { value: '12 hrs', label: 'Within 12 hours' },
    { value: '24 hrs', label: 'Within 24 hours (Strongly Recommended)' },
    { value: '48 hrs', label: 'Within 48 hours' }
  ],
  guest: [
    { value: '24 hrs', label: 'Within 24 hours' },
    { value: '48 hrs', label: 'Within 48 hours (Strongly Recommended)' },
    { value: '72 hrs', label: 'Within 72 hours' }
  ]
};

const TAB_ALIASES = {
  snapshot: 'overview',
  reach: 'mission',
  configure: 'setup',
  partners: 'carefund'
};

export const LAYERS = {
  guest: {
    id: 'guest',
    label: 'Guest Welcome',
    tabs: [
      { id: 'welcome', icon: '👋', label: 'Welcome', purpose: 'Say hello, request prayer, or save a seat — no account required.' }
    ]
  },
  l1: {
    id: 'l1',
    label: 'Member',
    tabs: [
      { id: 'home', icon: '🏠', label: 'Home', purpose: 'Ask for help, request prayer, speak privately with a pastor, or check this week at church.' },
      { id: 'serve', icon: '🤝', label: 'Serve', purpose: 'Cover an open need, browse member services, borrow gear, or ask a neighbor pro.' },
      { id: 'gather', icon: '🍽', label: 'Gather', purpose: 'Coordinate Family Care Pages, host or join a Shared Table, explore Small Groups, or pray together.' },
      { id: 'mycare', icon: '💛', label: 'My Care', purpose: 'Set your care pace, update your Care & Serve Card, explore My Strengths & Interests, or send thanks.' }
    ]
  },
  l15: {
    id: 'l15',
    label: 'Care Helper',
    tabs: [
      { id: 'queue', icon: '🗓', label: 'Ongoing Check-Ins', purpose: 'Your 2 starter households, ongoing 30–365 day check-ins, and coach support.' },
      { id: 'kit', icon: '📋', label: 'Field Kit', purpose: 'Printable Pocket Visit Card, 7-Step High-Risk Card, Care Fund Step 1, and private Soul-Care.' },
      { id: 'residency', icon: '🌱', label: 'Residency', purpose: '4-stage 90-day mentored onboarding path and Observed-Visit Ready Checklist.' },
      { id: 'academy', icon: '🎓', label: 'Academy', purpose: 'Short practical care drills covering listening posture, boundaries, and crisis handoff.' }
    ]
  },
  l2: {
    id: 'l2',
    label: 'Care Team',
    tabs: [
      { id: 'active', icon: '🚨', label: 'Needs Attention Now', purpose: 'Live care requests, Weekend Quick Help, Peer Care triage, and helper continuity cues.' },
      { id: 'carefund', icon: '💛', label: 'Care Fund & 211', purpose: 'Closed-loop electronic business vouchers, 50-state 2026 IRS W-9 checks, and live 211 referral status.' },
      { id: 'drift', icon: '🧭', label: 'Check-Ins & Drift', purpose: 'Shepherd’s Watch 3-stage drift check-ins and Care Helper continuity updates.' },
      { id: 'fieldops', icon: '📘', label: 'Field Ops & How-Tos', purpose: 'Weekend & Team Coverage, 6 Day-Of Field Boards, Private School Bridge, Restoration Roadmap, and Field Manual.' }
    ]
  },
  l3: {
    id: 'l3',
    label: 'Pastor & Elders',
    tabs: [
      { id: 'overview', icon: '📊', label: 'Pastor Home', purpose: 'Weekly care pace, Pastor Load Guard, Mission Partners, and Shepherd’s Watch summary.' },
      { id: 'mission', icon: '🗺', label: 'Community Map', purpose: 'Privacy-shielded Community Map, local landmarks, neighborhood needs, Area Scouts, and 3-Wave Relief.' },
      { id: 'outreach', icon: '🌍', label: 'Outreach & Comms', purpose: 'Synced calendar, Print Pack, Lobby Kiosk, Outreach Planner, Regional Network, and Civic Impact.' },
      { id: 'setup', icon: '⚙', label: 'Church Setup', purpose: 'About Our Church, Pastor Delegation, Capability Studio, Church App Connections, and Keys & Trust.' }
    ]
  }
};

const TENANT_CATALOG = {
  westbridge: {
    id: 'westbridge',
    slug: 'westbridge',
    name: 'Westbridge Church',
    city: 'St. Michael, MN',
    stateCode: 'MN',
    timezone: 'America/Chicago',
    carePhone: '(763) 555-0190'
  },
  grace: {
    id: 'grace',
    slug: 'grace',
    name: 'Grace Community (Demo)',
    city: 'Rogers, MN',
    stateCode: 'MN',
    timezone: 'America/Chicago',
    carePhone: '(763) 555-0142'
  }
};

function detectLocalTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago';
  } catch {
    return 'America/Chicago';
  }
}

function defaultConfig() {
  return {
    welcomeLine: 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.',
    areaLabel: 'Neighborhood',
    stateCodeOverride: 'MN',
    campusStateCodes: { main: 'MN' },
    timezone: 'America/Chicago',
    practiceMode: true,
    coreCareStart: true,
    accentPreset: 'evergreen',
    porchPhoto: null,
    bivocationalMode: false,
    resilienceHubOpen: false,
    auracastChannels: [],
    mediaEdgeCaptionsEnabled: false,
    calendarIcsUrl: '',
    syncedEvents: [],
    hnoaVerified: false,
    motorizedGearAllowed: false,
    mentoringInsuranceChecked: false,
    prayerModerationMode: 'queue',
    carePhoneOverride: '',
    turnstileSiteKey: '',
    enabledLanguages: ['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh'],
    terminologyOverrides: {},
    pastorDelegations: {
      careQueue: false,
      careFund: false,
      driftWatch: false,
      teamCoverage: false,
      prayerWall: false,
      outreach: false
    },
    responseWindows: {
      crisis: '15 min',
      pastor: '4 hrs',
      help: '24 hrs',
      guest: '48 hrs'
    },
    reportingPolicy: {
      statuteRef: 'Reporting inside Splice never replaces or delays your right or legal duty to contact 911, Police, or County Child/Adult Protection immediately.'
    },
    modules: {
      meals: true,
      rides: true,
      yard: true,
      gear: true,
      ask_pro: true,
      tables: true,
      pods: true
    },
    playbookCapabilities: {
      disabledLadders: [],
      disabledOptionsByLadder: {},
      partnerRedirects: {
        rides: 'Dial 211 or contact Wright County Trailblazer Transit (888-743-3828) for accessible local rides.',
        finance: 'Dial 211 or reach Wright County Community Action (320-963-6500) for energy and housing bridges.',
        fixes: 'For licensed electrical, plumbing, or furnace emergencies, contact a licensed local tradesperson or call 211.'
      }
    }
  };
}

function defaultProfile() {
  return {
    monthlyCap: 2,
    sabbathDay: 'Sunday',
    openDays: ['Sat'],
    blockoutDates: '',
    householdSyncMode: 'Serve Together',
    porchNotes: '',
    workCorridor: '',
    timezone: detectLocalTimezone(),
    alertDiet: 'weekly',
    maxRoutineNudgesPerWeek: 2,
    personalQuietWindow: { enabled: true, startHour: 20, endHour: 9 },
    smsOptOuts: { global: false, emergency: false, care: false, digest: false, shifts: false },
    smsConsentCategories: {
      events_tables: true,
      serving_shifts: true,
      weather_urgent: true
    },
    seasonOffUntil: '',
    consentHealthSave: false,
    consentHealthShare: false,
    hasLocalKeyHolder: false,
    pinchHitterOptIn: false,
    rotatingShifts: false,
    missionPacks: { meals: true, yard: true, hospitality: false, rides: false },
    spokenLanguages: ['English'],
    languageLevels: { English: 'fluent' },
    conversationalAsl: false,
    canTranslate: false,
    communityBridges: [],
    gateObserverRoles: [],
    customGifts: [],
    keepSeparateHashes: [],
    clearances: {
      backgroundChecked: false,
      verifiedByChurch: '',
      verifiedAt: '',
      expiresAt: '',
      tier: 'general'
    },
    goodMorningTap: {
      enabled: false,
      disclaimerAccepted: false,
      windowHour: 9,
      buddies: [],
      pausedUntil: ''
    },
    industry: '',
    skills: [],
    certifications: [],
    mentorShadowOpen: false,
    shedItems: [],
    businessOwner: false,
    motelOwner: false,
    shortTermHospitalityRoom: false,
    accreditedHostHomeInterest: false,
    donatedCrisisRelief: false,
    fairChanceHiring: false,
    careerCoaching: false,
    learningTracks: [],
    learningStyle: 'Shadow a mentor on a real shift',
    valleys: {},
    storyShield: false,
    lowEnergyDay: false,
    freezerFull: false,
    familyStatusCode: 'WBG-4821',
    outOfTownFamilyEnabled: false,
    servedTimestamps: []
  };
}

const DEFAULT_TEAM_KEYS = [
  { id: 'tk1', name: 'Pastor Eli', roleKey: 'ordained_pastor', status: 'Active', dualApproved: true, updatedAt: '2026-11-15' },
  { id: 'tk2', name: 'Sarah M.', roleKey: 'care_team', status: 'Active', dualApproved: true, updatedAt: '2026-11-20' },
  { id: 'tk3', name: 'Mark D.', roleKey: 'care_helper', status: 'Active', dualApproved: false, updatedAt: '2026-11-24' },
  { id: 'tk4', name: 'Rachel K.', roleKey: 'ops_admin', status: 'Active', dualApproved: true, updatedAt: '2026-11-28' }
];

function createDemoCollections() {
  return {
    myUpcoming: [
      { id: 'u1', type: 'serve', title: 'Porch Meal Drop — Peterson Family', when: 'Thu · 5:00–6:00 PM', daysOut: 2, status: 'active' },
      { id: 'u2', type: 'table', title: 'Friday Porch Chili & Firepit', when: 'Fri · 6:00 PM', daysOut: 4, status: 'active' },
      { id: 'u3', type: 'serve', title: 'Care Closet Check-In', when: 'Next Tue · 10:00 AM', daysOut: 10, status: 'active' }
    ],
    careQueue: [
      { id: 'q1', label: 'Meal Support — Post-Surgery Recovery', tier: 'Care Team', category: 'meals', status: 'open', waitingMins: 14, isProxy: false, proxyConsented: true },
      { id: 'q2', label: 'Quiet Check-In — Family Stress', tier: 'Care Team Warm Check-In', category: 'crisis', status: 'open', waitingMins: 28, isProxy: true, proxyConsented: false }
    ],
    valleyBridgeQueue: [
      { id: 'vb1', valleyLabel: 'First Responder Critical-Incident Stress', safeWindow: 'Weekday mornings (Text first)', status: 'triage', createdAt: 'Today' }
    ],
    impactLog: [
      { id: 'imp1', date: 'This Week', title: 'Porch Meal Drop — Peterson Family', summary: 'Covered first night home from hospital — no extra needs flagged.', concern: false }
    ],
    teamKeys: DEFAULT_TEAM_KEYS.map(k => ({ ...k })),
    auditLog: [
      { id: 'aud1', date: '2026-12-01', actor: 'Senior Pastor', action: 'Verified Ordained Pastor Clergy Lock (Dual-Leader Approved)' }
    ]
  };
}

function createEmptyLiveCollections() {
  return {
    myUpcoming: [],
    careQueue: [],
    valleyBridgeQueue: [],
    impactLog: [],
    teamKeys: [],
    auditLog: []
  };
}

const demoCollections = createDemoCollections();
const liveCollectionsByTenant = {
  westbridge: createEmptyLiveCollections()
};

function getLiveCollections(tid = state.tenantId) {
  if (!liveCollectionsByTenant[tid]) {
    liveCollectionsByTenant[tid] = createEmptyLiveCollections();
  }
  return liveCollectionsByTenant[tid];
}

export const state = {
  version: SPLICE_VERSION,
  tenantId: 'westbridge',
  campusId: 'main',
  memberHash: 'member_local',
  sessionVersion: 1,
  layer: 'l1',
  tab: 'home',
  lang: 'en',
  theme: 'daylight',
  fontScale: 100,
  easyView: false,
  calmDisplay: false,
  lowSignal: false,
  quietWeek: false,
  responderQr: false,
  horizonDays: 7,
  calmMode: false,
  opsEnabled: false,
  entryMode: 'standard',
  welcomeSeen: false,
  bypassWelcome: false,
  returningJourney: '',
  pendingDeepLink: '',
  syncStatus: 'ready',
  offlineQueueCount: 0,
  lastActiveAt: Date.now(),
  configByTenant: {
    westbridge: defaultConfig()
  },
  profile: defaultProfile(),
  myUpcoming: demoCollections.myUpcoming,
  careQueue: demoCollections.careQueue,
  valleyBridgeQueue: demoCollections.valleyBridgeQueue,
  impactLog: demoCollections.impactLog,
  teamKeys: demoCollections.teamKeys,
  auditLog: demoCollections.auditLog
};

const listeners = new Set();
let calmInterval = null;

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getTenantStorageKey(tenantId = state.tenantId) {
  const clean = String(tenantId || 'westbridge').replace(/[^a-z0-9_-]/gi, '') || 'westbridge';
  return `splice:${clean}:state_v19`;
}

export function getStorageScope() {
  const t = String(state.tenantId || 'westbridge').replace(/[^a-z0-9_-]/gi, '');
  const c = String(state.campusId || 'main').replace(/[^a-z0-9_-]/gi, '');
  const m = String(state.memberHash || 'member_local').replace(/[^a-z0-9_-]/gi, '');
  return `${t}:${c}:${m}`;
}

export function getActiveStateCode() {
  const cfg = getConfig();
  const campusMap = cfg.campusStateCodes || {};
  const tenant = TENANT_CATALOG[state.tenantId];
  const raw = campusMap[state.campusId] || cfg.stateCodeOverride || tenant?.stateCode || 'MN';
  return String(raw).toUpperCase().slice(0, 2);
}

export function isPracticeMode() {
  return Boolean(getConfig().practiceMode);
}

function syncActiveCollections() {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  state.myUpcoming = active.myUpcoming;
  state.careQueue = active.careQueue;
  state.valleyBridgeQueue = active.valleyBridgeQueue;
  state.impactLog = active.impactLog;
  state.teamKeys = active.teamKeys;
  state.auditLog = active.auditLog;
}

export function getActiveCollection(name) {
  syncActiveCollections();
  return Array.isArray(state[name]) ? state[name] : [];
}

export function resolveDeepLinkAlias(slug) {
  const clean = String(slug || '').trim().toLowerCase();
  return LEGACY_GO_ALIASES[clean] || clean;
}

export function notify() {
  syncActiveCollections();
  persistState();
  for (const fn of listeners) {
    try { fn(state); } catch { /* isolate subscriber errors */ }
  }
}

function deepMergeConfig(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  return {
    ...base,
    ...incoming,
    campusStateCodes: { ...base.campusStateCodes, ...(incoming.campusStateCodes || {}) },
    terminologyOverrides: { ...base.terminologyOverrides, ...(incoming.terminologyOverrides || {}) },
    pastorDelegations: { ...base.pastorDelegations, ...(incoming.pastorDelegations || {}) },
    responseWindows: { ...base.responseWindows, ...(incoming.responseWindows || {}) },
    reportingPolicy: { ...base.reportingPolicy, ...(incoming.reportingPolicy || {}) },
    modules: { ...base.modules, ...(incoming.modules || {}) },
    playbookCapabilities: {
      disabledLadders: Array.isArray(incoming.playbookCapabilities?.disabledLadders)
        ? incoming.playbookCapabilities.disabledLadders
        : base.playbookCapabilities.disabledLadders,
      disabledOptionsByLadder: {
        ...base.playbookCapabilities.disabledOptionsByLadder,
        ...(incoming.playbookCapabilities?.disabledOptionsByLadder || {})
      },
      partnerRedirects: {
        ...base.playbookCapabilities.partnerRedirects,
        ...(incoming.playbookCapabilities?.partnerRedirects || {})
      }
    }
  };
}

function persistState() {
  try {
    const live = getLiveCollections(state.tenantId);
    const snapshot = {
      version: SPLICE_VERSION,
      tenantId: state.tenantId,
      campusId: state.campusId,
      memberHash: state.memberHash,
      sessionVersion: state.sessionVersion,
      lang: state.lang,
      theme: state.theme,
      fontScale: state.fontScale,
      easyView: state.easyView,
      calmDisplay: state.calmDisplay,
      lowSignal: state.lowSignal,
      quietWeek: state.quietWeek,
      responderQr: state.responderQr,
      horizonDays: state.horizonDays,
      welcomeSeen: state.welcomeSeen,
      returningJourney: state.returningJourney,
      profile: state.profile,
      configByTenant: state.configByTenant,
      liveCollections: live,
      valleyBridgeQueue: demoCollections.valleyBridgeQueue,
      impactLog: demoCollections.impactLog,
      teamKeys: demoCollections.teamKeys,
      auditLog: demoCollections.auditLog
    };
    const serialized = JSON.stringify(snapshot);
    localStorage.setItem(getTenantStorageKey(state.tenantId), serialized);
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch { /* storage quota or private mode */ }
}

function hydrateSavedSnapshot(saved) {
  if (!saved || typeof saved !== 'object') return;
  if (saved.campusId) state.campusId = String(saved.campusId);
  if (saved.memberHash) state.memberHash = String(saved.memberHash);
  if (Number.isFinite(saved.sessionVersion)) state.sessionVersion = saved.sessionVersion;
  if (saved.lang) state.lang = saved.lang;
  if (THEME_MODES.includes(saved.theme)) state.theme = saved.theme;
  if (FONT_SCALES.includes(Number(saved.fontScale))) state.fontScale = Number(saved.fontScale);
  if (typeof saved.easyView === 'boolean') state.easyView = saved.easyView;
  if (typeof saved.calmDisplay === 'boolean') state.calmDisplay = saved.calmDisplay;
  if (typeof saved.lowSignal === 'boolean') state.lowSignal = saved.lowSignal;
  if (typeof saved.quietWeek === 'boolean') state.quietWeek = saved.quietWeek;
  if (typeof saved.responderQr === 'boolean') state.responderQr = saved.responderQr;
  if (saved.horizonDays === 7 || saved.horizonDays === 14) state.horizonDays = saved.horizonDays;
  if (typeof saved.welcomeSeen === 'boolean') state.welcomeSeen = saved.welcomeSeen;
  if (typeof saved.returningJourney === 'string') state.returningJourney = saved.returningJourney;

  if (saved.profile && typeof saved.profile === 'object') {
    const baseP = defaultProfile();
    state.profile = {
      ...baseP,
      ...saved.profile,
      personalQuietWindow: { ...baseP.personalQuietWindow, ...(saved.profile.personalQuietWindow || {}) },
      smsOptOuts: { ...baseP.smsOptOuts, ...(saved.profile.smsOptOuts || {}) },
      smsConsentCategories: { ...baseP.smsConsentCategories, ...(saved.profile.smsConsentCategories || {}) },
      missionPacks: { ...baseP.missionPacks, ...(saved.profile.missionPacks || {}) },
      languageLevels: { ...baseP.languageLevels, ...(saved.profile.languageLevels || {}) },
      clearances: { ...baseP.clearances, ...(saved.profile.clearances || {}) },
      goodMorningTap: { ...baseP.goodMorningTap, ...(saved.profile.goodMorningTap || {}) },
      communityBridges: Array.isArray(saved.profile.communityBridges) ? saved.profile.communityBridges : [],
      gateObserverRoles: Array.isArray(saved.profile.gateObserverRoles) ? saved.profile.gateObserverRoles : [],
      customGifts: Array.isArray(saved.profile.customGifts) ? saved.profile.customGifts.slice(0, 5) : [],
      keepSeparateHashes: Array.isArray(saved.profile.keepSeparateHashes) ? saved.profile.keepSeparateHashes : [],
      valleys: { ...(saved.profile.valleys || {}) }
    };
  }
  if (saved.configByTenant && typeof saved.configByTenant === 'object') {
    for (const [tid, cfg] of Object.entries(saved.configByTenant)) {
      state.configByTenant[tid] = deepMergeConfig(defaultConfig(), cfg);
    }
  }
  if (saved.liveCollections && typeof saved.liveCollections === 'object') {
    const baseLive = createEmptyLiveCollections();
    liveCollectionsByTenant[state.tenantId] = {
      myUpcoming: Array.isArray(saved.liveCollections.myUpcoming) ? saved.liveCollections.myUpcoming : baseLive.myUpcoming,
      careQueue: Array.isArray(saved.liveCollections.careQueue) ? saved.liveCollections.careQueue : baseLive.careQueue,
      valleyBridgeQueue: Array.isArray(saved.liveCollections.valleyBridgeQueue) ? saved.liveCollections.valleyBridgeQueue : baseLive.valleyBridgeQueue,
      impactLog: Array.isArray(saved.liveCollections.impactLog) ? saved.liveCollections.impactLog : baseLive.impactLog,
      teamKeys: Array.isArray(saved.liveCollections.teamKeys) ? saved.liveCollections.teamKeys : baseLive.teamKeys,
      auditLog: Array.isArray(saved.liveCollections.auditLog) ? saved.liveCollections.auditLog : baseLive.auditLog
    };
  }
  if (Array.isArray(saved.valleyBridgeQueue)) demoCollections.valleyBridgeQueue = saved.valleyBridgeQueue;
  if (Array.isArray(saved.impactLog)) demoCollections.impactLog = saved.impactLog;
  if (Array.isArray(saved.teamKeys)) demoCollections.teamKeys = saved.teamKeys;
  if (Array.isArray(saved.auditLog)) demoCollections.auditLog = saved.auditLog;
}

export function migrateStorageToV198() {
  try {
    const namespacedKey = getTenantStorageKey(state.tenantId);
    let raw = localStorage.getItem(namespacedKey) || localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const k of LEGACY_KEYS) {
        const legacy = localStorage.getItem(k);
        if (legacy) { raw = legacy; break; }
      }
    }
    if (!raw) return;
    const saved = JSON.parse(raw);
    hydrateSavedSnapshot(saved);
    syncActiveCollections();
  } catch { /* keep clean defaults */ }
}

// Preserved export name for backward compatibility across existing modules
export function migrateStorageToV196() {
  migrateStorageToV198();
}

function applyDocumentFlags() {
  const root = document.documentElement;
  const themeVal = THEME_MODES.includes(state.theme) ? state.theme : 'daylight';
  const cfg = getConfig();
  const accentVal = ACCENT_PRESETS.includes(cfg.accentPreset) ? cfg.accentPreset : 'evergreen';
  const scaleVal = FONT_SCALES.includes(Number(state.fontScale)) ? Number(state.fontScale) : 100;

  root.setAttribute('data-theme', themeVal);
  root.setAttribute('data-accent', accentVal);
  root.setAttribute('data-font-scale', String(scaleVal));
  root.setAttribute('data-layer', state.layer || 'l1');
  root.setAttribute('data-practice-mode', String(Boolean(cfg.practiceMode)));
  root.setAttribute('data-easy-view', String(Boolean(state.easyView)));
  root.setAttribute('data-calm', String(Boolean(state.calmDisplay)));
  root.setAttribute('data-low-signal', String(Boolean(state.lowSignal)));
  root.lang = state.lang || 'en';
  root.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  window.__SPLICE_LOW_SIGNAL__ = Boolean(state.lowSignal);

  const meta = document.getElementById('themeColorMeta');
  if (meta) {
    const metaColor = themeVal === 'dark' ? '#161917' : (themeVal === 'contrast' ? '#ffffff' : '#faf8f5');
    meta.setAttribute('content', metaColor);
  }

  const ribbon = document.getElementById('practiceRibbon');
  if (ribbon) ribbon.hidden = !cfg.practiceMode;
}

function touchActivity() {
  state.lastActiveAt = Date.now();
}

function showPrivacyMask() {
  const mask = document.getElementById('inactivityMask');
  if (mask) mask.hidden = false;
}

function wireCalmWatchdog() {
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(evt => {
    window.addEventListener(evt, touchActivity, { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (!state.calmMode) return;
    if (document.visibilityState === 'hidden') {
      showPrivacyMask();
    } else if (Date.now() - state.lastActiveAt >= 5 * 60 * 1000) {
      showPrivacyMask();
    }
  });
}

export function initState() {
  const params = new URLSearchParams(window.location.search);
  state.opsEnabled = params.get('ops') === '1';

  const churchParam = params.get('church');
  if (churchParam && TENANT_CATALOG[churchParam] && state.opsEnabled) {
    state.tenantId = churchParam;
  }

  migrateStorageToV198();

  const campusParam = params.get('campus');
  if (campusParam) {
    state.campusId = String(campusParam).replace(/[^a-z0-9_-]/gi, '') || 'main';
  }

  const modeParam = params.get('mode');
  const doorParam = params.get('door');
  const carePageParam = params.get('carepage');
  const goParam = params.get('go');

  if (modeParam === 'pew' || modeParam === 'guest') {
    state.entryMode = modeParam;
    state.layer = 'guest';
    state.tab = 'welcome';
    state.bypassWelcome = true;
  }

  if (doorParam || carePageParam || goParam) {
    state.bypassWelcome = true;
    if (goParam) {
      state.pendingDeepLink = resolveDeepLinkAlias(goParam);
    }
  }

  syncActiveCollections();
  applyDocumentFlags();
  wireCalmWatchdog();
  initStorageIdb({ scope: getStorageScope(), timeoutMs: 300 }).catch(() => {});
  notify();
}

export async function initStateAsync() {
  migrateStorageToV198();
  await initStorageIdb({ scope: getStorageScope(), timeoutMs: 300 });
  initState();
}

export function getTenant() {
  const base = TENANT_CATALOG[state.tenantId] || TENANT_CATALOG.westbridge;
  const override = getConfig().carePhoneOverride?.trim();
  return override ? { ...base, carePhone: override } : base;
}

export function getAllTenants() {
  return Object.values(TENANT_CATALOG);
}

export function setTenant(id) {
  if (!state.opsEnabled || !TENANT_CATALOG[id]) return;
  state.tenantId = id;
  if (!state.configByTenant[id]) state.configByTenant[id] = defaultConfig();
  try {
    const savedRaw = localStorage.getItem(getTenantStorageKey(id));
    if (savedRaw) hydrateSavedSnapshot(JSON.parse(savedRaw));
  } catch { /* keep defaults */ }
  setStorageScope(getStorageScope());
  syncActiveCollections();
  applyDocumentFlags();
  notify();
}

export function setCampus(campusId, stateCode) {
  const clean = String(campusId || 'main').replace(/[^a-z0-9_-]/gi, '') || 'main';
  state.campusId = clean;
  if (stateCode && /^[A-Za-z]{2}$/.test(stateCode)) {
    const cfg = getConfig();
    cfg.campusStateCodes = { ...(cfg.campusStateCodes || {}), [clean]: stateCode.toUpperCase() };
  }
  setStorageScope(getStorageScope());
  applyDocumentFlags();
  notify();
}

export function switchMemberContext(memberHash) {
  const prevScope = getStorageScope();
  const nextHash = String(memberHash || 'member_local').replace(/[^a-z0-9_-]/gi, '') || 'member_local';
  if (nextHash !== state.memberHash) {
    idbClearScope(prevScope);
    state.memberHash = nextHash;
    setStorageScope(getStorageScope());
    notify();
  }
}

export function getConfig() {
  if (!state.configByTenant[state.tenantId]) {
    state.configByTenant[state.tenantId] = defaultConfig();
  }
  return state.configByTenant[state.tenantId];
}

export function updateTenantConfig(patch) {
  state.configByTenant[state.tenantId] = deepMergeConfig(getConfig(), patch);
  syncActiveCollections();
  applyDocumentFlags();
  notify();
}

export function resetTenantConfig() {
  state.configByTenant[state.tenantId] = defaultConfig();
  syncActiveCollections();
  applyDocumentFlags();
  notify();
}

export function getAreaLabel() {
  const lbl = getConfig().areaLabel;
  return AREA_LABELS.includes(lbl) ? lbl : 'Neighborhood';
}

export function getResponseWindow(lane) {
  const val = getConfig().responseWindows?.[lane];
  const opts = RESPONSE_OPTIONS[lane] || [];
  const found = opts.find(o => o.value === val);
  return found ? found.label.replace(' (Strongly Recommended)', '') : (val || 'Prompt check-in');
}

export function isPlaceholderPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 10) return true;
  const localSeven = digits.slice(-7);
  return localSeven.startsWith('555');
}

export function getAuthorizedHats() {
  return state.opsEnabled ? ['l1', 'l15', 'l2', 'l3', 'guest'] : ['l1'];
}

export function isDelegatedToCareTeam(laneKey) {
  const delegations = getConfig().pastorDelegations || {};
  return Boolean(delegations[laneKey]);
}

function resolveTabId(layerDef, tabId) {
  const mapped = TAB_ALIASES[tabId] || tabId;
  const valid = layerDef.tabs.find(t => t.id === mapped);
  return valid ? valid.id : layerDef.tabs[0].id;
}

export function setLayer(layerId, tabId) {
  if (!LAYERS[layerId]) return;
  state.layer = layerId;
  state.tab = tabId ? resolveTabId(LAYERS[layerId], tabId) : LAYERS[layerId].tabs[0].id;
  applyDocumentFlags();
  notify();
}

export function setTab(tabId) {
  const layerDef = LAYERS[state.layer] || LAYERS.l1;
  const mapped = TAB_ALIASES[tabId] || tabId;
  if (layerDef.tabs.some(t => t.id === mapped)) {
    state.tab = mapped;
    notify();
  }
}

export function setLanguage(code) {
  state.lang = code || 'en';
  applyDocumentFlags();
  notify();
}

export function setTheme(mode) {
  if (!THEME_MODES.includes(mode)) return;
  state.theme = mode;
  applyDocumentFlags();
  notify();
}

export function toggleTheme() {
  state.theme = state.theme === 'daylight' ? 'dark' : 'daylight';
  applyDocumentFlags();
  notify();
}

export function setFontScale(scale) {
  const num = Number(scale);
  if (!FONT_SCALES.includes(num)) return;
  state.fontScale = num;
  applyDocumentFlags();
  notify();
}

export function setAccentPreset(preset) {
  if (!ACCENT_PRESETS.includes(preset)) return;
  updateTenantConfig({ accentPreset: preset });
}

export function setSyncStatus(status, queueCount = state.offlineQueueCount) {
  state.syncStatus = status || 'ready';
  if (Number.isFinite(queueCount)) state.offlineQueueCount = Math.max(0, queueCount);
  notify();
}

export function markWelcomeSeen(journey = '') {
  state.welcomeSeen = true;
  if (journey) state.returningJourney = String(journey);
  notify();
}

export function reopenWelcomeCurtain() {
  state.welcomeSeen = false;
  state.bypassWelcome = false;
  notify();
}

export function toggleEasyView() {
  state.easyView = !state.easyView;
  applyDocumentFlags();
  notify();
}

export function toggleCalmDisplay() {
  state.calmDisplay = !state.calmDisplay;
  applyDocumentFlags();
  notify();
}

export function toggleLowSignal() {
  state.lowSignal = !state.lowSignal;
  applyDocumentFlags();
  notify();
}

export function toggleQuietWeek() {
  state.quietWeek = !state.quietWeek;
  notify();
}

export function toggleResponderQr() {
  state.responderQr = !state.responderQr;
  notify();
}

export function setHorizonDays(days) {
  state.horizonDays = days === 14 ? 14 : 7;
  notify();
}

export function setCalmMode(active) {
  state.calmMode = Boolean(active);
  document.body.classList.toggle('calm-active', state.calmMode);
  touchActivity();

  if (calmInterval) {
    window.clearInterval(calmInterval);
    calmInterval = null;
  }
  if (state.calmMode) {
    calmInterval = window.setInterval(() => {
      if (state.calmMode && Date.now() - state.lastActiveAt >= 5 * 60 * 1000) {
        showPrivacyMask();
      }
    }, 15000);
  }
}

export function saveProfile() {
  notify();
}

export function recordCompletedServe() {
  const now = Date.now();
  const cutoff = now - 14 * 86400000;
  const list = Array.isArray(state.profile.servedTimestamps) ? state.profile.servedTimestamps : [];
  const recent = [...list.filter(ts => ts >= cutoff), now];
  state.profile.servedTimestamps = recent;
  let triggeredBreather = false;
  if (recent.length >= 3 && !state.quietWeek) {
    state.quietWeek = true;
    triggeredBreather = true;
  }
  notify();
  return triggeredBreather;
}

export function pushCareQueueItem(item) {
  syncActiveCollections();
  const id = `q_${Date.now()}`;
  state.careQueue.unshift({
    id,
    status: 'open',
    waitingMins: 0,
    isProxy: false,
    proxyConsented: true,
    ...item
  });
  notify();
  return id;
}

export function cancelCareQueueItem(id) {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  active.careQueue = active.careQueue.filter(q => q.id !== id);
  syncActiveCollections();
  notify();
}

export function updateCareQueueStatus(id, status) {
  syncActiveCollections();
  const item = state.careQueue.find(q => q.id === id);
  if (item) {
    item.status = status;
    notify();
  }
}

export function pushValleyBridgeRequest(req) {
  syncActiveCollections();
  const id = `vb_${Date.now()}`;
  state.valleyBridgeQueue.unshift({
    id,
    status: 'triage',
    createdAt: new Date().toLocaleDateString(),
    ...req
  });
  notify();
  return id;
}

export function updateValleyBridgeStatus(id, status) {
  syncActiveCollections();
  const item = state.valleyBridgeQueue.find(v => v.id === id);
  if (item) {
    item.status = status;
    notify();
  }
}

export function logImpactTouch(entry) {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  active.impactLog.unshift({
    id: `imp_${Date.now()}`,
    date: new Date().toLocaleDateString(),
    ...entry
  });
  active.impactLog = active.impactLog.slice(0, 20);
  syncActiveCollections();
  notify();
}

export function addAuditEntry(actor, action) {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  active.auditLog.unshift({
    id: `aud_${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    actor,
    action
  });
  active.auditLog = active.auditLog.slice(0, 30);
  syncActiveCollections();
  notify();
}

export function updateTeamKey(id, patch, actor = 'Senior Pastor') {
  syncActiveCollections();
  const member = state.teamKeys.find(k => k.id === id);
  if (!member) return;
  Object.assign(member, patch, { updatedAt: new Date().toISOString().slice(0, 10) });
  addAuditEntry(actor, `${member.name}: ${patch.status === 'Stepped Down' ? 'Access stepped down to Member' : `Role updated to ${member.roleKey}`}`);
}

export function addTeamKey(name, roleKey, dualApproved = false) {
  syncActiveCollections();
  state.teamKeys.unshift({
    id: `tk_${Date.now()}`,
    name,
    roleKey,
    status: 'Active',
    dualApproved,
    updatedAt: new Date().toISOString().slice(0, 10)
  });
  addAuditEntry('Senior Pastor', `Granted ${roleKey} trust key to ${name}${dualApproved ? ' (Dual-Leader Approved)' : ''}`);
}

export function isIosNonStandalone() {
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  return isIos && !standalone;
}