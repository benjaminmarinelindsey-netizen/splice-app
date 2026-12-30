// v30.6.2: Capture ?visit= before any boot URL scrubbing
if (typeof window !== 'undefined' && window.location?.search) {
  try {
    const v = (new URLSearchParams(window.location.search).get('visit') || '').trim().toLowerCase();
    if (v) window._v3061CapturedVisit = v;
  } catch { /* ignore */ }
}
import { resolveChurchDNA, getBespokeDemoSeeds } from './church-dna.js';
import { initStorageIdb, setStorageScope, idbGet, idbSet, idbClearScope, wipeTenantClientCaches } from './storage-idb.js';

export const SPLICE_VERSION = 25.68;
const STORAGE_KEY = 'splice_state_v19';
const LEGACY_KEYS = ['splice_v18_state', 'splice_state_v18', 'splice_v18'];

export const AREA_LABELS = ['Neighborhood', 'Local Area', 'Campus'];

export const THEME_MODES = ['daylight', 'dark', 'contrast'];
export const FONT_SCALES = [100, 120, 140];
export const SPEECH_RATES = Object.freeze([0.8, 1.0, 1.2, 1.5]);
export const ACCENT_PRESETS = ['evergreen', 'navy', 'amber', 'terracotta', 'sage'];
export const LAUNCH_STAGES = ['practice', 'quiet_seed_14d', 'live_church'];

export const WEEK_FEELING_OPTIONS = [
  { id: 'steady', label: 'Steady This Week', hint: 'Open to normal rhythm' },
  { id: 'thin_margin', label: 'Busy Week', hint: 'Light or quick favors only' },
  { id: 'heavy_week', label: 'Heavy Week (Pray for Us)', hint: 'Pauses routine asks cleanly' },
  { id: 'quiet_checkin', label: 'Could Use a Quiet Check-In', hint: 'Lets a Care Lead reach out gently' }
];

export const VOCAB_PRESETS = {
  care_team: {
    label: 'Care Team & Small Groups (General / Non-Denominational)',
    pastor: 'Pastor',
    careLead: 'Care Lead',
    careTeam: 'Care Team',
    smallGroup: 'Small Group',
    careFund: 'Care Fund'
  },
  deacons_sunday: {
    label: 'Deacons & Sunday Groups (Baptist / Congregational)',
    pastor: 'Pastor',
    careLead: 'Deacon',
    careTeam: 'Deacon Care Team',
    smallGroup: 'Sunday Group',
    careFund: 'Benevolence Fund'
  },
  elders_shepherds: {
    label: 'Elders, Deacons & Study Groups (Presbyterian / Reformed / Lutheran)',
    pastor: 'Pastor',
    careLead: 'Shepherding Elder',
    careTeam: 'Elders & Deacons',
    smallGroup: 'Fellowship Group',
    careFund: 'Mercy & Deacon Fund'
  },
  ministry_life: {
    label: 'Ministry Leads & Life Groups (Contemporary / Multi-Site)',
    pastor: 'Pastor',
    careLead: 'Ministry Care Lead',
    careTeam: 'Care Ministry Team',
    smallGroup: 'Life Group',
    careFund: 'Neighbor Relief Fund'
  },
  heritage_deacon_board: {
    label: 'Deacons, Deaconesses & Mothers’ Board (Historic / Sick & Shut-In)',
    pastor: 'Pastor',
    careLead: 'Deacon / Deaconess Lead',
    careTeam: 'Deacon & Mothers’ Care Board',
    smallGroup: 'Fellowship Circle',
    careFund: 'Repast & Benevolence Fund'
  }
};

export const US_CONGREGATION_ARCHETYPES = Object.freeze({
  standard: {
    id: 'standard',
    label: 'Neighborhood Congregation (Standard Rhythm)',
    quickAsks: ['Meal Drop', 'Doctor / Errand Ride', 'Short Porch Visit']
  },
  military_base: {
    id: 'military_base',
    label: 'Military-Base Community (Deployments & PCS Turnover)',
    quickAsks: ['Deployment Yard / Car Check', 'PCS Move-In Meal & Boxes', 'Spouse Respite Babysitting']
  },
  snowbird_seasonal: {
    id: 'snowbird_seasonal',
    label: 'Snowbird / Retirement Belt (Seasonal Roster & Solo Seniors)',
    quickAsks: ['Clinic / Rehab Ride', 'Solo-Senior Weekly Phone Check', 'Storm Shutter / Home Watch']
  },
  college_town: {
    id: 'college_town',
    label: 'College-Town Church (Semester Rhythm & Student Care)',
    quickAsks: ['Sunday Host-Family Dinner', 'Airport / Bus Station Ride', 'Finals-Week Care Package']
  },
  bivocational_small: {
    id: 'bivocational_small',
    label: 'Bi-Vocational / Small Church (<150 · Zero-Admin Mode)',
    quickAsks: ['Neighbor Meal Swap', 'Utility / 211 Bridge Call', 'Shared-Porch Prayer Visit']
  }
});

const UNIVERSAL_REPORTING_STATES = new Set(['CT', 'FL', 'IN', 'MS', 'NC', 'NE', 'NH', 'NJ', 'OK', 'RI', 'TN', 'TX', 'UT', 'WV']);

export function resolveStateSafeguardingCue(stateCode = '', opts = {}) {
  const cfg = typeof getConfig === 'function' ? getConfig() : {};
  const country = String(opts.countryCode || cfg.countryCode || 'US').trim().toUpperCase();
  if (country && country !== 'US') {
    return {
      code: country,
      badge: 'Global Safeguarding',
      detail: 'Follow your local church child/vulnerable-adult protection policy and two-adult rule. Splice never stores IDs or background-check PDFs.'
    };
  }
  const st = String(stateCode || cfg.stateCodeOverride || 'US').trim().toUpperCase();
  if (st === 'CA') {
    return {
      code: 'CA',
      badge: 'CA AB 506 / CalVECHS',
      detail: 'California AB 506 requires Live Scan fingerprinting, mandated-reporter training, and two-adult supervision for regular youth volunteers (CalVECHS enrollment deadline Jan 1, 2027). Splice tracks renewal dates only—zero SSNs or PDFs stored.'
    };
  }
  if (st === 'PA') {
    return {
      code: 'PA',
      badge: 'PA Act 153 Clearances',
      detail: 'Pennsylvania Act 153 requires 3-part volunteer clearances (ChildLine, PSP criminal check, and FBI/residency affidavit) renewed every 36 months. Splice tracks expiry dates only—zero clearance PDFs stored.'
    };
  }
  if (UNIVERSAL_REPORTING_STATES.has(st)) {
    return {
      code: st,
      badge: st + ' Universal Reporting',
      detail: st + ' maintains broad mandatory-reporting rules for suspected abuse or neglect—confirm clergy/volunteer reporting boundaries with your board and maintain the two-adult rule.'
    };
  }
  return {
    code: st || 'US',
    badge: (st || 'US') + ' Two-Adult Standard',
    detail: 'Maintain two-adult visibility for youth and respite visits, renew volunteer screenings on schedule, and keep background-check PDFs strictly offline (never uploaded to Splice).'
  };
}

export function getSeasonalUsCarePrompts(monthIndex = new Date().getMonth()) {
  if (monthIndex === 7 || monthIndex === 8) return ['Back-to-School Supply & Ride Share', 'Teacher / Family Encouragement Note'];
  if (monthIndex === 10 || monthIndex === 11) return ['Holiday Table Open Seat', 'Blue Christmas Grief & Quiet Check-In'];
  if (monthIndex === 2 || monthIndex === 3) return ['Spring Utility & Heating Bridge Check', 'Yard / Gutter Reset for Solo Seniors'];
  if (monthIndex === 5 || monthIndex === 6) return ['Summer Cooling & Hydration Check', 'Light-Lift Helper Rotation (Vacation Coverage)'];
  return ['Neighbor Meal Drop', 'Errand / Pharmacy Pickup'];
}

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
    label: 'Sunday Welcome',
    tabs: [
      {
        id: 'welcome',
        icon: '👋',
        label: 'Welcome',
        purpose: 'Meet a friendly face on Sunday, share a prayer request, or grab a weekday coffee chair—no sign-up hurdles.'
      }
    ]
  },
  l1: {
    id: 'l1',
    label: 'Member',
    tabs: [
      {
        id: 'home',
        icon: '🏠',
        label: 'Home',
        purpose: 'Lean on your church family in a hard week, lift up prayer or good news, talk with a pastor, and stay connected past week one.'
      },
      {
        id: 'serve',
        icon: '🤝',
        label: 'Pitch In',
        purpose: 'Put your everyday skills, tools, and 20-minute windows to meaningful work—so the whole church shares the joy of helping, not just the same 20%.'
      },
      {
        id: 'gather',
        icon: '🍽',
        label: 'Together',
        purpose: 'Move from Sunday rows to genuine weekday friendships—pull up a chair at a 4–6 person supper, walk 1-on-1 with a mentor, or support a family’s Care Tide.'
      },
      {
        id: 'mycare',
        icon: '💛',
        label: 'My House',
        purpose: 'How you and your house enjoy serving, resting, and walking through heavy weeks—share everyday gifts, quiet hours, and readiness at your pace.'
      }
    ]
  },
  l15: {
    id: 'l15',
    label: 'Care Helper',
    tabs: [
      {
        id: 'queue',
        icon: '🗓',
        label: 'My Households',
        purpose: 'Walk faithfully beside 1–2 recovering or grieving households at Day 30, Day 60, Day 90, and the first anniversary—when everyone else assumes someone else has it covered.'
      },
      {
        id: 'kit',
        icon: '📋',
        label: 'Visit Tools',
        purpose: 'Open your pocket visit guide, log a quick voice check-in, or send a private question to your Care Coach.'
      },
      {
        id: 'residency',
        icon: '🌱',
        label: 'First 90 Days',
        purpose: 'Walk step by step through mentored visits at a steady, sustainable pace.'
      },
      {
        id: 'academy',
        icon: '🎓',
        label: '5-Minute Practice',
        purpose: 'Practice 5-minute real-life care scenarios so you feel calm and prepared before hard moments happen.'
      }
    ]
  },
  l2: {
    id: 'l2',
    label: 'Care Team',
    tabs: [
      {
        id: 'active',
        icon: '🚨',
        label: 'Needs Attention',
        legacyLabel: 'Needs Attention Now',
        purpose: 'Show up when families need their church most—catch every request within hours, connect newcomers with 90-day friends, and sustain care past Month 1.'
      },
      {
        id: 'carefund',
        icon: '💛',
        label: 'Relief & Safety',
        purpose: 'Keep families housed and lights on through direct bill relief while unlocking local utility and veteran grants that stretch church generosity 5x further.'
      },
      {
        id: 'drift',
        icon: '🧭',
        label: 'Care Watch & Visits',
        purpose: 'Follow through after hospital stays and reach out warmly when a household quietly steps back—months before they drift out the back door.'
      },
      {
        id: 'fieldops',
        icon: '📘',
        label: 'Teams & Sundays',
        purpose: 'Engage the whole congregation across 12-home neighborhood teams and pace-protected weekend shifts so your reliable 20% never burn out.'
      }
    ]
  },
  l3: {
    id: 'l3',
    label: 'Pastor & Elders',
    tabs: [
      {
        id: 'overview',
        icon: '📊',
        label: 'Pastor Home',
        purpose: 'Focus on why you love ministry—see today’s 3 highest-impact pastoral touches, walk into hospital rooms prepared, and mobilize hidden gifts in your pews.'
      },
      {
        id: 'outreach',
        icon: '🌍',
        label: 'Sunday & Bridges',
        purpose: 'Welcome Sunday visitors into real weekday friendships, encourage families in your own pastoral voice, and partner practically with local schools and clinics.'
      },
      {
        id: 'board',
        icon: '🏛️',
        label: 'Team & Board',
        purpose: 'Guard pastoral time for prayer and preaching, balance team workloads across all 7 ministry lanes, and hand elders a clear 1-page ministry & stewardship report.'
      },
      {
        id: 'mission',
        icon: '🗺',
        label: 'Community Map',
        purpose: 'See where hurting neighbors, solo seniors, schools, and senior homes around your town are missing connection—so outreach is guided by real local need.'
      },
      {
        id: 'setup',
        icon: '🚀',
        label: 'Launchpad & Setup',
        purpose: 'Grow a New Testament care culture at your church’s Crawl → Walk → Run pace, add a Care Tab to your current church app in 2 minutes, and match real volunteer capacity.'
      }
    ]
  }
};

const TENANT_CATALOG = {
  westbridge: {
    id: 'westbridge',
    slug: 'westbridge',
    name: 'Meadowbrook Fellowship (Demo)',
    city: 'Meadowbrook, MN (Sample)',
    stateCode: 'MN',
    zipCode: '55101',
    timezone: 'America/Chicago',
    localeProfile: { country: 'US', unitSystem: 'imperial', currency: 'USD', emergencyNumber: '911', crisisLine: '988' },
    serviceTimes: ['10:00 AM'],
    carePhone: '(555) 014-0190',
    inviteCode: 'MEADOWBROOK-CARE'
  },
  grace: {
    id: 'grace',
    slug: 'grace',
    name: 'Harbor Community (Demo)',
    city: 'Harborview, MN (Sample)',
    stateCode: 'MN',
    zipCode: '55374',
    timezone: 'America/Chicago',
    carePhone: '(555) 014-0142',
    inviteCode: 'HARBOR-CARE'
  }
};

function detectLocalTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Chicago';
  } catch {
    return 'America/Chicago';
  }
}

function defaultCustomByDeck() {
  return {
    rhythm: [],
    skills: [],
    shed: [],
    business: [],
    languages: [],
    heart: [],
    roads: []
  };
}

function defaultConfig() {
  return {
    welcomeLine: 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.',
    areaLabel: 'Neighborhood',
    stateCodeOverride: 'MN',
    zipCode: '55101',
    campusStateCodes: { main: 'MN' },
    timezone: 'America/Chicago',
    practiceMode: true,
    chmsMode: 'sidecar',
    interopWebhookPreset: 'denominational_custom',
    launchStage: 'quiet_seed_14d',
    quietSeedStartedAt: '2026-12-01',
    coreCareStart: true,
    accentPreset: 'evergreen',
    vocabPreset: 'care_team',
    porchPhoto: null,
    bivocationalMode: false,
    resilienceHubOpen: false,
    auracastChannels: [],
    mediaEdgeCaptionsEnabled: false,
    calendarIcsUrl: '',
    externalGivingUrl: '',
    inviteCode: 'MEADOWBROOK-CARE',
    welcomeTableLabel: 'Lobby Welcome Table',
    welcomeKitOptions: { digitalDevotional: true, studyBible: true, kidsBible: true, devotionalJournal: true, welcomeTote: true, charityHonorGift: true },
    mondayStepPrompt: 'Reach out to one neighbor or coworker you haven’t spoken with lately and ask how their week is truly going.',
    dinnerQuestions: [
      'Where did you notice unexpected kindness or grace this week?',
      'What felt heavy this week that you don’t need to carry alone?',
      'Who is one neighbor near us we can pray for or encourage before Sunday?'
    ],
    syncedEvents: [],
    hnoaVerified: false,
    motorizedGearAllowed: false,
    mentoringInsuranceChecked: false,
    prayerModerationMode: 'queue',
    unclaimedEscalationHours: 8,
    repeatAskThreshold30d: 2,
    routeSquadFirstHours: 4,
    carePhoneOverride: '',
    turnstileSiteKey: '',
    enabledLanguages: ['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh'],
    terminologyOverrides: {},
    shepherdPreset: 'exceptions_recommended',
    shepherdInvolvement: {
      practicalFavors: 'exceptions_100ft',
      careTides: 'exceptions_100ft',
      tablesHangouts: 'weekly_1000ft',
      prayerWall: 'play_by_play',
      guestPew: 'play_by_play',
      careFund: 'hold_green_light'
    },
    shepherdOverrideMode: 'normal',
    shepherdSabbaticalBanner: '',
    pastorSanctuaryPosture: 'We listen first over unhurried coffee without shock, gossip, or pressure — walking with you in full Biblical conviction and personal grace.',
    approvedStreakCount: 15,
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
        rides: 'Dial 211 or contact County Mobility Transit for accessible local rides.',
        finance: 'Dial 211 or reach County Community Action for local energy and housing bridges.',
        fixes: 'For licensed electrical, plumbing, heating, or cooling emergencies, contact a licensed local tradesperson or local relief line.'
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
    allergiesNotes: '',
    workCorridor: '',
    squadId: 'corridor_north',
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
    consentSensitiveRoads: false,
    hasLocalKeyHolder: false,
    pinchHitterOptIn: false,
    rotatingShifts: false,
    anonymousByDefault: true,
    driverInsuranceConfirmed: false,
    driverAttestedAt: '',
    howThisWeekFeels: 'steady',
    recentHelpAskTimestamps: [],
    missionPacks: { meals: true, yard: true, hospitality: false, rides: false },
    spokenLanguages: ['English'],
    languageLevels: { English: 'fluent' },
    conversationalAsl: false,
    canTranslate: false,
    communityBridges: [],
    gateObserverRoles: [],
    customGifts: [],
    customByDeck: defaultCustomByDeck(),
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
      { id: 'u2', type: 'table', title: 'Friday Porch Chili & Firepit (Phone-Free)', when: 'Fri · 6:00 PM', daysOut: 4, status: 'active' },
      { id: 'u3', type: 'serve', title: 'Care Closet Check-In', when: 'Next Tue · 10:00 AM', daysOut: 10, status: 'active' }
    ],
    careQueue: [
      { id: 'q1', label: 'Meal Support — Post-Surgery Recovery', tier: 'Care Team', category: 'meals', status: 'open', waitingMins: 14, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: 'Quiet Check-In — Family Stress', tier: 'Care Team Warm Check-In', category: 'crisis', status: 'open', waitingMins: 28, isProxy: true, proxyConsented: false, careStage: 'stabilize' }
    ],
    valleyBridgeQueue: [
      { id: 'vb1', valleyLabel: 'First Responder Critical-Incident Stress', safeWindow: 'Weekday mornings (Text first)', status: 'triage', createdAt: 'Today' }
    ],
    impactLog: [
      { id: 'imp1', date: 'This Week', title: 'Porch Meal Drop — Peterson Family', summary: 'Covered first night home from hospital — prayed briefly on the porch.', concern: false }
    ],
    goodNewsFeed: [
      {
        id: 'gn1',
        kind: 'Answered Prayer',
        author: 'David & Claire',
        text: 'Thanking God—pathology came back clear this week and our whole street helped keep the kids’ week steady.',
        visibility: 'sunday_ok',
        rejoiceCount: 14,
        status: 'approved',
        createdAt: '2 days ago'
      },
      {
        id: 'gn2',
        kind: 'Everyday Grace',
        author: 'Marcus T.',
        text: 'Started the new HVAC apprenticeship Monday morning after shadowing through the church guild. Grateful for this church family.',
        visibility: 'church_wall',
        rejoiceCount: 11,
        status: 'approved',
        createdAt: '4 days ago'
      }
    ],
    activeMyRequests: [],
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
    goodNewsFeed: [],
    activeMyRequests: [],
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
  space: 'porch',
  deskLayer: 'l3',
  deskTabByLayer: { l2: 'active', l3: 'overview' },
  pitchInMode: 'serve',
  pilotScale: 'midsize_180',
  pilotPersona: 'member',
  pilotLensCollapsed: true,
  lang: 'en',
  theme: 'daylight',
  fontScale: 100,
  easyView: true,
  calmDisplay: false,
  lowSignal: false,
  lowOverwhelm: false,
  steadyTouch: false,
  largeSimpleView: false,
  speechRate: 1.0,
  bedsideMode: false,
  recoveryShieldActive: false,
  vigilOverride: 'auto',
  quietWeek: false,
  responderQr: false,
  horizonDays: 7,
  calmMode: false,
  opsEnabled: false,
  opsSession: false,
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
  goodNewsFeed: demoCollections.goodNewsFeed,
  activeMyRequests: demoCollections.activeMyRequests,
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
  const campusCode = campusMap[state.campusId];
  const raw = (state.campusId && state.campusId !== 'main' && campusCode)
    ? campusCode
    : (cfg.stateCodeOverride || campusCode || tenant?.stateCode || 'MN');
  return String(raw).toUpperCase().slice(0, 2);
}

export function isPracticeMode() {
  return Boolean(getConfig().practiceMode);
}

export function isEmbeddedAppMode() {
  try {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') return true;
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('splice_embed_mode') === '1') return true;
    const ua = String(navigator?.userAgent || '');
    return /\b(Subsplash|ChurchCenter|Tithely)\b/i.test(ua);
  } catch {
    return false;
  }
}

/**
 * Denominational Vocabulary Resolver (`pastor` | `careLead` | `careTeam` | `smallGroup` | `careFund`)
 * Respects custom church overrides first, then the church's chosen denominational preset.
 */
export function getTerm(termKey, fallback = '') {
  const cfg = getConfig();
  const custom = cfg.terminologyOverrides?.[termKey] || cfg.terminology?.[termKey];
  if (custom && String(custom).trim()) return String(custom).trim();
  const preset = VOCAB_PRESETS[cfg.vocabPreset] || VOCAB_PRESETS.care_team;
  return preset[termKey] || fallback || termKey;
}

export function setLaunchStage(stage) {
  if (!LAUNCH_STAGES.includes(stage)) return;
  const patch = {
    launchStage: stage,
    practiceMode: stage === 'practice',
    quietLaunchMode: stage === 'quiet_seed_14d'
  };
  if (stage === 'quiet_seed_14d' && !getConfig().quietSeedStartedAt) {
    patch.quietSeedStartedAt = new Date().toISOString().slice(0, 10);
  }
  updateTenantConfig(patch);
}

function syncActiveCollections() {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  state.myUpcoming = active.myUpcoming;
  state.careQueue = active.careQueue;
  state.valleyBridgeQueue = active.valleyBridgeQueue;
  state.impactLog = active.impactLog;
  state.goodNewsFeed = active.goodNewsFeed;
  state.activeMyRequests = active.activeMyRequests;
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
    dinnerQuestions: Array.isArray(incoming.dinnerQuestions) && incoming.dinnerQuestions.length
      ? incoming.dinnerQuestions.slice(0, 5)
      : base.dinnerQuestions,
    welcomeKitOptions: { ...(base.welcomeKitOptions || {}), ...(incoming.welcomeKitOptions || {}) },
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

function normalizeCustomByDeck(rawCustomByDeck, legacyCustomGifts = []) {
  const base = defaultCustomByDeck();
  if (rawCustomByDeck && typeof rawCustomByDeck === 'object') {
    for (const key of Object.keys(base)) {
      if (Array.isArray(rawCustomByDeck[key])) {
        base[key] = rawCustomByDeck[key].map(v => String(v || '').trim()).filter(Boolean).slice(0, 6);
      }
    }
  }
  // Forward-safe migration: preserve any legacy customGifts inside Deck 2 (`skills`) if not yet placed
  if (Array.isArray(legacyCustomGifts) && legacyCustomGifts.length) {
    const existingAll = new Set(Object.values(base).flat().map(s => s.toLowerCase()));
    for (const item of legacyCustomGifts) {
      const clean = String(item || '').trim();
      if (clean && !existingAll.has(clean.toLowerCase()) && base.skills.length < 6) {
        base.skills.push(clean);
      }
    }
  }
  return base;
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
      lowOverwhelm: state.lowOverwhelm,
      steadyTouch: state.steadyTouch,
      largeSimpleView: state.largeSimpleView,
      speechRate: state.speechRate,
      vigilOverride: state.vigilOverride,
      quietWeek: state.quietWeek,
      responderQr: state.responderQr,
      horizonDays: state.horizonDays,
      welcomeSeen: state.welcomeSeen,
      returningJourney: state.returningJourney,
      profile: state.profile,
      configByTenant: state.configByTenant,
      liveCollections: live,
      demoCareQueue: demoCollections.careQueue,
      demoMyUpcoming: demoCollections.myUpcoming,
      valleyBridgeQueue: demoCollections.valleyBridgeQueue,
      impactLog: demoCollections.impactLog,
      goodNewsFeed: demoCollections.goodNewsFeed,
      activeMyRequests: demoCollections.activeMyRequests,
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
  if (typeof saved.lowOverwhelm === 'boolean') state.lowOverwhelm = saved.lowOverwhelm;
  if (typeof saved.steadyTouch === 'boolean') state.steadyTouch = saved.steadyTouch;
  if (typeof saved.largeSimpleView === 'boolean') state.largeSimpleView = saved.largeSimpleView;
  if (SPEECH_RATES.includes(Number(saved.speechRate))) state.speechRate = Number(saved.speechRate);
  if (['auto', 'on', 'off'].includes(saved.vigilOverride)) state.vigilOverride = saved.vigilOverride;
  if (typeof saved.quietWeek === 'boolean') state.quietWeek = saved.quietWeek;
  if (typeof saved.responderQr === 'boolean') state.responderQr = saved.responderQr;
  if (saved.horizonDays === 7 || saved.horizonDays === 14) state.horizonDays = saved.horizonDays;
  if (typeof saved.welcomeSeen === 'boolean') state.welcomeSeen = saved.welcomeSeen;
  if (typeof saved.returningJourney === 'string') state.returningJourney = saved.returningJourney;

  if (saved.profile && typeof saved.profile === 'object') {
    const baseP = defaultProfile();
    const legacyGifts = Array.isArray(saved.profile.customGifts) ? saved.profile.customGifts.slice(0, 8) : [];
    const customByDeck = normalizeCustomByDeck(saved.profile.customByDeck, legacyGifts);
    const mergedGifts = [...new Set([...legacyGifts, ...Object.values(customByDeck).flat()])].slice(0, 18);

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
      customGifts: mergedGifts,
      customByDeck,
      recentHelpAskTimestamps: Array.isArray(saved.profile.recentHelpAskTimestamps)
        ? saved.profile.recentHelpAskTimestamps
        : [],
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
      goodNewsFeed: Array.isArray(saved.liveCollections.goodNewsFeed) ? saved.liveCollections.goodNewsFeed : baseLive.goodNewsFeed,
      activeMyRequests: Array.isArray(saved.liveCollections.activeMyRequests) ? saved.liveCollections.activeMyRequests : baseLive.activeMyRequests,
      teamKeys: Array.isArray(saved.liveCollections.teamKeys) ? saved.liveCollections.teamKeys : baseLive.teamKeys,
      auditLog: Array.isArray(saved.liveCollections.auditLog) ? saved.liveCollections.auditLog : baseLive.auditLog
    };
  }
  if (Array.isArray(saved.demoCareQueue)) demoCollections.careQueue = saved.demoCareQueue;
  if (Array.isArray(saved.demoMyUpcoming)) demoCollections.myUpcoming = saved.demoMyUpcoming;
  if (Array.isArray(saved.valleyBridgeQueue)) demoCollections.valleyBridgeQueue = saved.valleyBridgeQueue;
  if (Array.isArray(saved.impactLog)) demoCollections.impactLog = saved.impactLog;
  if (Array.isArray(saved.goodNewsFeed)) demoCollections.goodNewsFeed = saved.goodNewsFeed;
  if (Array.isArray(saved.activeMyRequests)) demoCollections.activeMyRequests = saved.activeMyRequests;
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

// Preserved export names for backward compatibility across existing modules
export function migrateStorageToV196() {
  migrateStorageToV198();
}

export function migrateStorageToV201() {
  migrateStorageToV198();
}

function applyDocumentFlags() {
  if (typeof document === 'undefined' || !document.documentElement) return;
  const root = document.documentElement;
  const themeVal = THEME_MODES.includes(state.theme) ? state.theme : 'daylight';
  const cfg = getConfig();
  const rawAccent = ACCENT_PRESETS.includes(cfg.accentPreset) ? cfg.accentPreset : cfg.brandAccent;
  const accentVal = ACCENT_PRESETS.includes(rawAccent) ? rawAccent : 'evergreen';
  const scaleVal = FONT_SCALES.includes(Number(state.fontScale)) ? Number(state.fontScale) : 100;

  root.setAttribute('data-theme', themeVal);
  root.setAttribute('data-accent', accentVal);
  root.setAttribute('data-font-scale', String(scaleVal));
  root.setAttribute('data-layer', state.layer || 'l1');
  root.setAttribute('data-practice-mode', String(Boolean(cfg.practiceMode)));
  if (typeof window !== 'undefined' && window._v3061CapturedVisit === 'senior-fridge') {
    state.largeSimpleView = true;
    state.easyView = true;
    state.steadyTouch = true;
  }
  root.setAttribute('data-easy-view', String(Boolean(state.easyView)));
  root.setAttribute('data-calm', String(Boolean(state.calmDisplay)));
  root.setAttribute('data-low-signal', String(Boolean(state.lowSignal)));
  root.setAttribute('data-low-overwhelm', String(Boolean(state.lowOverwhelm)));
  root.setAttribute('data-steady-touch', String(Boolean(state.steadyTouch || state.easyView || state.largeSimpleView)));
  root.setAttribute('data-large-simple', String(Boolean(state.largeSimpleView)));
  root.setAttribute('data-speech-rate', String(state.speechRate || 1));
  root.setAttribute('data-vigil', String(isVigilPacingActive()));
  root.lang = state.lang || 'en';
  root.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  if (typeof window !== 'undefined') {
    window.__SPLICE_LOW_SIGNAL__ = Boolean(state.lowSignal);
  }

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

let calmWatchdogWired = false;
function wireCalmWatchdog() {
  if (calmWatchdogWired || typeof window === 'undefined') return;
  calmWatchdogWired = true;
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

function applyQueryRobotsShield(hasSensitiveQuery) {
  if (typeof document === 'undefined' || !hasSensitiveQuery || typeof document.querySelector !== 'function') return;
  let robotsMeta = document.getElementById('spliceRobotsMeta');
  if (!robotsMeta && document.head && typeof document.createElement === 'function') {
    robotsMeta = document.createElement('meta');
    robotsMeta.id = 'spliceRobotsMeta';
    robotsMeta.setAttribute('name', 'robots');
    document.head.appendChild(robotsMeta);
  }
  if (robotsMeta && typeof robotsMeta.setAttribute === 'function') {
    robotsMeta.setAttribute('content', 'noindex, nofollow');
  }
}

export function initState() {
  const rawSearch = typeof window !== 'undefined' ? (window.location?.search || '') : '';
  const params = new URLSearchParams(rawSearch);
  const urlRequestedOps = params.get('ops') === '1';
  let sessionOps = false;
  let leaderVerified = false;
  try {
    sessionOps = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('splice_ops_session') === '1';
    leaderVerified = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('splice_leader_verified') === '1';
  } catch { /* ignore */ }

  if (urlRequestedOps) {
    try { sessionStorage?.setItem('splice_ops_session', '1'); } catch { /* ignore */ }
    // Scrub ?ops=1 from visible URL bar so copy-pasted links never leak ?ops=1 publicly
    try {
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        const cleanParams = new URLSearchParams(rawSearch);
        cleanParams.delete('ops');
        const qs = cleanParams.toString();
        const nextUrl = (window.location.pathname || '/') + (qs ? '?' + qs : '');
        window.history.replaceState({}, '', nextUrl);
      }
    } catch { /* ignore */ }
  }

  if (rawSearch) {
    applyQueryRobotsShield(true);
  }

  migrateStorageToV198();

  const practiceActive = Boolean((state.configByTenant[state.tenantId] || defaultConfig()).practiceMode);
  state.opsSession = Boolean((urlRequestedOps || sessionOps) && (practiceActive || leaderVerified));
  state.opsEnabled = state.opsSession;
  if (urlRequestedOps || sessionOps) state.pilotLensCollapsed = false;

  loadCachedDynamicTenants();
  const rawChurchParam = String(params.get('church') || '').trim().toLowerCase();
  if (rawChurchParam && /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(rawChurchParam)) {
    const isDemoSlug = rawChurchParam === "meadowbrook" || rawChurchParam === "harbor";
    if (!TENANT_CATALOG[rawChurchParam]) {
      const pretty = rawChurchParam.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
      TENANT_CATALOG[rawChurchParam] = {
        id: rawChurchParam, slug: rawChurchParam, name: pretty, city: "", stateCode: "MN", zipCode: "", timezone: detectLocalTimezone(), carePhone: "", inviteCode: ""
      };
    }
    if (!isDemoSlug || state.opsSession) {
      state.tenantId = rawChurchParam;
      if (!isDemoSlug && !state.configByTenant[rawChurchParam]) {
        state.configByTenant[rawChurchParam] = { ...defaultConfig(), practiceMode: false, quietLaunchMode: true };
      }
      migrateStorageToV198();
      if (!isDemoSlug) state.configByTenant[rawChurchParam].practiceMode = false;
      let verifiedLeaderTenant = "";
      try { verifiedLeaderTenant = sessionStorage?.getItem("splice_leader_tenant") || localStorage?.getItem("splice_leader_tenant") || ""; } catch {}
      const scopedLeaderOk = Boolean(leaderVerified && (!verifiedLeaderTenant || verifiedLeaderTenant === rawChurchParam));
      const targetPractice = Boolean(isDemoSlug && (state.configByTenant[state.tenantId] || defaultConfig()).practiceMode);
      state.opsSession = Boolean((urlRequestedOps || sessionOps) && (targetPractice || scopedLeaderOk));
      state.opsEnabled = Boolean(targetPractice ? state.opsSession : scopedLeaderOk);
      if (scopedLeaderOk) {
        let savedRole = "pastor";
        try { savedRole = sessionStorage?.getItem("splice_leader_role") || localStorage?.getItem("splice_leader_role") || "pastor"; } catch {}
        state.pilotPersona = savedRole === "care_team" ? "care_lead" : "pastor";
      }
    }
  }

  const campusParam = params.get('campus');
  if (campusParam) {
    state.campusId = String(campusParam).replace(/[^a-z0-9_-]/gi, '') || 'main';
  }

  const roleParam = params.get('role');
  if (state.opsEnabled && roleParam && LAYERS[roleParam]) {
    state.layer = roleParam;
    state.tab = LAYERS[roleParam].tabs[0].id;
  }

  const modeParam = params.get('mode');
  const doorParam = params.get('door');
  const carePageParam = params.get('carepage');
  const goParam = params.get('go');

  const vendorVerifyParam = params.get('vendor_verify');
  const shareTargetParam = params.get('share_target');
  const sharedTitleParam = params.get('shared_title') || params.get('shared_text') || params.get('shared_url') || '';
  if (vendorVerifyParam || shareTargetParam || sharedTitleParam) {
    state.bypassWelcome = true;
  }
  if (modeParam === 'kiosk') {
    state.entryMode = 'kiosk';
    state.layer = 'guest';
    state.tab = 'welcome';
    state.bypassWelcome = true;
  } else if (modeParam === 'pew' || modeParam === 'guest') {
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

  if (params.get('fresh') === '1' && (practiceActive || state.opsSession)) {
    resetCurrentMemberProfile({ reopenWelcome: false, silent: true });
    try {
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('fresh');
        window.history.replaceState(window.history.state || {}, '', cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
    } catch { /* ignore history restrictions */ }
  }
  syncUnifiedSpaceFromLayerTab();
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
  const cfg = getConfig();
  const overrideName = String(cfg.churchNameOverride || cfg.churchName || '').trim();
  const overrideCity = String(cfg.cityOverride || cfg.city || '').trim();
  const overrideState = String(cfg.stateCodeOverride || '').trim().toUpperCase();
  const overrideZip = String(cfg.zipCode || cfg.churchZip || '').trim();
  const overridePhone = String(cfg.carePhoneOverride || '').trim();
  const overrideInvite = String(cfg.inviteCode || '').trim();
  const zipDerivedState = /^\d{5}$/.test(overrideZip) ? deriveStateFromZip(overrideZip) : '';
  const hasCustomChurch = Boolean(overrideName || cfg.churchWebsiteUrl);
  const resolvedState = overrideState || zipDerivedState || (hasCustomChurch ? '' : base.stateCode);
  const resolvedZip = overrideZip || ((!overrideState && !hasCustomChurch) ? base.zipCode : '');
  const resolvedCity = overrideCity
    ? (resolvedState && !overrideCity.toUpperCase().endsWith(', ' + resolvedState) ? `${overrideCity}, ${resolvedState}` : overrideCity)
    : (resolvedState && resolvedState !== base.stateCode ? `${resolvedState} Community` : (hasCustomChurch ? '' : base.city));
  const hasCustomCoords = Number.isFinite(Number(cfg.churchLat)) && Number.isFinite(Number(cfg.churchLng)) && Number(cfg.churchLat) !== 0;
  const resolvedLat = hasCustomCoords ? Number(cfg.churchLat) : ((overrideState || zipDerivedState || hasCustomChurch) ? null : base.lat);
  const resolvedLng = hasCustomCoords ? Number(cfg.churchLng) : ((overrideState || zipDerivedState || hasCustomChurch) ? null : base.lng);
  return {
    ...base,
    name: overrideName || base.name,
    city: resolvedCity,
    stateCode: resolvedState,
    zipCode: resolvedZip,
    lat: resolvedLat,
    lng: resolvedLng,
    sizeTier: state.pilotScale || base.sizeTier,
    carePhone: overridePhone || base.carePhone,
    inviteCode: overrideInvite || base.inviteCode
  };
}

export function getAllTenants() {
  return Object.values(TENANT_CATALOG);
}

export function setTenant(id) {
  if ((!state.opsEnabled && !state.opsSession) || !TENANT_CATALOG[id]) return;
  state.tenantId = id;
  if (!state.configByTenant[id]) state.configByTenant[id] = defaultConfig();
  try {
    const savedRaw = localStorage.getItem(getTenantStorageKey(id));
    if (savedRaw) hydrateSavedSnapshot(JSON.parse(savedRaw));
  } catch { /* keep defaults */ }
  setStorageScope(getStorageScope());
  applyPilotScaleDemoCollections(state.pilotScale, id);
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
  clearTenantV29Keys(state.tenantId);
  state.configByTenant[state.tenantId] = defaultConfig();
  Object.assign(demoCollections, createDemoCollections());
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
  if (!state.opsEnabled) return ['l1'];
  if (!isPracticeMode()) {
    try {
      const verified = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('splice_leader_verified') === '1';
      if (!verified && !state.leaderVerified) return ['l1'];
    } catch {
      if (!state.leaderVerified) return ['l1'];
    }
  }
  return ['l1', 'l15', 'l2', 'l3', 'guest'];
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
  const run = () => {
    state.layer = layerId;
    state.tab = tabId ? resolveTabId(LAYERS[layerId], tabId) : LAYERS[layerId].tabs[0].id;
    syncUnifiedSpaceFromLayerTab();
    applyDocumentFlags();
    notify();
  };
  const reduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && !reduced) {
    try {
      const vt = document.startViewTransition(run);
      vt?.ready?.catch?.(() => {});
      vt?.updateCallbackDone?.catch?.(() => {});
      vt?.finished?.catch?.(() => {});
      return;
    } catch { /* sync fallback */ }
  }
  run();
}

export function setTab(tabId) {
  if (UNIFIED_SPACE_IDS.has(tabId)) {
    setSpace(tabId);
    return;
  }
  const layerDef = LAYERS[state.layer] || LAYERS.l1;
  const mapped = TAB_ALIASES[tabId] || tabId;
  if (layerDef.tabs.some(t => t.id === mapped)) {
    state.tab = mapped;
    syncUnifiedSpaceFromLayerTab();
    notify();
    return;
  }
  if (LAYERS.l1.tabs.some(t => t.id === mapped)) {
    setLayer('l1', mapped);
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
  updateTenantConfig({ accentPreset: preset, brandAccent: preset });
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
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('calm-active', state.calmMode);
  }
  touchActivity();

  if (calmInterval) {
    window.clearInterval(calmInterval);
    calmInterval = null;
  }
  if (state.calmMode && typeof window !== 'undefined') {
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

/**
 * Zero-Bounce In-Place Profile Persistence:
 * Saves `state.profile` immediately without firing global `notify()` listeners,
 * preventing `<main>` teardown and eliminating scroll jumps on chip/deck clicks.
 */
export function saveProfileSilent() {
  if (state.profile?.customByDeck) {
    state.profile.customGifts = [
      ...new Set(Object.values(state.profile.customByDeck).flat().filter(Boolean))
    ].slice(0, 18);
  }
  syncActiveCollections();
  persistState();
}

export function setWeekFeeling(feelingId, { silent = true } = {}) {
  const valid = WEEK_FEELING_OPTIONS.some(o => o.id === feelingId) ? feelingId : 'steady';
  state.profile.howThisWeekFeels = valid;
  state.profile.lowEnergyDay = valid === 'heavy_week' || valid === 'quiet_checkin';
  if (valid === 'quiet_checkin') {
    const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
    const alreadyOpen = active.careQueue.some(q => q.category === 'quiet_signal' && q.status === 'open');
    if (!alreadyOpen) {
      active.careQueue.unshift({
        id: `q_feel_${Date.now()}`,
        label: 'Quiet Check-In Signal — Household Requested Gentle Reach-Out',
        tier: `${getTerm('careLead', 'Care Lead')} Quiet Touch`,
        category: 'quiet_signal',
        status: 'open',
        waitingMins: 0,
        isProxy: false,
        proxyConsented: true,
        careStage: 'stabilize'
      });
    }
  }
  if (silent) saveProfileSilent();
  else notify();
}

export function attestVolunteerDriver() {
  state.profile.driverInsuranceConfirmed = true;
  state.profile.driverAttestedAt = new Date().toISOString().slice(0, 10);
  saveProfileSilent();
}

/**
 * Soft Care-Lead Cooldown Check (>2 non-crisis peer asks in 30 days)
 * Never blocks a member; simply flags Ask #3+ for warm L2 Care Lead triage before open-board broadcast.
 */
export function recordAndEvaluatePeerHelpAsk() {
  const now = Date.now();
  const window30d = 30 * 86400000;
  const threshold = Math.max(1, Number(getConfig().repeatAskThreshold30d) || 2);
  const history = Array.isArray(state.profile.recentHelpAskTimestamps)
    ? state.profile.recentHelpAskTimestamps.filter(ts => now - Number(ts) <= window30d)
    : [];
  const nextCount = history.length + 1;
  state.profile.recentHelpAskTimestamps = [...history, now];
  saveProfileSilent();
  return {
    countIn30d: nextCount,
    threshold,
    routeToTriageHold: nextCount > threshold
  };
}

export function pushGoodNewsItem({ kind = 'Answered Prayer', author = 'Church Neighbor', text = '', visibility = 'church_wall', requiresReview = false } = {}) {
  const cleanText = String(text || '').trim().slice(0, 240);
  if (!cleanText) return null;
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  const entry = {
    id: `gn_${Date.now()}`,
    kind: String(kind || 'Answered Prayer'),
    author: String(author || 'Church Neighbor').trim().slice(0, 40),
    text: cleanText,
    visibility,
    rejoiceCount: 1,
    status: requiresReview ? 'review_hold' : 'approved',
    createdAt: 'Just now'
  };
  active.goodNewsFeed.unshift(entry);
  active.goodNewsFeed = active.goodNewsFeed.slice(0, 30);
  syncActiveCollections();
  notify();
  return entry;
}

export function celebrateGoodNewsItem(id, { silent = true } = {}) {
  syncActiveCollections();
  const found = state.goodNewsFeed.find(g => g.id === id);
  if (!found) return 0;
  found.rejoiceCount = Number(found.rejoiceCount || 0) + 1;
  if (silent) persistState();
  else notify();
  return found.rejoiceCount;
}

export function pushMyCareTracker({ id = `req_${Date.now()}`, title = 'Neighbor Support Request', windowLabel = 'This Week', stage = 1, helperName = '' } = {}) {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  const item = {
    id,
    title,
    windowLabel,
    stage: Math.min(3, Math.max(1, Number(stage) || 1)),
    helperName,
    createdAt: 'Today'
  };
  active.activeMyRequests.unshift(item);
  active.activeMyRequests = active.activeMyRequests.slice(0, 5);
  syncActiveCollections();
  persistState();
  return item;
}

export function advanceMyCareTracker(id, stage = 2, helperName = '') {
  syncActiveCollections();
  const found = state.activeMyRequests.find(r => r.id === id);
  if (!found) return;
  if (stage >= 4) {
    const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
    active.activeMyRequests = active.activeMyRequests.filter(r => r.id !== id);
  } else {
    found.stage = stage;
    if (helperName) found.helperName = helperName;
  }
  syncActiveCollections();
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
    careStage: 'stabilize',
    ...item
  });
  notify();
  return id;
}

export function cancelCareQueueItem(id) {
  const active = isPracticeMode() ? demoCollections : getLiveCollections(state.tenantId);
  active.careQueue = active.careQueue.filter(q => q.id !== id);
  active.activeMyRequests = active.activeMyRequests.filter(r => r.id !== id);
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
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (typeof window !== 'undefined' && window.matchMedia?.('(display-mode: standalone)').matches) ||
    navigator.standalone === true;
  return isIos && !standalone;
}
// ===== v22.2.0 WAVE 1 (CHUNK W1-1): UNIFIED 5-SPACE SPINE, LEGACY_ROUTE_MAP & PILOT LENS =====
export const UNIFIED_SPACES = Object.freeze([
  {
    id: 'porch',
    icon: '\u{1F3E0}',
    label: 'Porch',
    i18nKey: 'space_porch',
    purposeKey: 'purpose_space_porch',
    purpose: 'Ask for a practical hand, lift up prayer or good news, talk privately with a pastor, or see what is coming up this week.'
  },
  {
    id: 'pitchin',
    icon: '\u{1F91D}',
    label: 'Pitch In',
    i18nKey: 'space_pitchin',
    purposeKey: 'purpose_space_pitchin',
    purpose: 'Step in for a 20-minute neighbor favor, check entrusted household visits, borrow from the tool shed, or share everyday know-how.'
  },
  {
    id: 'together',
    icon: '\u{1F372}',
    label: 'Together',
    i18nKey: 'space_together',
    purposeKey: 'purpose_space_together',
    purpose: 'Share an easy meal, walk into Sunday alongside a friend, or rally around a recovering family\u2019s Care Page.'
  },
  {
    id: 'mypass',
    icon: '\u{1F49B}',
    label: 'My House',
    dockLabel: 'My House',
    i18nKey: 'space_mypass',
    purposeKey: 'purpose_space_mypass',
    purpose: 'Set how you and your house enjoy serving, resting, and walking through heavy weeks—with quiet hours, whole-life gifts, and offline readiness.'
  },
  {
    id: 'desk',
    icon: '\u{1F9ED}',
    label: 'Care Desk',
    dockLabel: 'Desk',
    i18nKey: 'space_desk',
    purposeKey: 'purpose_space_desk',
    leaderOnly: true,
    purpose: 'Coordinate incoming care requests, protect volunteer pace, review your morning pastor brief, and manage church safeguards.'
  }
]);

const UNIFIED_SPACE_IDS = new Set(UNIFIED_SPACES.map(s => s.id));

export const LEGACY_ROUTE_MAP = Object.freeze({
  'my-house': { space: 'mypass', layer: 'l1', tab: 'mycare' },
  myhouse: { space: 'mypass', layer: 'l1', tab: 'mycare' },
  porch: { space: 'porch', layer: 'l1', tab: 'home' },
  peek: { space: 'guest', layer: 'guest', tab: 'welcome' },
  connect: { space: 'together', layer: 'l1', tab: 'gather', sub: 'sunday' },
  'senior-fridge': { space: 'porch', layer: 'l1', tab: 'home' },
  'cooler-return': { space: 'pitchin', layer: 'l1', tab: 'serve' },
  'friend-offer': { space: 'together', layer: 'l1', tab: 'gather', sub: 'tides' },
  'group-ring': { space: 'together', layer: 'l1', tab: 'gather', sub: 'tides' },
  home: { space: 'porch', layer: 'l1', tab: 'home' },
  pitchin: { space: 'pitchin', layer: 'l1', tab: 'serve' },
  'pitch-in': { space: 'pitchin', layer: 'l1', tab: 'serve' },
  serve: { space: 'pitchin', layer: 'l1', tab: 'serve' },
  helper: { space: 'pitchin', layer: 'l15', tab: 'queue' },
  'my-households': { space: 'pitchin', layer: 'l15', tab: 'queue' },
  'visit-tools': { space: 'pitchin', layer: 'l15', tab: 'kit' },
  together: { space: 'together', layer: 'l1', tab: 'gather' },
  gather: { space: 'together', layer: 'l1', tab: 'gather' },
  'shared-table': { space: 'together', layer: 'l1', tab: 'gather', sub: 'weekend' },
  'open-table': { space: 'together', layer: 'l1', tab: 'gather', sub: 'weekend' },
  'open-tables': { space: 'together', layer: 'l1', tab: 'gather', sub: 'weekend' },
  mypass: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  'my-pass': { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  'my-household': { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  myhousehold: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  'my-preferences': { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  mycare: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  'strengths-interests': { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  shape: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'card' },
  boundaries: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  privacy: { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  'quiet-hours': { space: 'mypass', layer: 'l1', tab: 'mycare', sub: 'boundaries' },
  desk: { space: 'desk', layer: 'l3', tab: 'overview' },
  'care-desk': { space: 'desk', layer: 'l2', tab: 'active' },
  'pastor-desk': { space: 'desk', layer: 'l3', tab: 'overview' },
  'morning-brief': { space: 'desk', layer: 'l3', tab: 'overview' },
  overview: { space: 'desk', layer: 'l3', tab: 'overview' },
  snapshot: { space: 'desk', layer: 'l3', tab: 'overview' },
  mission: { space: 'desk', layer: 'l3', tab: 'mission' },
  reach: { space: 'desk', layer: 'l3', tab: 'mission' },
  map: { space: 'desk', layer: 'l3', tab: 'mission' },
  outreach: { space: 'desk', layer: 'l3', tab: 'outreach' },
  setup: { space: 'desk', layer: 'l3', tab: 'setup' },
  configure: { space: 'desk', layer: 'l3', tab: 'setup' },
  pew: { space: 'guest', layer: 'guest', tab: 'welcome' },
  guest: { space: 'guest', layer: 'guest', tab: 'welcome' }
});

export const PILOT_SCALE_PRESETS = Object.freeze([
  {
    id: 'chapel_45',
    tierKey: 'seed',
    shortLabel: 'Seed (<50)',
    badgeLabel: 'Seed / Chapel (<50) · Bivocational',
    campusId: 'main',
    configPatch: {
      bivocationalMode: true,
      areaLabel: 'Local Area',
      pastorDelegations: { careQueue: false, careFund: false, driftWatch: false, teamCoverage: false, prayerWall: false, outreach: false }
    },
    toast: 'Pilot Lens: Seed / Chapel (<50) — bivocational pace active ($0 forever Seed tier).'
  },
  {
    id: 'small_95',
    tierKey: 'small',
    shortLabel: 'Small (50–125)',
    badgeLabel: 'Small Church (50–125) · Single-Pastor Relief',
    campusId: 'main',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Local Area',
      pastorDelegations: { careQueue: true, careFund: false, driftWatch: false, teamCoverage: true, prayerWall: true, outreach: false }
    },
    toast: 'Pilot Lens: Small Church (50–125) — deacon peer favors relieve solo-pastor overload.'
  },
  {
    id: 'midsize_180',
    tierKey: 'midsize',
    shortLabel: 'Mid-Size (126–250)',
    badgeLabel: 'Mid-Size (126–250) · 12-Home Care Teams',
    campusId: 'main',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Neighborhood',
      pastorDelegations: { careQueue: true, careFund: false, driftWatch: true, teamCoverage: true, prayerWall: true, outreach: false }
    },
    toast: 'Pilot Lens: Mid-Size Church (126–250) — 12-home Care Teams & Care Lead rotation active.'
  },
  {
    id: 'large_420',
    tierKey: 'large',
    shortLabel: 'Large (251–600)',
    badgeLabel: 'Large Church (251–600) · Care Team & Groups',
    campusId: 'main',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Neighborhood',
      pastorDelegations: { careQueue: true, careFund: true, driftWatch: true, teamCoverage: true, prayerWall: true, outreach: false }
    },
    toast: 'Pilot Lens: Large Church (251–600) — Small-Group-first care & Care Fund guardrails active.'
  },
  {
    id: 'larger_850',
    tierKey: 'larger',
    shortLabel: 'Larger (601–1.5k)',
    badgeLabel: 'Larger Church (601–1,500) · Zone Care Leads',
    campusId: 'main',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Neighborhood',
      pastorDelegations: { careQueue: true, careFund: true, driftWatch: true, teamCoverage: true, prayerWall: true, outreach: true }
    },
    toast: 'Pilot Lens: Larger Church (601–1,500) — Neighborhood Care Leads & 8-hr escalation active.'
  },
  {
    id: 'regional_1800',
    tierKey: 'very_large',
    shortLabel: 'Very Large (1.5k+)',
    badgeLabel: 'Very Large (1,500+) · Parish Care Desks',
    campusId: 'main',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Neighborhood',
      pastorDelegations: { careQueue: true, careFund: true, driftWatch: true, teamCoverage: true, prayerWall: true, outreach: true }
    },
    toast: 'Pilot Lens: Very Large Church (1,500+) — Parish Care Desks & Regional Church Mesh active.'
  },
  {
    id: 'multicampus_900',
    tierKey: 'multicampus',
    shortLabel: 'Multi-Campus',
    badgeLabel: 'Multi-Campus (2+ Sites) · Campus Desks',
    campusId: 'north_campus',
    configPatch: {
      bivocationalMode: false,
      areaLabel: 'Campus',
      pastorDelegations: { careQueue: true, careFund: true, driftWatch: true, teamCoverage: true, prayerWall: true, outreach: true }
    },
    toast: 'Pilot Lens: Multi-Campus (2+ Sites) — delegated Campus Desks & cross-site routing active.'
  }
]);

export const PILOT_PERSONAS = Object.freeze([
  { id: 'member', label: 'Member' },
  { id: 'helper', label: 'Helper' },
  { id: 'care_lead', label: 'Care Lead' },
  { id: 'pastor', label: 'Pastor' },
  { id: 'pew_guest', label: '\u{1F4F1} Pew Scan' }
]);

export function deriveSpaceFromLayerTab(layerId = state.layer, tabId = state.tab) {
  if (layerId === 'guest') return 'guest';
  if (layerId === 'l15') return 'pitchin';
  if (layerId === 'l2' || layerId === 'l3') return 'desk';
  if (tabId === 'serve') return 'pitchin';
  if (tabId === 'gather') return 'together';
  if (tabId === 'mycare') return 'mypass';
  return 'porch';
}

function syncUnifiedSpaceFromLayerTab() {
  state.space = deriveSpaceFromLayerTab(state.layer, state.tab);
  if (state.layer === 'l15') {
    state.pitchInMode = state.tab;
  } else if (state.layer === 'l1' && state.tab === 'serve') {
    state.pitchInMode = 'serve';
  } else if (state.layer === 'l2' || state.layer === 'l3') {
    state.deskLayer = state.layer;
    state.deskTabByLayer = { ...(state.deskTabByLayer || {}), [state.layer]: state.tab };
  }
}

export function canAccessHelperTools() {
  if (isPracticeMode() || state.opsSession) {
    return ['helper', 'care_lead', 'pastor'].includes(state.pilotPersona) || ['l15', 'l2', 'l3'].includes(state.layer);
  }
  const hats = getAuthorizedHats();
  return hats.includes('l15') || hats.includes('l2') || hats.includes('l3');
}

export function canAccessDesk() {
  if (isPracticeMode() || state.opsSession) {
    return ['care_lead', 'pastor'].includes(state.pilotPersona) || ['l2', 'l3'].includes(state.layer);
  }
  const hats = getAuthorizedHats();
  return hats.includes('l2') || hats.includes('l3');
}

export function getVisibleUnifiedSpaces() {
  const deskOk = canAccessDesk();
  return UNIFIED_SPACES.filter(sp => !sp.leaderOnly || deskOk);
}

export function resolveUnifiedRoute(rawSlug) {
  let input = rawSlug;
  if (!input && typeof window !== 'undefined' && window.location?.search) {
    try { input = new URLSearchParams(window.location.search).get('visit') || ''; } catch { /* ignore */ }
  }
  const key = String(input || '').trim().toLowerCase();
  return LEGACY_ROUTE_MAP[key] || null;
}

export function setSpace(spaceId, opts = {}) {
  const clean = String(spaceId || '').trim().toLowerCase();
  if (clean === 'guest') {
    state.entryMode = opts.entryMode || 'pew';
    setLayer('guest', 'welcome');
    return true;
  }
  if (!UNIFIED_SPACE_IDS.has(clean)) return false;
  if (clean === 'desk' && !canAccessDesk()) return false;
  state.entryMode = 'standard';
  if (clean === 'porch') {
    setLayer('l1', 'home');
  } else if (clean === 'pitchin') {
    const mode = opts.helperTab || state.pitchInMode || 'serve';
    if (mode !== 'serve' && canAccessHelperTools() && LAYERS.l15.tabs.some(t => t.id === mode)) {
      setLayer('l15', mode);
    } else {
      state.pitchInMode = 'serve';
      setLayer('l1', 'serve');
    }
  } else if (clean === 'together') {
    setLayer('l1', 'gather');
  } else if (clean === 'mypass') {
    setLayer('l1', 'mycare');
  } else if (clean === 'desk') {
    const hats = getAuthorizedHats();
    let targetLayer = opts.deskLayer || state.deskLayer || 'l3';
    if (targetLayer === 'l3' && !hats.includes('l3') && !(isPracticeMode() && state.pilotPersona === 'pastor')) {
      targetLayer = 'l2';
    }
    const targetTab = opts.deskTab || state.deskTabByLayer?.[targetLayer] || LAYERS[targetLayer].tabs[0].id;
    setLayer(targetLayer, targetTab);
  }
  return true;
}

const PILOT_SCALE_ALIASES = Object.freeze({
  seed: 'chapel_45', micro: 'chapel_45',
  small: 'small_95',
  mid: 'midsize_180', midsize: 'midsize_180',
  large: 'large_420',
  larger: 'larger_850',
  xl: 'regional_1800', mega: 'regional_1800', very_large: 'regional_1800',
  multicampus: 'multicampus_900', multi_campus: 'multicampus_900'
});

export function setPilotScale(scaleId) {
  if (!isPracticeMode() && !state.opsEnabled) return null;
  const resolvedId = PILOT_SCALE_ALIASES[scaleId] || scaleId;
  const preset = PILOT_SCALE_PRESETS.find(p => p.id === resolvedId);
  if (!preset) return null;
  state.pilotScale = preset.id;
  state.campusId = preset.campusId;
  applyPilotScaleDemoCollections(preset.id, state.tenantId);
  setStorageScope(getStorageScope());
  updateTenantConfig(preset.configPatch);
  return preset;
}

export function setPilotPersona(personaId) {
  // Strict security wall: live non-practice tenants cannot elevate roles via Pilot Lens without authenticated opsEnabled
  if (!isPracticeMode() && !state.opsEnabled) return false;
  const valid = PILOT_PERSONAS.find(p => p.id === personaId);
  if (!valid) return false;
  state.pilotPersona = valid.id;
  if (valid.id === 'member') {
    if (isPracticeMode()) state.opsEnabled = false;
    state.pitchInMode = 'serve';
    setLayer('l1', state.space === 'desk' || state.layer !== 'l1' ? 'home' : state.tab);
  } else if (valid.id === 'helper') {
    if (isPracticeMode()) state.opsEnabled = true;
    state.pitchInMode = 'queue';
    setLayer('l15', 'queue');
  } else if (valid.id === 'care_lead') {
    if (isPracticeMode()) state.opsEnabled = true;
    state.deskLayer = 'l2';
    setLayer('l2', state.deskTabByLayer?.l2 || 'active');
  } else if (valid.id === 'pastor') {
    if (isPracticeMode()) state.opsEnabled = true;
    state.deskLayer = 'l3';
    setLayer('l3', state.deskTabByLayer?.l3 || 'overview');
  } else if (valid.id === 'pew_guest') {
    state.entryMode = 'pew';
    state.bypassWelcome = true;
    setLayer('guest', 'welcome');
  }
  return true;
}

export function togglePilotLensCollapsed() {
  state.pilotLensCollapsed = !state.pilotLensCollapsed;
  notify();
  return state.pilotLensCollapsed;
}

// ===== v22.2.1 WAVE 1 (CHUNK W1-2): CIRCADIAN CANDLELIGHT VIGIL, LOW-OVERWHELM & STEADY-TOUCH STATE =====
export function isCircadianVigilHour(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const hr = d.getHours();
  const min = d.getMinutes();
  // Active from 10:30 PM (22:30) through 5:29 AM (before 5:30 AM)
  if (hr === 22) return min >= 30;
  if (hr === 23 || hr < 5) return true;
  if (hr === 5) return min < 30;
  return false;
}

export function isVigilPacingActive(now = new Date()) {
  if (state.vigilOverride === 'on') return true;
  if (state.vigilOverride === 'off') return false;
  return isCircadianVigilHour(now);
}

export function setVigilOverride(mode = 'auto') {
  if (!['auto', 'on', 'off'].includes(mode)) return;
  state.vigilOverride = mode;
  applyDocumentFlags();
  notify();
}

export function toggleLowOverwhelm() {
  state.lowOverwhelm = !state.lowOverwhelm;
  applyDocumentFlags();
  notify();
  return state.lowOverwhelm;
}

export function toggleSteadyTouch() {
  state.steadyTouch = !state.steadyTouch;
  applyDocumentFlags();
  notify();
  return state.steadyTouch;
}

// ===== v23.1.0 SCALE-AWARE & TENANT-AWARE DEMO COLLECTIONS (45 CHAPEL / 180 MID-SIZE / 900+ MULTI-SITE) =====
export function applyPilotScaleDemoCollections(scaleId = state.pilotScale, tenantId = state.tenantId) {
  if (!isPracticeMode()) return;
  const isGrace = tenantId === 'grace';
  const town = String(getConfig().cityOverride || getTenant().city || 'Local Area').split(',')[0].trim() || 'Local Area';
  if (scaleId === 'chapel_45') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: 'Warm Soup Drop — Mrs. Hanson (' + town + ')', when: 'Thu · 5:30 PM', daysOut: 2, status: 'active' },
      { id: 'u2', type: 'table', title: 'After-Service Fellowship Potluck', when: 'Sun · 11:15 AM', daysOut: 4, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'Porch Soup & Check-In — Post-Clinic Rest (' + town + ')', tier: 'Bivocational Deacon Touch', category: 'meals', status: 'open', waitingMins: 9, isProxy: false, proxyConsented: true, careStage: 'stabilize' }
    ];
  } else if (scaleId === 'small_95') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: 'Clinic Ride & Pharmacy Stop — Mr. Lind (' + town + ')', when: 'Wed · 9:15 AM', daysOut: 1, status: 'active' },
      { id: 'u2', type: 'table', title: 'Sunday Coffee & Newcomer Welcome Table', when: 'Sun · 10:30 AM', daysOut: 4, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'Morning Clinic Ride — Knee Rehab (' + town + ')', tier: 'Deacon Peer Favor', category: 'rides', status: 'open', waitingMins: 14, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: '3-Night Dinner Drop — New Baby Home (' + town + ')', tier: 'Sunday Group Helpers', category: 'meals', status: 'open', waitingMins: 22, isProxy: false, proxyConsented: true, careStage: 'steady_circle' }
    ];
  } else if (scaleId === 'large_420') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: '14-Day Care Tide — Sorenson Recovery (' + town + ')', when: 'Thu · 5:15 PM', daysOut: 1, status: 'active' },
      { id: 'u2', type: 'table', title: 'Young Families Friday Soup Night', when: 'Fri · 6:00 PM', daysOut: 2, status: 'active' },
      { id: 'u3', type: 'serve', title: 'Saturday Widow Yard & Gutter Cleanup', when: 'Sat · 9:00 AM', daysOut: 3, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'Group-First Meal Tide — Outpatient Recovery (' + town + ')', tier: 'Life Group Care Lead', category: 'meals', status: 'open', waitingMins: 12, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: '20-Min Porch Grocery Pick-Up — Flu Week', tier: 'Twin-Seat Neighbor Favor', category: 'help', status: 'open', waitingMins: 18, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q3', label: 'Direct Utility Bridge Review — Essential Utilities', tier: 'Care Fund Two-Signer', category: 'help', status: 'open', waitingMins: 31, isProxy: false, proxyConsented: true, careStage: 'steady_circle' }
    ];
  } else if (scaleId === 'larger_850') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: 'North Zone Meal Tide — Keller Household', when: 'Today · 5:30 PM', daysOut: 1, status: 'active' },
      { id: 'u2', type: 'serve', title: 'Twin-Seat Ramp & Handrail Check', when: 'Fri · 4:30 PM', daysOut: 2, status: 'active' },
      { id: 'u3', type: 'table', title: 'Newcomer 90-Day Porch Lunch', when: 'Sun · 12:15 PM', daysOut: 4, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'North Zone · 14-Day Post-Hospital Care Tide', tier: 'Zone Care Lead', category: 'meals', status: 'open', waitingMins: 10, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: 'West Zone · Senior Walkway & Storm Readiness Crew', tier: 'Neighborhood Squad', category: 'help', status: 'open', waitingMins: 17, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q3', label: 'Caregiver Saturday 2-Hour Errand Breather', tier: 'Screened Care Helper', category: 'rides', status: 'open', waitingMins: 24, isProxy: false, proxyConsented: true, careStage: 'steady_circle' },
      { id: 'q4', label: 'Hospital Family Waiting-Room Visit', tier: 'Pastor On-Call', category: 'crisis', status: 'open', waitingMins: 8, isProxy: false, proxyConsented: true, careStage: 'stabilize' }
    ];
  } else if (scaleId === 'regional_1800') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: 'Parish B Meal Tide — Post-NICU Homecoming', when: 'Today · 5:00 PM', daysOut: 1, status: 'active' },
      { id: 'u2', type: 'serve', title: 'County Storm Generator & Senior Wellness Check', when: 'Sat · 8:00 AM', daysOut: 3, status: 'active' },
      { id: 'u3', type: 'table', title: 'Parish C Shared Sunday Dinner Table', when: 'Sun · 5:00 PM', daysOut: 4, status: 'active' },
      { id: 'u4', type: 'serve', title: '9:00 AM Sensory & Mobility Welcome Buddy', when: 'Sun · 8:40 AM', daysOut: 4, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'Parish A · 14-Day Oncology Meal & Ride Tide', tier: 'Parish Care Desk', category: 'meals', status: 'open', waitingMins: 9, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: 'Parish B · Twin Newborn Sibling School Drop-Off', tier: 'Screened Family Squad', category: 'rides', status: 'open', waitingMins: 15, isProxy: false, proxyConsented: true, careStage: 'steady_circle' },
      { id: 'q3', label: 'Parish C · Veteran Career & Benefits Warm Intro', tier: 'Ask-First Mentor Bridge', category: 'help', status: 'open', waitingMins: 21, isProxy: false, proxyConsented: true, careStage: 'steady_circle' },
      { id: 'q4', label: 'Parish D · Direct-to-Landlord Housing Bridge', tier: 'Benevolence Two-Signer', category: 'help', status: 'open', waitingMins: 28, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q5', label: 'Regional Hospital ICU Pastoral Visit (Spanish)', tier: 'Ordained Pastor On-Call', category: 'crisis', status: 'open', waitingMins: 6, isProxy: false, proxyConsented: true, careStage: 'stabilize' }
    ];
  } else if (scaleId === 'multicampus_900') {
    demoCollections.myUpcoming = [
      { id: 'u1', type: 'serve', title: 'North Campus Meal Tide — Alvarez Recovery', when: 'Today · 5:00–6:00 PM', daysOut: 1, status: 'active' },
      { id: 'u2', type: 'table', title: 'West Campus Newcomer Friday Chili Table', when: 'Fri · 6:00 PM', daysOut: 3, status: 'active' },
      { id: 'u3', type: 'serve', title: 'South Corridor Storm Limb & Chainsaw Crew', when: 'Sat · 8:30 AM', daysOut: 4, status: 'active' },
      { id: 'u4', type: 'serve', title: 'Sunday 9:00 AM ASL & Sensory Welcome Buddy', when: 'Sun · 8:45 AM', daysOut: 5, status: 'active' }
    ];
    demoCollections.careQueue = [
      { id: 'q1', label: 'North Campus · Post-Surgery Meal Tide (14 Days)', tier: 'Delegated Care Lead', category: 'meals', status: 'open', waitingMins: 11, isProxy: false, proxyConsented: true, careStage: 'stabilize' },
      { id: 'q2', label: 'West Campus · Newborn Twin Respite & Sibling Ride', tier: 'Screened Family Squad', category: 'rides', status: 'open', waitingMins: 19, isProxy: false, proxyConsented: true, careStage: 'steady_circle' },
      { id: 'q3', label: 'Quiet Check-In · Layoff & Career Transition Mentor', tier: 'Care Lead Warm Intro', category: 'help', status: 'open', waitingMins: 26, isProxy: true, proxyConsented: false, careStage: 'stabilize' },
      { id: 'q4', label: 'East Corridor · Bilingual Spanish Hospital Visit', tier: 'Ordained Pastor On-Call', category: 'crisis', status: 'open', waitingMins: 7, isProxy: false, proxyConsented: true, careStage: 'stabilize' }
    ];
  } else {
    const fresh = createDemoCollections();
    const bespokeUpcoming = getBespokeDemoSeeds(getChurchDNA()).myUpcoming;
    demoCollections.myUpcoming = bespokeUpcoming.map(u => isGrace ? { ...u, title: u.title.replace("Peterson", "Lindqvist (" + town + ")") } : u);
    demoCollections.careQueue = fresh.careQueue;
  }
  syncActiveCollections();
}

// ===== v23.2.0 DYNAMIC SELF-SERVE CHURCH TENANT REGISTRY =====
const DYN_TENANTS_STORAGE_KEY = 'splice_dyn_tenants_v232';

export function isBuiltInDemoTenant(tenantId = state.tenantId) {
  return tenantId === 'westbridge' || tenantId === 'grace';
}

function loadCachedDynamicTenants() {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(DYN_TENANTS_STORAGE_KEY) : null;
    if (!raw) return;
    const map = JSON.parse(raw);
    if (!map || typeof map !== "object") return;
    for (const [slug, meta] of Object.entries(map)) {
      if (!isBuiltInDemoTenant(slug) && meta?.id) TENANT_CATALOG[slug] = meta;
    }
  } catch {}
}

export function registerDynamicTenant(tenantMeta = {}, remoteConfig = null, { activate = true, grantLeaderRole = "" } = {}) {
  const slug = String(tenantMeta.id || tenantMeta.slug || "").trim().toLowerCase();
  if (!slug || !/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug) || isBuiltInDemoTenant(slug)) return false;
  const entry = {
    id: slug,
    slug,
    name: String(tenantMeta.name || slug).slice(0, 72),
    city: String(tenantMeta.city || "").slice(0, 64),
    stateCode: String(tenantMeta.stateCode || "MN").toUpperCase().slice(0, 2),
    zipCode: String(tenantMeta.zipCode || "").slice(0, 12),
    timezone: String(tenantMeta.timezone || detectLocalTimezone()),
    carePhone: String(tenantMeta.carePhone || "").slice(0, 28),
    inviteCode: String(tenantMeta.inviteCode || "").slice(0, 40)
  };
  TENANT_CATALOG[slug] = entry;
  try {
    const existing = JSON.parse(localStorage.getItem(DYN_TENANTS_STORAGE_KEY) || "{}");
    existing[slug] = entry;
    localStorage.setItem(DYN_TENANTS_STORAGE_KEY, JSON.stringify(existing));
  } catch {}

  const baseCfg = state.configByTenant[slug] || defaultConfig();
  state.configByTenant[slug] = {
    ...baseCfg,
    ...(remoteConfig && typeof remoteConfig === "object" ? remoteConfig : {}),
    practiceMode: false,
    brandAccent: remoteConfig?.brandAccent || tenantMeta.brandAccent || baseCfg.brandAccent || "evergreen"
  };

  if (grantLeaderRole) {
    state.opsEnabled = true;
    state.opsSession = true;
    state.pilotPersona = grantLeaderRole === "care_team" ? "care_lead" : "pastor";
    try {
      sessionStorage?.setItem("splice_leader_verified", "1");
      sessionStorage?.setItem("splice_leader_tenant", slug);
      sessionStorage?.setItem("splice_leader_role", grantLeaderRole);
    } catch {}
  }
  if (activate) {
    state.tenantId = slug;
    if (!grantLeaderRole) {
      let verifiedTenant = "";
      try { verifiedTenant = sessionStorage?.getItem("splice_leader_tenant") || localStorage?.getItem("splice_leader_tenant") || ""; } catch {}
      if (verifiedTenant !== slug) {
        state.opsEnabled = false;
        state.opsSession = false;
        state.pilotPersona = "member";
      }
    }
    setStorageScope(getStorageScope());
    syncActiveCollections();
    applyDocumentFlags();
    notify();
  }
  return true;
}

// ===== v24.0.1 WAVE 2: SHEPHERD INVOLVEMENT DIAL, 4-HR SAFETY VALVE, BEDSIDE VIEW & RECOVERY SHIELD =====
export const SHEPHERD_INVOLVEMENT_STOPS = Object.freeze([
  { id: 'hold_green_light', shortLabel: '\u270B Green Light First', summary: 'Holds for leader review (auto-releases after 4 hrs so urgent needs never stall).' },
  { id: 'play_by_play', shortLabel: '\u{1F4FB} Play-by-Play', summary: 'Flows neighbor-to-neighbor immediately while showing every update live.' },
  { id: 'exceptions_100ft', shortLabel: '\u26A1 100-Ft Exceptions', summary: 'Quiet when healthy; alerts only if unclaimed past 8 hrs or Week-2 dip.' },
  { id: 'weekly_1000ft', shortLabel: '\u{1F985} 1,000-Ft Weekly', summary: 'Zero daily pings; rolls into Monday morning totals and celebration slide.' },
  { id: 'delegated_off_desk', shortLabel: '\u{1F54A}\uFE0F Delegated', summary: 'Handled by Care Leads / Deacons and hidden from the Pastor morning shortlist.' }
]);

export const SHEPHERD_ROLE_PRESETS = Object.freeze({
  first_30_days: { label: '\u{1F331} First 30 Days (See All)', map: { practicalFavors: 'play_by_play', careTides: 'play_by_play', tablesHangouts: 'play_by_play', prayerWall: 'hold_green_light', guestPew: 'play_by_play', careFund: 'hold_green_light' } },
  hands_on: { label: '\u{1F3E1} Hands-On Shepherd', map: { practicalFavors: 'hold_green_light', careTides: 'play_by_play', tablesHangouts: 'exceptions_100ft', prayerWall: 'hold_green_light', guestPew: 'play_by_play', careFund: 'hold_green_light' } },
  exceptions_recommended: { label: '\u26A1 Exceptions Only (Recommended)', map: { practicalFavors: 'exceptions_100ft', careTides: 'exceptions_100ft', tablesHangouts: 'weekly_1000ft', prayerWall: 'play_by_play', guestPew: 'play_by_play', careFund: 'hold_green_light' } },
  elder_1000ft: { label: '\u{1F985} Elder / Board 1,000-Ft', map: { practicalFavors: 'delegated_off_desk', careTides: 'weekly_1000ft', tablesHangouts: 'weekly_1000ft', prayerWall: 'weekly_1000ft', guestPew: 'delegated_off_desk', careFund: 'exceptions_100ft' } }
});

export function resolveLaneInvolvement(laneKey = "practicalFavors", cfg = getConfig()) {
  if (cfg?.shepherdOverrideMode === "storm_ground_48h") return "play_by_play";
  const map = cfg?.shepherdInvolvement || {};
  return map[laneKey] || "exceptions_100ft";
}

export function getInvolvementPredictability(laneKey = "practicalFavors", cfg = getConfig()) {
  const mode = resolveLaneInvolvement(laneKey, cfg);
  if (mode === "hold_green_light") {
    return {
      initialStatus: "triage_hold",
      seenBy: "Reviewed privately by your Care Lead first (with a 4-hour safety-valve release so you are never left waiting)",
      replyWindow: "Within 4 hours"
    };
  }
  return {
    initialStatus: "open",
    seenBy: "Shared with verified church neighbors (street address stays hidden until a helper claims your stop)",
    replyWindow: getResponseWindow("help")
  };
}

export function applyShepherdPreset(presetId) {
  const preset = SHEPHERD_ROLE_PRESETS[presetId];
  if (!preset) return false;
  updateTenantConfig({
    shepherdPreset: presetId,
    shepherdInvolvement: { ...preset.map },
    pastorDelegations: {
      ...(getConfig().pastorDelegations || {}),
      careQueue: preset.map.practicalFavors === "delegated_off_desk",
      outreach: preset.map.guestPew === "delegated_off_desk"
    }
  });
  return true;
}

export function setLaneInvolvement(laneKey, stopId) {
  if (!SHEPHERD_INVOLVEMENT_STOPS.some(s => s.id === stopId)) return false;
  const cur = { ...(getConfig().shepherdInvolvement || {}) };
  cur[laneKey] = stopId;
  updateTenantConfig({
    shepherdPreset: "custom",
    shepherdInvolvement: cur,
    pastorDelegations: {
      ...(getConfig().pastorDelegations || {}),
      careQueue: cur.practicalFavors === "delegated_off_desk",
      outreach: cur.guestPew === "delegated_off_desk"
    }
  });
  return true;
}

export function releaseStaleHeldQueueItems(maxHoldMins = 240) {
  let released = 0;
  for (const item of (state.careQueue || [])) {
    if (item.status === "triage_hold" && Number(item.waitingMins || 0) >= maxHoldMins) {
      item.status = "open";
      item.releasedBySafetyValve = true;
      released += 1;
    }
  }
  if (released > 0) notify();
  return released;
}

export function setBedsideMode(flag) {
  state.bedsideMode = Boolean(flag);
  if (typeof document !== "undefined") {
    if (state.bedsideMode) {
      document.documentElement.dataset.bedside = "true";
      if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("splice:force-close-shell"));
    }
    else delete document.documentElement.dataset.bedside;
  }
  notify();
  return state.bedsideMode;
}

export function setProtectedRecoveryShield(flag) {
  state.recoveryShieldActive = Boolean(flag);
  if (flag && !state.quietWeek) state.quietWeek = true;
  notify();
  return state.recoveryShieldActive;
}

// ===== v25.6.0 TRAIN R1: LARGE & SIMPLE VIEW, PERSISTENT SPEECH RATE & WCAG 3.3.7 SESSION CARRY-OVER =====
export function isLargeSimpleViewActive() {
  return Boolean(state.largeSimpleView);
}

export function toggleLargeSimpleView(force) {
  const next = typeof force === 'boolean' ? force : !state.largeSimpleView;
  state.largeSimpleView = next;
  if (next) {
    state.easyView = true;
    state.steadyTouch = true;
    state.calmDisplay = true;
    if (Number(state.fontScale) < 120) state.fontScale = 120;
  } else {
    state.easyView = true;
    state.steadyTouch = false;
    state.calmDisplay = false;
    state.fontScale = 100;
  }
  applyDocumentFlags();
  notify();
  return next;
}

export function getSpeechRate() {
  const r = Number(state.speechRate);
  return SPEECH_RATES.includes(r) ? r : 1.0;
}

export function setSpeechRate(rate) {
  const num = Number(rate);
  const chosen = SPEECH_RATES.includes(num) ? num : 1.0;
  state.speechRate = chosen;
  applyDocumentFlags();
  persistState();
  return chosen;
}

const SESSION_ENTRY_KEY = 'splice_wcag337_session_entries_v1';
export function rememberSessionEntry(fieldKey, value) {
  if (!fieldKey || state.entryMode === 'kiosk' || state.calmMode) return;
  const clean = String(value ?? '').trim().slice(0, 220);
  if (!clean) return;
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(SESSION_ENTRY_KEY) : null;
    const map = raw ? JSON.parse(raw) : {};
    map[fieldKey] = clean;
    sessionStorage?.setItem(SESSION_ENTRY_KEY, JSON.stringify(map));
  } catch { /* ignore restricted storage */ }
}

export function recallSessionEntry(fieldKey, fallback = '') {
  if (!fieldKey || state.entryMode === 'kiosk' || state.calmMode) return fallback;
  try {
    const raw = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(SESSION_ENTRY_KEY) : null;
    if (raw) {
      const map = JSON.parse(raw);
      if (map && typeof map[fieldKey] === 'string' && map[fieldKey].trim()) return map[fieldKey];
    }
  } catch { /* ignore */ }
  return fallback;
}

export function clearSessionEntries() {
  try { sessionStorage?.removeItem(SESSION_ENTRY_KEY); } catch { /* ignore */ }
}

// ===== v25.6.1 END-TO-END CHURCH WEBSITE PROFILE PROPAGATION ENGINE =====
const STATE_REPRESENTATIVE_ZIPS = Object.freeze({
  AL: '35203', AK: '99501', AZ: '85004', AR: '72201', CA: '95814', CO: '80202', CT: '06103', DE: '19801',
  DC: '20001', FL: '33602', GA: '30303', HI: '96813', ID: '83702', IL: '62701', IN: '46204', IA: '50309',
  KS: '66603', KY: '40601', LA: '70802', ME: '04330', MD: '21401', MA: '02108', MI: '48933', MN: '55101',
  MS: '39201', MO: '65101', MT: '59601', NE: '68508', NV: '89701', NH: '03301', NJ: '08608', NM: '87501',
  NY: '12207', NC: '27601', ND: '58501', OH: '43215', OK: '73102', OR: '97301', PA: '17101', RI: '02903',
  SC: '29201', SD: '57501', TN: '37219', TX: '78701', UT: '84111', VT: '05602', VA: '23219', WA: '98501',
  WV: '25301', WI: '53703', WY: '82001'
});

const STATE_REPRESENTATIVE_COORDS = Object.freeze({
  AL: [33.5186, -86.8104], AK: [61.2181, -149.9003], AZ: [33.4484, -112.0740], AR: [34.7465, -92.2896], CA: [38.5816, -121.4944],
  CO: [39.7392, -104.9903], CT: [41.7658, -72.6734], DE: [39.7391, -75.5398], DC: [38.9072, -77.0369], FL: [27.9506, -82.4572],
  GA: [33.7490, -84.3880], HI: [21.3069, -157.8583], ID: [43.6150, -116.2023], IL: [39.7817, -89.6501], IN: [39.7684, -86.1581],
  IA: [41.5868, -93.6250], KS: [39.0473, -95.6752], KY: [38.2009, -84.8733], LA: [30.4515, -91.1871], ME: [44.3106, -69.7795],
  MD: [38.9784, -76.4922], MA: [42.3601, -71.0589], MI: [42.7325, -84.5555], MN: [44.9537, -93.0900], MS: [32.2988, -90.1848],
  MO: [38.5767, -92.1735], MT: [46.5891, -112.0391], NE: [40.8136, -96.7026], NV: [39.1638, -119.7674], NH: [43.2081, -71.5376],
  NJ: [40.2171, -74.7429], NM: [35.6870, -105.9378], NY: [42.6526, -73.7562], NC: [35.7796, -78.6382], ND: [46.8083, -100.7837],
  OH: [39.9612, -82.9988], OK: [35.4676, -97.5164], OR: [44.9429, -123.0351], PA: [40.2732, -76.8867], RI: [41.8240, -71.4128],
  SC: [34.0007, -81.0348], SD: [44.3683, -100.3510], TN: [36.1627, -86.7816], TX: [30.2672, -97.7431], UT: [40.7608, -111.8910],
  VT: [44.2601, -72.5754], VA: [37.5407, -77.4360], WA: [47.0379, -122.9007], WV: [38.3498, -81.6326], WI: [43.0731, -89.4012],
  WY: [41.1400, -104.8202]
});

const REGIONAL_LANGUAGE_PRESETS = {
  UPPER_MIDWEST: ['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh'],
  WEST_COAST: ['en', 'es', 'zh', 'vi', 'ru', 'ar'],
  SOUTH_GULF: ['en', 'es', 'vi', 'zh', 'ar', 'ru'],
  SOUTHEAST: ['en', 'es', 'vi', 'ar', 'zh', 'ru'],
  MIDWEST_EAST: ['en', 'es', 'ar', 'zh', 'ru', 'vi'],
  NATIONAL: ['en', 'es', 'zh', 'vi', 'ar', 'ru']
};

export function resolveRegionalLanguagesForState(stateCode = '', detectedLangs = []) {
  const st = String(stateCode || '').trim().toUpperCase();
  const validCodes = new Set(['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh']);
  let base = REGIONAL_LANGUAGE_PRESETS.NATIONAL;
  if (['MN', 'WI', 'ND', 'SD', 'ME', 'OH'].includes(st) && ['MN', 'WI'].includes(st)) {
    base = REGIONAL_LANGUAGE_PRESETS.UPPER_MIDWEST;
  } else if (['CA', 'WA', 'OR', 'NV', 'HI', 'AK'].includes(st)) {
    base = REGIONAL_LANGUAGE_PRESETS.WEST_COAST;
  } else if (['TX', 'OK', 'LA', 'AZ', 'NM', 'CO', 'KS', 'NE'].includes(st)) {
    base = REGIONAL_LANGUAGE_PRESETS.SOUTH_GULF;
  } else if (['FL', 'GA', 'SC', 'NC', 'AL', 'MS', 'TN', 'AR', 'KY'].includes(st)) {
    base = REGIONAL_LANGUAGE_PRESETS.SOUTHEAST;
  } else if (['MI', 'OH', 'IL', 'IN', 'PA', 'NY', 'NJ', 'MA', 'CT', 'VA', 'MD', 'DC', 'DE', 'NH', 'VT', 'RI', 'ME'].includes(st)) {
    base = REGIONAL_LANGUAGE_PRESETS.MIDWEST_EAST;
  }
  const ordered = ['en'];
  const pushUnique = code => {
    const c = String(code || '').trim().toLowerCase();
    if (validCodes.has(c) && !ordered.includes(c)) ordered.push(c);
  };
  if (Array.isArray(detectedLangs)) detectedLangs.forEach(pushUnique);
  base.forEach(pushUnique);
  return ordered;
}

const STATE_APS_HOTLINES = {
  AL: '1-800-458-7214', AK: '1-800-478-9996', AZ: '1-877-767-2385', AR: '1-800-482-8049',
  CA: '1-833-401-0832 (enter 5-digit ZIP)', CT: '1-888-385-4225', DE: '1-800-223-9074',
  DC: '202-541-3950', FL: '1-800-962-2873', GA: '1-888-774-0152', ID: '1-877-471-2777',
  IL: '1-866-800-1409', IN: '1-800-992-6978', IA: '1-800-362-2178', KS: '1-800-922-5330',
  KY: '1-877-597-2331', LA: '1-800-898-4910', ME: '1-800-624-8404', MD: '1-800-332-6347',
  MA: '1-800-922-2275', MI: '1-855-444-3911', MN: '1-844-880-1574 (MAARC)', MS: '1-844-437-6282',
  MO: '1-800-392-0210', MT: '1-844-277-9300', NE: '1-800-652-1999', NV: '1-888-729-0571',
  NH: '1-800-949-0470', NM: '1-866-654-3219', NY: '1-844-697-3505', PA: '1-800-490-8505',
  TX: '1-800-252-5400', UT: '1-800-371-7897', VT: '1-800-564-1612', VA: '1-888-832-3858',
  WA: '1-877-734-6277'
};

export function resolveStateApsSafeguard(stateCode = '', opts = {}) {
  const cfg = typeof getConfig === 'function' ? getConfig() : {};
  const country = String(opts.countryCode || cfg.countryCode || 'US').trim().toUpperCase();
  if (country && country !== 'US') {
    const localNum = String(opts.customEmergencyNumber || cfg.customEmergencyNumber || '112').trim();
    return {
      stateCode: country,
      hotline: localNum,
      label: `Local Emergency / Safeguarding (${country}): ${localNum}`,
      eldercareFallback: localNum
    };
  }
  const st = String(stateCode || '').trim().toUpperCase();
  const hotline = STATE_APS_HOTLINES[st] || '';
  return {
    stateCode: st || 'US',
    hotline: hotline || '1-800-677-1116 (National Eldercare Locator for County APS)',
    label: hotline ? `${st} Adult Protective Services (APS): ${hotline}` : 'Local County APS via National Eldercare Locator: 1-800-677-1116',
    eldercareFallback: '1-800-677-1116'
  };
}

export function extractInHouseTerminologyFromSiteSignals(ext = {}) {
  const chunks = [
    ext.churchName, ext.name, ext.title, ext.aboutSnippet, ext.description,
    Array.isArray(ext.ministries) ? ext.ministries.map(m => typeof m === 'string' ? m : (m?.name || m?.label || '')).join(' ') : '',
    Array.isArray(ext.staff) ? ext.staff.map(s => typeof s === 'string' ? s : (`${s?.role || ''} ${s?.title || ''}`)).join(' ') : '',
    Array.isArray(ext.events) ? ext.events.map(e => typeof e === 'string' ? e : (e?.title || '')).join(' ') : ''
  ].filter(Boolean).join(' ');

  const overrides = {};
  const cues = { liturgicalHomeboundCommunion: false, multiCampusDetected: false };
  if (!chunks.trim()) return { overrides, cues };

  // Community unit mirroring (works cleanly for non-denominational churches)
  if (/\bcommunity\s+groups?\b/i.test(chunks)) overrides.smallGroup = 'Community Groups';
  else if (/\blife\s+groups?\b/i.test(chunks)) overrides.smallGroup = 'Life Groups';
  else if (/\bhome\s+groups?\b/i.test(chunks)) overrides.smallGroup = 'Home Groups';
  else if (/\bmissional\s+communit(?:y|ies)\b/i.test(chunks)) overrides.smallGroup = 'Missional Communities';
  else if (/\bconnect\s+groups?\b/i.test(chunks)) overrides.smallGroup = 'Connect Groups';
  else if (/\bsunday\s+school\b/i.test(chunks)) overrides.smallGroup = 'Sunday School';

  // Governing / care body mirroring without guessing denominational labels
  if (/\bvestry\b/i.test(chunks)) { overrides.careLead = 'Rector'; overrides.careTeam = 'Vestry & Care Team'; }
  else if (/\bsession\b/i.test(chunks) && /\belders?\b/i.test(chunks)) { overrides.careLead = 'Pastor'; overrides.careTeam = 'Session & Deacons'; }
  else if (/\bparish\s+council\b/i.test(chunks)) { overrides.careLead = 'Pastor'; overrides.careTeam = 'Parish Care Team'; }
  else if (/\bchurch\s+council\b/i.test(chunks)) { overrides.careLead = 'Pastor'; overrides.careTeam = 'Church Council & Care'; }
  else if (/\bdeacon\s+(?:board|ministry|team)\b/i.test(chunks)) { overrides.careTeam = 'Deacon Care Team'; }
  else if (/\belders?\b/i.test(chunks) && !overrides.careTeam) { overrides.careTeam = 'Elders & Care Team'; }

  // Shepherd title cue
  if (!overrides.careLead) {
    if (/\blead\s+pastor\b/i.test(chunks)) overrides.careLead = 'Lead Pastor';
    else if (/\bsenior\s+pastor\b/i.test(chunks)) overrides.careLead = 'Senior Pastor';
  }

  // Practice & structure cues
  if (/\b(?:homebound\s+communion|eucharist|liturg(?:y|ical)|parish)\b/i.test(chunks)) cues.liturgicalHomeboundCommunion = true;
  if (/\b(?:multi-?campus|multi-?site|campuses|our\s+locations)\b/i.test(chunks)) cues.multiCampusDetected = true;

  return { overrides, cues };
}

export function inferVocabPresetFromChurchName(name = '', suggestedSizeTier = '') {
  const s = String(name || '');
  if (/\b(lutheran|lcms|elca|wels|presbyterian|pca|epc|opc|reformed|crc|rca|anglican|episcopal|orthodox)\b/i.test(s)) {
    return 'elders_shepherds';
  }
  if (/\b(baptist|sbc|congregational|methodist|wesleyan|nazarene|brethren|mennonite|assemblies|pentecostal|Bible church|gospel chapel)\b/i.test(s)) {
    return 'deacons_sunday';
  }
  if (suggestedSizeTier === 'multicampus_900' || /\b(multi-site|multisite|collective|city church|life church)\b/i.test(s)) {
    return 'ministry_life';
  }
  return '';
}

function cleanImportedChurchTitle(rawTitle = '', fallbackUrl = '') {
  let cleaned = String(rawTitle || '')
    .replace(/\s*[|\u2013\u2014-]\s*(home|welcome|official site|official website).*$/i, '')
    .replace(/^\s*(welcome to|home\s*[|\u2013\u2014-]\s*)/i, '')
    .trim();
  if (!cleaned && fallbackUrl) {
    try {
      const host = new URL(fallbackUrl).hostname.replace(/^www\./i, '').split('.')[0];
      cleaned = host.split(/[-_]+/).map(w => w ? w[0].toUpperCase() + w.slice(1) : '').join(' ').trim();
      if (cleaned && !/church|fellowship|chapel|ministries|parish|cathedral|assembly/i.test(cleaned)) {
        cleaned += ' Church';
      }
    } catch { /* ignore */ }
  }
  return cleaned.slice(0, 72);
}

export function deriveStateFromZip(zip = '') {
  const z = String(zip || '').trim().slice(0, 5);
  if (!/^\d{5}$/.test(z)) return '';
  const p = Number(z.slice(0, 3));
  if (p === 5) return 'NY';
  if (p >= 10 && p <= 27) return 'MA';
  if (p >= 28 && p <= 29) return 'RI';
  if (p >= 30 && p <= 38) return 'NH';
  if (p >= 39 && p <= 49) return 'ME';
  if (p >= 50 && p <= 59) return 'VT';
  if (p >= 60 && p <= 69) return 'CT';
  if (p >= 70 && p <= 89) return 'NJ';
  if (p >= 100 && p <= 149) return 'NY';
  if (p >= 150 && p <= 196) return 'PA';
  if (p >= 197 && p <= 199) return 'DE';
  if (p === 200 || (p >= 202 && p <= 205)) return 'DC';
  if (p === 201 || (p >= 220 && p <= 246)) return 'VA';
  if (p >= 206 && p <= 219) return 'MD';
  if (p >= 247 && p <= 268) return 'WV';
  if (p >= 270 && p <= 289) return 'NC';
  if (p >= 290 && p <= 299) return 'SC';
  if ((p >= 300 && p <= 319) || p === 398 || p === 399) return 'GA';
  if (p >= 320 && p <= 349) return 'FL';
  if (p >= 350 && p <= 369) return 'AL';
  if (p >= 370 && p <= 385) return 'TN';
  if (p >= 386 && p <= 397) return 'MS';
  if (p >= 400 && p <= 427) return 'KY';
  if (p >= 430 && p <= 459) return 'OH';
  if (p >= 460 && p <= 479) return 'IN';
  if (p >= 480 && p <= 499) return 'MI';
  if (p >= 500 && p <= 528) return 'IA';
  if (p >= 530 && p <= 549) return 'WI';
  if (p >= 550 && p <= 567) return 'MN';
  if (p >= 570 && p <= 577) return 'SD';
  if (p >= 580 && p <= 588) return 'ND';
  if (p >= 590 && p <= 599) return 'MT';
  if (p >= 600 && p <= 629) return 'IL';
  if (p >= 630 && p <= 658) return 'MO';
  if (p >= 660 && p <= 679) return 'KS';
  if (p >= 680 && p <= 693) return 'NE';
  if (p >= 700 && p <= 714) return 'LA';
  if (p >= 716 && p <= 729) return 'AR';
  if (p === 733 || (p >= 750 && p <= 799) || p === 885) return 'TX';
  if ((p >= 730 && p <= 731) || (p >= 734 && p <= 749)) return 'OK';
  if (p >= 800 && p <= 816) return 'CO';
  if (p >= 820 && p <= 831) return 'WY';
  if (p >= 832 && p <= 838) return 'ID';
  if (p >= 840 && p <= 847) return 'UT';
  if (p >= 850 && p <= 865) return 'AZ';
  if (p >= 870 && p <= 884) return 'NM';
  if (p >= 889 && p <= 898) return 'NV';
  if (p >= 900 && p <= 961) return 'CA';
  if (p >= 967 && p <= 968) return 'HI';
  if (p >= 970 && p <= 979) return 'OR';
  if (p >= 980 && p <= 994) return 'WA';
  if (p >= 995 && p <= 999) return 'AK';
  return '';
}

export function getRepresentativeCoordsForState(stateCode = '') {
  const st = String(stateCode || '').trim().toUpperCase();
  const c = STATE_REPRESENTATIVE_COORDS[st];
  return Array.isArray(c) && c.length === 2 ? c : null;
}

export function applyImportedChurchProfile(rawMeta = {}, fallbackUrl = '') {
  const ext = (rawMeta && typeof rawMeta === 'object') ? (rawMeta.extracted || rawMeta.profile || rawMeta) : {};
  const cfg = getConfig();
  const websiteUrl = String(ext.websiteUrl || fallbackUrl || '').trim();
  const churchName = cleanImportedChurchTitle(ext.churchName || ext.name || ext.title || '', websiteUrl);
  const city = String(ext.city || '').trim().slice(0, 56);
  const rawZip = String(ext.zipCode || ext.postalCode || '').trim();
  const explicitZip = /^\d{5}$/.test(rawZip) ? rawZip : '';
  const rawState = String(ext.stateCode || '').trim().toUpperCase() || deriveStateFromZip(explicitZip);
  const validState = /^[A-Z]{2}$/.test(rawState) && STATE_REPRESENTATIVE_ZIPS[rawState] ? rawState : '';
  const resolvedZip = explicitZip || (validState ? STATE_REPRESENTATIVE_ZIPS[validState] : '');
  const phone = String(ext.phone || '').trim().slice(0, 28);
  const publicEmail = String(ext.publicEmail || '').trim().slice(0, 96);
  const serviceTimes = Array.isArray(ext.serviceTimes)
    ? ext.serviceTimes.filter(Boolean).join(' · ')
    : String(ext.serviceTimes || '').trim().slice(0, 140);
  const brandAccent = ACCENT_PRESETS.includes(ext.brandAccent) ? ext.brandAccent : '';
  const icsUrl = String(ext.icsUrl || '').trim();
  const detectedPlatform = (ext.detectedPlatform && typeof ext.detectedPlatform === 'object' && ext.detectedPlatform.label)
    ? { id: String(ext.detectedPlatform.id || ''), label: String(ext.detectedPlatform.label), guideUrl: String(ext.detectedPlatform.guideUrl || '/guides/') }
    : null;
  const suggestedSizeTier = PILOT_SCALE_PRESETS.some(p => p.id === ext.suggestedSizeTier) ? ext.suggestedSizeTier : '';
  const inferredVocab = inferVocabPresetFromChurchName(churchName, suggestedSizeTier);

  const patch = {};
  const appliedChanges = [];

  if (websiteUrl) patch.churchWebsiteUrl = websiteUrl;
  if (churchName) {
    patch.churchNameOverride = churchName;
    appliedChanges.push(`Workspace Name → ${churchName}`);
    const slugTokens = churchName.toUpperCase().replace(/[^A-Z0-9\s]/g, ' ').trim().split(/\s+/).filter(w => !['THE','OF','AT','AND','CHURCH','COMMUNITY','FELLOWSHIP'].includes(w)).slice(0, 2);
    const invitePrefix = (slugTokens.length ? slugTokens.join('-') : churchName.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10)) || 'CHURCH';
    if (!cfg.inviteCode || cfg.inviteCode === 'MEADOWBROOK-CARE' || cfg.inviteCode === 'HARBOR-CARE' || cfg.inviteCode.endsWith('-CARE')) {
      patch.inviteCode = `${invitePrefix}-CARE`;
    }
  }
  if (city) patch.cityOverride = city;
  const parsedLat = Number(ext.lat);
  const parsedLng = Number(ext.lng);
  const hasExactCoords = Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && parsedLat !== 0 && parsedLng !== 0;
  if (validState) {
    patch.stateCodeOverride = validState;
    const stateCoords = STATE_REPRESENTATIVE_COORDS[validState];
    if (hasExactCoords) {
      patch.churchLat = parsedLat;
      patch.churchLng = parsedLng;
      patch.churchCoordsZip = explicitZip || '';
    } else if (stateCoords) {
      patch.churchLat = stateCoords[0];
      patch.churchLng = stateCoords[1];
      patch.churchCoordsZip = '';
    }
    patch.manualStateLock = true;
    patch.campusStateCodes = { ...(cfg.campusStateCodes || {}), [state.campusId || 'main']: validState };
  } else if (hasExactCoords) {
    patch.churchLat = parsedLat;
    patch.churchLng = parsedLng;
    patch.churchCoordsZip = explicitZip || '';
  }
  if (resolvedZip) {
    patch.zipCode = resolvedZip;
    patch.churchZip = resolvedZip;
    patch.climateId = '';
    patch._dnaProvenance = { ...(cfg._dnaProvenance || {}), location: 'crawl_inferred' };
  } else if (churchName && !validState) {
    patch.stateCodeOverride = '';
    patch.zipCode = '';
    patch.churchZip = '';
    patch.cityOverride = city || '';
    patch.climateId = '';
    patch.climateProfileId = '';
    patch._dnaProvenance = { ...(cfg._dnaProvenance || {}), location: 'unknown' };
  }
  if (ext.countryCode && /^[A-Za-z]{2}$/.test(String(ext.countryCode).trim())) {
    patch.countryCode = String(ext.countryCode).trim().toUpperCase();
  }
  if (ext.venueType && ['owned_building', 'portable_school', 'portable_other', 'shared_roof', 'house_network'].includes(ext.venueType)) {
    patch.venueType = ext.venueType;
    patch._dnaProvenance = { ...(patch._dnaProvenance || cfg._dnaProvenance || {}), venueType: 'crawl_verified' };
    const vLbl = { owned_building: 'Permanent Building', portable_school: 'Portable (School)', portable_other: 'Portable Venue', shared_roof: 'Shared Roof', house_network: 'House Network' }[ext.venueType];
    if (vLbl) appliedChanges.push(`Venue → ${vLbl}`);
  }
  if (ext.multiCampusDetected) patch.multiCampusDetected = true;
  if (ext.groundedDna && typeof ext.groundedDna === 'object') {
    patch.groundedDna = ext.groundedDna;
    const gf = ext.groundedDna.fields || {};
    if (gf.polityFamily?.verified && gf.polityFamily.value) patch.polityFamily = gf.polityFamily.value;
    if (gf.smallGroupTerm?.verified && gf.smallGroupTerm.value) {
      patch.terminologyOverrides = { ...(patch.terminologyOverrides || cfg.terminologyOverrides || {}), smallGroup: String(gf.smallGroupTerm.value).slice(0, 36) };
    }
    if (gf.careTeamTerm?.verified && gf.careTeamTerm.value) {
      patch.terminologyOverrides = { ...(patch.terminologyOverrides || cfg.terminologyOverrides || {}), careTeam: String(gf.careTeamTerm.value).slice(0, 36) };
    }
  }
  if (Array.isArray(ext.gapQuestions)) patch.gapQuestions = ext.gapQuestions.slice(0, 3);
  if (city || validState || explicitZip) {
    const locParts = [city && validState ? `${city}, ${validState}` : (city || validState), explicitZip ? `ZIP ${explicitZip}` : (resolvedZip ? `Region ${resolvedZip}` : '')].filter(Boolean);
    appliedChanges.push(`Location & Safeguards → ${locParts.join(' · ')}`);
  }
  if (phone) {
    patch.carePhoneOverride = phone;
    appliedChanges.push(`Care Desk Phone → ${phone}`);
  }
  if (publicEmail) patch.publicOfficeEmail = publicEmail;
  if (brandAccent) {
    patch.accentPreset = brandAccent;
    patch.brandAccent = brandAccent;
    appliedChanges.push(`Theme Palette → ${brandAccent[0].toUpperCase() + brandAccent.slice(1)}`);
  }
  if (inferredVocab && VOCAB_PRESETS[inferredVocab]) {
    const vp = VOCAB_PRESETS[inferredVocab];
    patch.vocabPreset = inferredVocab;
    patch.terminology = { careTeam: vp.careTeam, careLead: vp.careLead, smallGroup: vp.smallGroup, careFund: vp.careFund };
    patch.terminologyOverrides = { careTeam: vp.careTeam, careLead: vp.careLead, smallGroup: vp.smallGroup, careFund: vp.careFund, ...(patch.terminologyOverrides || {}) };
    appliedChanges.push(`Ministry Terms → ${vp.careLead} / ${vp.careTeam}`);
  }
  if (serviceTimes) {
    patch.serviceTimesNote = serviceTimes;
    const parsedTimes = String(serviceTimes).split(/[,&|;/]+|\band\b/i).map(s => s.trim()).filter(Boolean);
    if (parsedTimes.length) patch.serviceTimes = parsedTimes;
    appliedChanges.push(`Sunday Rhythm → ${serviceTimes}`);
  }
  if (icsUrl) {
    patch.calendarIcsUrl = icsUrl;
    appliedChanges.push('Calendar Feed (.ics) Linked');
  }
  if (detectedPlatform) {
    patch.detectedPlatform = detectedPlatform;
    appliedChanges.push(`Detected App → ${detectedPlatform.label}`);
  }

  if (suggestedSizeTier) {
    setPilotScale(suggestedSizeTier);
    const scaleObj = PILOT_SCALE_PRESETS.find(p => p.id === suggestedSizeTier);
    if (scaleObj) appliedChanges.push(`Size Preset → ${scaleObj.shortLabel}`);
  }

  // v28.1.0 Bespoke Customization Engine: regional language ranking, non-denom site-signal nouns, APS & quiet-rhythm tailoring
  if (validState || (Array.isArray(ext.detectedLanguages) && ext.detectedLanguages.length)) {
    const rankedLangs = resolveRegionalLanguagesForState(validState, ext.detectedLanguages || []);
    patch.enabledLanguages = rankedLangs;
    appliedChanges.push(`Regional Languages → ${rankedLangs.slice(0, 4).join(', ').toUpperCase()}`);
  }
  const siteMirror = extractInHouseTerminologyFromSiteSignals(ext);
  if (Object.keys(siteMirror.overrides).length) {
    patch.terminology = { ...(patch.terminology || cfg.terminology || {}), ...siteMirror.overrides };
    patch.terminologyOverrides = { ...(patch.terminologyOverrides || cfg.terminologyOverrides || {}), ...siteMirror.overrides };
    appliedChanges.push(`Site Language Matched → ${Object.values(siteMirror.overrides).slice(0, 2).join(' · ')}`);
  }
  if (siteMirror.cues.liturgicalHomeboundCommunion) patch.liturgicalHomeboundCommunion = true;
  if (siteMirror.cues.multiCampusDetected) patch.multiCampusDetected = true;
  if (serviceTimes) patch.worshipQuietWindow = serviceTimes;
  if (['micro_25', 'small_45'].includes(suggestedSizeTier)) patch.compactBiVocationalDesk = true;

  const deep = (ext.deepImport && typeof ext.deepImport === 'object') ? ext.deepImport : {};
  const sel = (ext._selectedCategories && typeof ext._selectedCategories === 'object') ? ext._selectedCategories : null;
  const selItems = (ext._selectedItems && typeof ext._selectedItems === 'object') ? ext._selectedItems : null;
  const allowCat = key => !sel || sel[key] !== false;
  const itemKey = (cat, item) => `${cat}:${String(item?.name || item?.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 64)}`;

  const dismissedSet = new Set(Array.isArray(cfg.dismissedImportKeys) ? cfg.dismissedImportKeys : []);
  if (Array.isArray(ext._dismissedKeys)) {
    for (const k of ext._dismissedKeys) if (k) dismissedSet.add(String(k));
  }
  if (Array.isArray(ext._restoredKeys)) {
    for (const k of ext._restoredKeys) dismissedSet.delete(String(k));
  }
  if (Array.isArray(ext._dismissedKeys) || Array.isArray(ext._restoredKeys)) {
    patch.dismissedImportKeys = Array.from(dismissedSet).slice(-120);
  }

  const pickList = (cat, rawList, maxCount) => {
    if (selItems && Array.isArray(selItems[cat])) return selItems[cat].slice(0, maxCount);
    const arr = Array.isArray(rawList) ? rawList : [];
    return arr
      .filter(it => !dismissedSet.has(itemKey(cat, it)) && it?.confidence !== 'review')
      .slice(0, maxCount);
  };

  if (allowCat('livestream')) {
    if (deep.livestreamUrl) {
      patch.livestreamUrl = String(deep.livestreamUrl).slice(0, 220);
      appliedChanges.push('Livestream Link Linked');
    }
    const chosenSermons = selItems && Array.isArray(selItems.sermons)
      ? selItems.sermons.slice(0, 6)
      : (Array.isArray(deep.sermons) ? deep.sermons.filter(s => !dismissedSet.has(itemKey('sermons', s))).slice(0, 6) : []);
    if (chosenSermons.length || (selItems && Array.isArray(selItems.sermons))) {
      patch.recentSermons = chosenSermons;
      if (chosenSermons.length) appliedChanges.push(`${chosenSermons.length} YouTube Sermons Synced`);
    }
    if (deep.podcastFeedUrl) {
      patch.podcastFeedUrl = String(deep.podcastFeedUrl).slice(0, 240);
      appliedChanges.push('Sermon Podcast RSS Linked');
    }
  } else if (sel) {
    patch.livestreamUrl = '';
    patch.recentSermons = [];
    patch.podcastFeedUrl = '';
  }

  if (allowCat('ministries')) {
    const chosenMin = pickList('ministries', deep.ministries, 12);
    if (chosenMin.length || (selItems && Array.isArray(selItems.ministries))) {
      patch.importedMinistries = chosenMin;
      if (chosenMin.length) appliedChanges.push(`${chosenMin.length} Ministries & Groups`);
    }
  } else if (sel) {
    patch.importedMinistries = [];
  }

  if (allowCat('staff')) {
    const keepPhotos = allowCat('staffPhotos');
    const chosenStaff = pickList('staff', deep.staff, 12).map(s => ({
      ...s,
      photoUrl: keepPhotos && /^https:\/\//i.test(String(s?.photoUrl || '')) ? String(s.photoUrl).slice(0, 280) : ''
    }));
    if (chosenStaff.length || (selItems && Array.isArray(selItems.staff))) {
      patch.importedStaff = chosenStaff;
      if (chosenStaff.length) {
        const photoCount = chosenStaff.filter(s => s.photoUrl).length;
        appliedChanges.push(
          photoCount
            ? `${chosenStaff.length} Public Staff Roles (${photoCount} photos)`
            : `${chosenStaff.length} Public Staff Roles`
        );
      }
    }
  } else if (sel) {
    patch.importedStaff = [];
  }

  if (allowCat('events')) {
    const chosenEv = pickList('events', deep.events, 12);
    if (chosenEv.length || (selItems && Array.isArray(selItems.events))) {
      patch.importedEvents = chosenEv;
      if (chosenEv.length) appliedChanges.push(`${chosenEv.length} Upcoming Events`);
    }
  } else if (sel) {
    patch.importedEvents = [];
  }

  if (allowCat('resources')) {
    const chosenRes = pickList('resources', deep.resources, 10);
    if (chosenRes.length || (selItems && Array.isArray(selItems.resources))) {
      patch.importedResources = chosenRes;
      if (chosenRes.length) appliedChanges.push(`${chosenRes.length} Church Resources`);
    }
    if (deep.externalGivingUrl && !cfg.externalGivingUrl) {
      patch.externalGivingUrl = String(deep.externalGivingUrl).slice(0, 220);
      appliedChanges.push('External Giving Link');
    }
    if (deep.socialLinks && typeof deep.socialLinks === 'object' && Object.keys(deep.socialLinks).length) {
      patch.socialLinks = deep.socialLinks;
    }
  } else if (sel) {
    patch.importedResources = [];
  }
  if (deep.sectionUrls && typeof deep.sectionUrls === 'object' && Object.keys(deep.sectionUrls).length) {
    patch.importedSectionUrls = deep.sectionUrls;
  }

  updateTenantConfig(patch);
  applyPilotScaleDemoCollections(state.pilotScale, state.tenantId);
  syncActiveCollections();

  return {
    websiteUrl,
    churchName: getTenant().name,
    city: getTenant().city,
    stateCode: getTenant().stateCode,
    zipCode: getTenant().zipCode,
    phone: getTenant().carePhone,
    accentPreset: getConfig().accentPreset,
    vocabPreset: getConfig().vocabPreset,
    pilotScale: state.pilotScale,
    serviceTimes,
    detectedPlatform,
    icsUrl,
    suggestedSizeTier,
    appliedChanges
  };
}

// ===== v25.6.3 AIRTIGHT MODE-AWARE MEMBER PROFILE RESET (PRESERVES CHURCH CONFIG, LAUNCHPAD & OPS SESSION) =====
const PRESERVED_SESSION_KEYS = new Set([
  'splice_ops_session',
  'splice_leader_verified',
  'splice_leader_tenant',
  'splice_leader_role',
  'splice_member_token',
  'splice_embed_mode',
  'splice_embed_banner_dismissed',
  'splice_sw_reloaded_ver',
  'splice_esm_heal_v2562'
]);

const PRESERVED_LOCAL_PREFIXES = [
  'splice_state_v19',
  'splice_dyn_tenants_v232',
  'splice_hide_overview_v231',
  'splice_v201_landmarks_',
  'splice_v200_storm_cache_',
  'splice_v193_commons_playbooks',
  'splice_v193_outreach_inventory',
  'splice_v193_launched_missions',
  'splice_v196_kotter_bridges_tribes',
  'splice_v196_multisite_sync',
  'splice_v196_on_call_rotation',
  'splice_v196_delegation_board',
  'splice_v197_pastor_handoff_duties',
  'splice_v196_sanctuary_lock',
  'splice_v196_break_glass_log',
  'splice_v198_quiet_heroes_sent'
];

const PRESERVED_IDB_CHURCH_KEYS = [
  'splice_v25_launchpad_v1',
  'splice_v196_kotter_bridges_tribes',
  'splice_v196_multisite_sync',
  'splice_v196_on_call_rotation',
  'splice_v196_delegation_board',
  'splice_v197_pastor_handoff_duties',
  'splice_v196_sanctuary_lock',
  'splice_v196_break_glass_log',
  'splice_v198_quiet_heroes_sent'
];

export function resetCurrentMemberProfile({ reopenWelcome = false, silent = false } = {}) {
  const scope = getStorageScope();
  // 1. Snapshot church/Launchpad IDB keys so wiping member scope never erases church setup
  const preservedIdb = new Map();
  for (const k of PRESERVED_IDB_CHURCH_KEYS) {
    const val = idbGet(k, undefined, scope);
    if (val !== undefined && val !== null) preservedIdb.set(k, val);
  }

  // 2. Wipe BOTH active storage scope & computed tenant/member scope in memCache + IndexedDB + scoped localStorage
  try { idbClearScope(scope); } catch { /* ignore */ }
  try { idbClearScope(); } catch { /* ignore */ }
  try { void wipeTenantClientCaches(scope); } catch { /* ignore */ }
  for (const [k, val] of preservedIdb.entries()) {
    try { idbSet(k, val, scope); } catch { /* ignore */ }
  }

  // 3. Remove ALL member-scoped localStorage keys (My House decks, journals, discipleship, accessibility, drafts, reminders)
  try {
    if (typeof localStorage !== 'undefined') {
      const allKeys = [];
      if (typeof localStorage.key === 'function' && Number.isFinite(localStorage.length)) {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k) allKeys.push(k);
        }
      } else {
        allKeys.push(...Object.keys(localStorage));
      }
      for (const k of allKeys) {
        if (!k.startsWith('splice_') && !k.includes('::splice_')) continue;
        if (PRESERVED_LOCAL_PREFIXES.some(p => k === p || k.startsWith(p) || k.endsWith('::' + p))) continue;
        localStorage.removeItem(k);
      }
    }
  } catch { /* ignore storage restrictions */ }

  // 4. Clear non-auth sessionStorage entries (practice-mode bus mirrors, form carry-over, crisis drafts)
  clearSessionEntries();
  try {
    if (typeof sessionStorage !== 'undefined') {
      const sKeys = [];
      if (typeof sessionStorage.key === 'function' && Number.isFinite(sessionStorage.length)) {
        for (let i = 0; i < sessionStorage.length; i++) {
          const k = sessionStorage.key(i);
          if (k) sKeys.push(k);
        }
      } else {
        sKeys.push(...Object.keys(sessionStorage));
      }
      for (const k of sKeys) {
        if (PRESERVED_SESSION_KEYS.has(k)) continue;
        sessionStorage.removeItem(k);
      }
    }
  } catch { /* ignore */ }

  // 5. Reset in-memory member profile, My House deckState & comfort overrides to clean Day-1 defaults
  state.profile = defaultProfile();
  state.deckState = {};
  state.welcomeSeen = !reopenWelcome;
  state.returningJourney = '';
  state.quietWeek = false;
  state.responderQr = false;
  state.bedsideMode = false;
  state.recoveryShieldActive = false;
  state.lowOverwhelm = false;
  state.largeSimpleView = false;
  state.easyView = false;
  state.steadyTouch = false;
  state.calmDisplay = false;
  state.fontScale = 100;
  state.speechRate = 1.0;

  // 6. Restore member-facing upcoming/request queues while preserving church config & team setup
  const freshDemo = createDemoCollections();
  demoCollections.myUpcoming = freshDemo.myUpcoming;
  demoCollections.activeMyRequests = [];
  const liveCols = getLiveCollections(state.tenantId);
  liveCols.myUpcoming = [];
  liveCols.activeMyRequests = [];

  syncActiveCollections();
  applyDocumentFlags();
  persistState();

  if (typeof document !== 'undefined') {
    document.dispatchEvent(new CustomEvent('splice:member-profile-reset'));
  }
  if (!silent) notify();
  return { ok: true, memberReset: true, tenantName: getTenant().name };
}

const HOMEGOING_SHIELDS_KEY = 'splice_v265_homegoing_shields';

export function getServiceTimes() {
  const cfg = getConfig();
  return Array.isArray(cfg.serviceTimes) && cfg.serviceTimes.length ? cfg.serviceTimes : ['10:00 AM'];
}

export function getLocaleProfile() {
  const cfg = getConfig();
  return cfg.localeProfile || { country: 'US', unitSystem: 'imperial', currency: 'USD', emergencyNumber: '911', crisisLine: '988' };
}

export function getHomegoingShields() {
  const map = idbGet(HOMEGOING_SHIELDS_KEY, {});
  return (map && typeof map === 'object') ? map : {};
}

export function isHouseholdInHomegoingShield(key) {
  if (!key) return false;
  const norm = String(key).trim().toLowerCase();
  if (!norm) return false;
  const shields = getHomegoingShields();
  return Boolean(shields[norm]);
}

/**
 * Splice™ v26.5 — Atomic Bereavement / Homegoing Cascade (Gate 118)
 * Simultaneously retires deceased/grieving household from drift alerts, suppresses routine
 * serving pings & couple-framed invites for 60 days, and stages optional bereavement care.
 */
export function markMemberHomegoing({
  householdId = '',
  householdName = '',
  survivingSpouseName = '',
  stageFuneralChecklist = true
} = {}) {
  const label = String(householdName || householdId || 'Household').trim();
  const normId = String(householdId || label).trim().toLowerCase();
  const normName = label.toLowerCase();
  const shieldUntil = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);

  const record = {
    householdId: householdId || normId,
    householdName: label,
    survivingSpouseName: String(survivingSpouseName || '').trim(),
    recordedAt: new Date().toISOString(),
    shieldUntil,
    retiredFromDrift: true,
    suppressServingPings: true,
    suppressCoupleInvites: true
  };

  const nextShields = { ...getHomegoingShields(), [normId]: record, [normName]: record };
  try { idbSet(HOMEGOING_SHIELDS_KEY, nextShields); } catch { /* ignore */ }

  syncActiveCollections();
  if (stageFuneralChecklist) {
    state.careQueue.unshift({
      id: `hg_${Date.now()}`,
      status: 'open',
      waitingMins: 0,
      isProxy: false,
      proxyConsented: true,
      careStage: 'stabilize',
      category: 'bereavement',
      tier: 'Pastoral & Care Team (60-Day Quiet Shield Active)',
      label: `Homegoing Care: ${label} — Funeral-day house-sitter, meals & Folks Without Nearby Family check`
    });
  }

  try {
    addAuditEntry({
      action: 'homegoing_cascade_applied',
      detail: `${label} shielded through ${shieldUntil} (drift & serving pings paused)`
    });
  } catch { /* ignore if audit helper unavailable */ }

  notify();
  return record;
}


// ===== v28.7.0 GLOBAL 8-AXIS CHURCHDNA & MEMBERDNA ACCESSORS =====
const RESOLVER_TO_DNA_CLIMATE = {
  northern_winter_frost: 'snow_freeze',
  western_wildfire_heat: 'wildfire_smoke',
  desert_extreme_heat: 'extreme_heat',
  gulf_atlantic_hurricane: 'hurricane_cyclone',
  plains_tornado_hail: 'tornado_severe',
  temperate_all_season: 'temperate'
};

const VOCAB_TO_DNA_POLITY = {
  care_team: 'non_denom',
  ministry_life: 'non_denom',
  deacons_sunday: 'baptist',
  elders_shepherds: 'reformed'
};

// Canonical 4-Scope Inheritance Resolver: Platform Neutral -> Org DNA -> Campus DNA -> Member Overlay
export function getEffectiveDNA(campusId = null, { monthIndex = null } = {}) {
  const activeCampus = String(campusId || state.campusId || 'main');
  const tenant = getTenant();
  const cfg = getConfig();
  const campusOverride = (cfg.campusLocations && cfg.campusLocations[activeCampus]) ? cfg.campusLocations[activeCampus] : {};
  const campusState = (cfg.campusStateCodes && cfg.campusStateCodes[activeCampus]) ? String(cfg.campusStateCodes[activeCampus]).toUpperCase() : '';
  const effectiveTenant = {
    ...tenant,
    stateCode: campusOverride.stateCode || (activeCampus !== 'main' && campusState ? campusState : tenant.stateCode),
    zipCode: campusOverride.zipCode || tenant.zipCode,
    city: campusOverride.city || tenant.city,
    lat: campusOverride.lat ?? tenant.lat,
    lng: campusOverride.lng ?? tenant.lng
  };

  const hasRealLocation = Boolean(effectiveTenant.stateCode || /^\d{5}$/.test(String(effectiveTenant.zipCode || '')));
  const isCampusCustomLoc = Boolean(campusOverride.zipCode || campusOverride.stateCode);
  const mappedClimate = cfg.climateId || (!isCampusCustomLoc && hasRealLocation && cfg.climateProfileId ? (RESOLVER_TO_DNA_CLIMATE[cfg.climateProfileId] || '') : '');
  const threeAxisSetting = cfg.churchProfile3Axis?.setting || state.churchProfile3Axis?.setting || '';
  const presetTerms = (cfg.vocabPreset && VOCAB_PRESETS[cfg.vocabPreset]) ? VOCAB_PRESETS[cfg.vocabPreset] : {};
  const mergedTerms = {
    ...(presetTerms.pastor ? { pastor: presetTerms.pastor } : {}),
    ...(presetTerms.careTeam ? { careTeam: presetTerms.careTeam } : {}),
    ...(presetTerms.careLead ? { careLead: presetTerms.careLead } : {}),
    ...(presetTerms.smallGroup ? { smallGroup: presetTerms.smallGroup } : {}),
    ...(presetTerms.careFund ? { careFund: presetTerms.careFund } : {}),
    ...(cfg.terminology || {}),
    ...(cfg.terminologyOverrides || {}),
    ...(cfg.customTerms || {})
  };
  const bridgedCfg = {
    ...cfg,
    _activeCampusId: activeCampus,
    climateId: mappedClimate,
    settlementId: cfg.settlementId || (threeAxisSetting && (cfg.churchNameOverride || cfg.churchWebsiteUrl || cfg.stateCodeOverride || cfg.zipCode) ? threeAxisSetting : ''),
    polityId: cfg.polityId || VOCAB_TO_DNA_POLITY[cfg.vocabPreset] || '',
    customTerms: mergedTerms,
    languages: (Array.isArray(cfg.languages) && cfg.languages.length) ? cfg.languages : (cfg.enabledLanguages || [])
  };
  return resolveChurchDNA(effectiveTenant, bridgedCfg, {
    aiCompiled: cfg.churchDnaCompiled || null,
    pastorOverrides: cfg.churchDnaOverrides || null,
    monthIndex
  });
}

export function getChurchDNA() {
  return getEffectiveDNA(state.campusId || 'main');
}

export function getMemberDNA() {
  const base = getChurchDNA();
  const ov = (state.profile && typeof state.profile.memberDna === 'object' && state.profile.memberDna) ? state.profile.memberDna : {};
  return {
    deliveryPreference: ov.deliveryPreference || base.settlement?.deliverySurface || 'church_default',
    hospitalityStyle: ov.hospitalityStyle || base.culture?.hospitalityStyle || 'quiet_drop',
    visitModesty: ov.visitModesty || base.culture?.visitModestyDefault || 'any_vetted',
    preferredAddress: String(ov.preferredAddress || '').trim(),
    sensoryNoKnockTextFirst: Boolean(ov.sensoryNoKnockTextFirst),
    warmCookedMealsPreferred: Boolean(ov.warmCookedMealsPreferred),
    gatedAccessNote: String(ov.gatedAccessNote || '').trim(),
    voiceFirst: typeof ov.voiceFirst === 'boolean' ? ov.voiceFirst : Boolean(base.connectivity?.voiceFirst),
    lowData: typeof ov.lowData === 'boolean' ? ov.lowData : Boolean(base.connectivity?.lowData)
  };
}

export function updateMemberDNA(patch = {}) {
  if (!state.profile) return;
  state.profile.memberDna = { ...(state.profile.memberDna || {}), ...patch };
  saveProfile();
}

// v29.5.2: Clear tenant-scoped and legacy v290-v295 keys on Blank Slate / Tenant Reset
export function clearTenantV29Keys(tenantId) {
  const tid = String(tenantId || state.tenantId || 'westbridge').replace(/[^a-z0-9_-]/gi, '') || 'westbridge';
  const families = [
    'splice_v290_quick_claims',
    'splice_v291_passkeys',
    'splice_v291_dual_stewards',
    'splice_v292_unfolded_drafts',
    'splice_v293_interop_drafts',
    'splice_v294_care_sprints',
    'splice_v294_sermon_bridge',
    'splice_v294_standalone_os',
    'splice_v295_moving_pass',
    'splice_v295_care_circle',
    'splice_v295_first_90_days',
    'splice_v295_unseen_goal',
    'splice_v302_care_passes',
    'splice_v302_hospital_landings',
    'splice_v302_rescue_bench',
    'splice_v302_dignity_guards',
    'splice_v302_landline_households',
    'splice_v302_concentric_rings',
    'splice_v303_emergency_popup_porch',
    'splice_v303_pq_sealed_notes',
    'splice_v303_sdjwt_screening_vcs',
    'splice_v303_wallet_passes'
  ];
  for (const k of families) {
    try { localStorage.removeItem(`splice:${tid}:${k}`); } catch {}
    try { localStorage.removeItem(k); } catch {}
  }
}
