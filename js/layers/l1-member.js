
function formatHours12hLocal(raw) {
  const s = String(raw || '').trim();
  if (!s || !/\b(?:Mo|Tu|We|Th|Fr|Sa|Su)\s+\d{1,2}:\d{2}/i.test(s)) return s;
  const dayNames = { mo: 'Mon', tu: 'Tue', we: 'Wed', th: 'Thu', fr: 'Fri', sa: 'Sat', su: 'Sun' };
  const to12 = (hhmm) => {
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr || '0', 10);
    if (Number.isNaN(h)) return hhmm;
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`;
  };
  const entries = [];
  for (const part of s.split(/[,;\u00B7]+/)) {
    const m = part.trim().match(/^(Mo|Tu|We|Th|Fr|Sa|Su)\s+(\d{1,2}:\d{2})\s*[-\u2013]\s*(\d{1,2}:\d{2})$/i);
    if (!m) continue;
    entries.push({ d: dayNames[m[1].toLowerCase()], rng: `${to12(m[2])}\u2013${to12(m[3])}` });
  }
  if (!entries.length) return s;
  const grouped = [];
  for (const e of entries) {
    const prev = grouped[grouped.length - 1];
    if (prev && prev.rng === e.rng) prev.end = e.d;
    else grouped.push({ start: e.d, end: e.d, rng: e.rng });
  }
  return grouped.map(g => (g.start === g.end ? `${g.start} ${g.rng}` : `${g.start}\u2013${g.end} ${g.rng}`)).join(' \u00B7 ');
}
import { renderEmergencyFridgeMedicalSheetCard, renderHospitalDischarge24hCard, renderFallProofHomeWalkCard } from '../core/frontier-care-kits-v3062.js';
import { renderFriendOfferAcceptanceSheet } from '../core/audit-hardening-v3061.js';
import { renderMemberVaultAndLocalUnpackSheet, unpackMultiNeedLocally } from '../core/intelligence-trust-wave-d-v306.js';
import { renderPitchInWaveCZone, renderProxyCareAndQualityBar, renderHouseholdCadenceAndPactCard, renderRestorativeAndAccessSheet, applyAccessPhysicsPrefs, recordSpaceVisitForReduction } from '../core/outreach-physics-wave-c-v3052.js';
import { renderMealTrainGuardrailsCard, renderIcuTrafficLightAndBedsideSheet, mountPastorTalkTriageBar } from '../core/playbooks-resilience-wave-b-v3051.js';
import { renderPorchSealAndCircadianStrip, renderTogetherCleanFitBlocks, renderPewConnectCardSheet } from '../core/clean-fit-wave-a-v305.js';
import { renderPorchGrowthDoor, renderNextStepsGrowthHub } from '../core/next-steps-growth-v304.js';
import { renderPorchMyHouseNudgeRibbon, renderWholeLifeStepperDeck, renderDualFiveClosestHomesSheet } from '../core/whole-life-myhouse-v304.js';
import { renderMyHouseContinuityCard, renderTogetherTalkPrepButton, renderPitchInFiveMinBlessingRow, openGentleTalkPrepSheet } from '../core/network-care-v295.js';
import { renderCareSprintsStrip, renderSermonToStreetStripIfActive } from '../core/force-multipliers-v294.js';
import { renderZeroFormUnfoldCard, renderSostaFairMatchStrip } from '../core/zero-form-ai-v292.js';
import { shareGroupChatClaimLink } from '../core/zero-wall-v290.js';
import { renderPorchSlotA, renderPorchSlotB } from '../core/porch-spotlight-v289.js';
import { formatBespokeCopy, getBespokeDemoSeeds } from '../core/church-dna.js';
import { openVerifyChurchMessageSheet, renderUniversalPersonaQuickBar, renderSkipTypingCallMeBar, triggerImmediateSafeQuickExit } from './w19-launchpad-personas.js';
import { renderSevenDeckHouseholdVisualStudio, openSingleHouseholdDeckMicroSheet, renderVisualTogetherFourTabs, openSegmentedVisualMicroSheet } from './w18-visual-micro-sheets.js';
import { renderZeroKnowledgeBinderCard } from './w3-emergency-binder.js';
import { renderMyPassCalendarBadgeAndDoctorCard, renderDoctorVisitPrepCard } from './w12-wave4-stewardship-os.js';
import { renderGuiTileShelf, renderMentoringAndWalkingPartnersTile, renderPortableChurchAndDisabilityAccessBar, openMountedComponentSheet } from './w17-gui-cockpit.js';
import { renderComfortBoundariesSoftSocializingAndFrontYardDrawer } from './w15-build-c-connection-safeguarding.js';
import { renderPodsLoneTimerAedAndAdvocateDrawer, renderHouseholdPeaceWalletPrivacyPassAndRepairDrawer } from './w16-build-d-enterprise-freeze.js';
import { renderActiveTempoBannerIfNeeded, renderSickHelperBatonPassAndShareBar } from './w14-build-b-ai-tempo-global.js';
import { resolvePostalToRegionAndPlaybooks, checkHighHazardVolunteerBoundary } from '../services/zip-climate-resolver.js';
import { renderMilkRunBatchChainerCard, renderSoloParentAndVillageSkillsCard, renderSeasonalSurplusPoolCard, renderBlindTableAndRouteHubCard, renderNeuroWelcomeAndRespiteCard } from './w11-wave3-village-tables.js';
import { renderHospitalBedsideView, renderJustSayItIntentBar, openPrivatePastorSanctuarySheet , renderOneTapThankYouEchoCard } from './w10-wave2-caregiving.js';
import { renderFriendshipAndFamilyBridgeCard } from './w8-friendship-family-bridge.js';
import { idbGet } from '../core/storage-idb.js';
import { renderGoodSamaritanMealShareCard } from './w4-meal-buddy-flows.js';
import { renderPorchSignatureZone, renderPitchInSignatureZone, renderTogetherCareTideZone } from './w1-signature-cards.js';
import { el, clear, showToast, createTrustFooter, iconEl } from '../core/dom.js';
import {
  openSituationPlaybookSheet, renderV285LiveCareTracker, openSoftKnockSheet,
  playDrivewayAudioBrief, renderPorchMoreDrawer, renderMyHouseV285Stack, syncL1SearchRegistry
} from './w28-v285-porch-pack.js';
import { renderPinnedSectionStrip, renderTodayPillIfNeeded, syncActiveStopBar } from '../core/phase0-chrome.js';
import { apiUpsertCarePage, apiSubmitCarePageShadowHold } from '../core/api.js';
import { botanicalDivider, spotArt } from '../core/art.js';
import { state, setBedsideMode, setSpace, getTenant, getConfig, getTerm, getAreaLabel, getActiveStateCode, getResponseWindow, isPlaceholderPhone, isIosNonStandalone, isEmbeddedAppMode, setHorizonDays, saveProfile, saveProfileSilent, recordAndEvaluatePeerHelpAsk, pushMyCareTracker, pushCareQueueItem, cancelCareQueueItem, pushValleyBridgeRequest, notify, getSpeechRate, isLargeSimpleViewActive, toggleLargeSimpleView, rememberSessionEntry, recallSessionEntry, getChurchDNA, getMemberDNA, updateMemberDNA, setTab } from '../core/state.js';
import {
  loadQuotes, loadNeedLadders, loadSafeHarbor,
  loadCrisisChecklists, loadCircles, getValleysCatalog,
  getAskAProBenches, loadFaithShelf, loadHelpCatalog
} from '../core/data.js';
import {
  syncMemberAssets, getNeighborBulletin,
  addNeighborBulletinListing, toggleNeighborBulletinPause, emitBus
} from '../core/bus.js';
import { t } from '../core/i18n.js';
import { openIntakeWizard, openSheet, openQuickCard, openConflictRedirect, closeShell, createDignityPledgeBanner, createPredictabilityReceipt, buildReadAloudSpeedPills } from '../core/shells.js';
import { makeHowLinkBtn } from './l3-field-manual.js';
import { renderAccessibilityAndPorchCard } from './l1-accessibility.js';
import { renderDiscipleshipAndShape } from './l1-discipleship.js';
import { enqueueOfflineAction } from '../core/offline-queue.js';
import { renderMyCareCardView, renderAlertsAndBoundariesView, isMyCareStarterComplete, renderAccountSafetyAndExitView } from './l1-my-care.js';
import { openUnifiedPostHelpSheet } from './l1-post-help.js';
import {
  renderWeekendConnectionCard, renderTableForSixCard,
  renderErrandRadarAndFreeGear, renderLifeStageBridgesCard,
  openShedPoliciesAndBorrowSheet, openNearbyAddOnSheet,
  openSecondOrderRippleSheet
} from './l1-service-sync.js';
import { renderResiliencyAndGrowthSuite } from './l1-resiliency.js';
import {
  renderLivingPorchPulse, renderMyCareProgressStrip,
  openShareGoodNewsSheet, markPrayerAnsweredFlow,
  renderGoodNewsWallCard, renderThisWeeksWalkCard,
  ensureVolunteerDriverAttested, evaluateStructuredHelpInput
} from './l1-porch-plus.js';
import { filterSafePairs } from '../services/safety.js';
import { evaluateOutboundNudge } from '../services/notify-governor.js';
import { getDemoChurchCalendarEvents, formatCalendarEventWhen } from '../services/connectors.js';

const PORCH_STORAGE_KEY = 'splice_v18_porch_circle';
const CARE_PAGES_STORAGE_KEY = 'splice_v184_care_pages';
const THANKS_STORAGE_KEY = 'splice_v184_thanks_log';
const TABLES_STORAGE_KEY = 'splice_v19_open_tables';
const MEMBER_SHED_KEY = 'splice_v191_member_shed';
const CAL_REMINDERS_KEY = 'splice_v198_cal_reminders';
const OFFLINE_CAL_CACHE_KEY = 'splice_v202_cached_cal_events';

let stateComplianceCache = null;
async function loadStateComplianceData() {
  if (stateComplianceCache) return stateComplianceCache;
  try {
    const res = await fetch('/data/state_compliance_packs.json');
    if (res.ok) stateComplianceCache = await res.json();
  } catch { /* fallback below */ }
  return stateComplianceCache;
}

function getActiveClergyDisclosure() {
  const code = getActiveStateCode();
  const pack = stateComplianceCache;
  const j = pack?.jurisdictions?.[code];
  const baseline = pack?.universalFloor?.clergyReportingBaseline ||
    'Pastoral conversations stay confidential within ordained pastoral care, EXCEPT where state law requires reporting suspected child abuse/neglect, vulnerable-adult abuse, or imminent self-harm/violence.';
  if (!j) {
    return {
      code,
      stateName: code,
      summary: baseline,
      childHotline: 'Childhelp National Hotline 1-800-422-4453 (or 911)',
      adultHotline: 'Eldercare / APS Locator 1-800-677-1116 (or 911)'
    };
  }
  return {
    code,
    stateName: j.name || code,
    summary: j.clergyReporting?.summary || baseline,
    childHotline: j.childHotline,
    adultHotline: j.adultHotline
  };
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FDA_TOP_9_ALLERGENS = ['Milk', 'Eggs', 'Fish', 'Crustacean Shellfish', 'Tree Nuts', 'Peanuts', 'Wheat', 'Soybeans', 'Sesame'];
const ASL_LANGUAGE_LABEL = 'ASL (American Sign Language)';
const ASL_INTERPRETER_CERT = 'Certified ASL Interpreter (RID / NIC / CDI / BEI / EIPA / SC:L)';
const MED_INTERPRETER_CERT = 'Medical Interpreter (CCHI / NBCMI / MDH Roster)';
const LEGAL_INTERPRETER_CERT = 'Court / Legal Interpreter (State Roster / NCSC)';
const MAP_STEWARD_SKILL = 'Map & Community Steward (15-Min Monthly Hub Checkup)';

function getBespokeShedCall() {
  const dna = getChurchDNA();
  const cid = dna.chrono?.activeSeasonalFocus || dna.climate?.activeSeasonalFocus || dna.climate?.id || 'temperate';
  const universal = { id: 'sc3', season: 'Year-Round Recovery', item: 'Portable Wheelchair Ramp (6–8 ft) & Shower Bench', need: '1 extra for hospital discharge weeks' };
  if (cid === 'snow_freeze') {
    return [
      { id: 'sc1', season: 'Winter High Demand', item: 'Safe Space Heaters (Tip-Over Auto-Shutoff)', need: '3 loaners ready for heating outages' },
      { id: 'sc2', season: 'Winter High Demand', item: 'Ice-Melt Spreaders & Snow Shovels', need: '2 neighbor loaners on standby' },
      universal
    ];
  }
  if (cid === 'wildfire_smoke') {
    return [
      { id: 'sc1', season: 'Smoke & Heat Readiness', item: 'HEPA Air Purifiers & Box-Fan Filter Kits', need: '4 loaners ready for wildfire smoke days' },
      { id: 'sc2', season: 'Power-Shutoff Readiness', item: 'Portable Battery Power Stations', need: '2 charged loaners for medical devices' },
      universal
    ];
  }
  if (cid === 'extreme_heat') {
    return [
      { id: 'sc1', season: 'Extreme Heat Readiness', item: 'Portable Cooling Fans & Shade Canopies', need: '4 loaners ready for AC outages' },
      { id: 'sc2', season: 'Hydration & Outage Care', item: 'Insulated Coolers & Battery Packs', need: '3 neighbor loaners on standby' },
      universal
    ];
  }
  if (cid === 'hurricane_cyclone' || cid === 'tornado_severe') {
    return [
      { id: 'sc1', season: 'Storm Readiness', item: 'Portable Generators & Heavy Tarps', need: '3 loaners ready for post-storm outages' },
      { id: 'sc2', season: 'Recovery Readiness', item: 'Dehumidifiers & Battery Fans', need: '2 neighbor loaners on standby' },
      universal
    ];
  }
  return [
    { id: 'sc1', season: 'Seasonal Readiness', item: 'Portable Power Banks & Weather Tarps', need: '3 loaners ready for outages' },
    { id: 'sc2', season: 'Home & Yard Support', item: 'Basic Hand-Tool & Cooling Fan Kits', need: '2 neighbor loaners on standby' },
    universal
  ];
}
const SEASONAL_SHED_CALL = () => getBespokeShedCall(); // v30.3.4 dynamic hook (ledger F-036)

const CUSTOM_CHURCH_GROUPS = [
  { id: 'cg1', name: 'Wednesday Men’s Early Coffee & Scripture', schedule: 'Wed · 6:00 AM · Church Commons', area: 'All Areas', joined: false },
  { id: 'cg2', name: 'Thursday Women’s Living-Room Study', schedule: 'Thu · 7:00 PM · Northside', area: 'Northside', joined: false },
  { id: 'cg3', name: 'Sunday Hospitality & Greeting Team', schedule: '1 Sunday / Month · Main Doors', area: 'Campus', joined: false }
];

const DEFAULT_CARE_PAGES = [
  {
    id: 'cp1',
    shareToken: 'peterson-recovery',
    title: 'Post-Surgery Recovery — Peterson Family',
    seasonType: 'Medical Recovery',
    neighborhoodLabel: 'Northside Area',
    allergies: 'Nut-free · Mild spice',
    porchNotes: 'Leave in blue cooler by side garage door. Resting 2–4 PM.',
    freezerFull: false,
    lowEnergyDay: false,
    slots: [
      { id: 's1', category: 'Meal', title: 'Week 1 · Dinner for 4 (Warm or Freezer)', windowLabel: 'Thu 5:00–6:00 PM', status: 'claimed', claimedBy: 'You' },
      { id: 's2', category: 'Meal', title: 'Week 2 · Soup & Bread Drop', windowLabel: 'Next Sat 4:30–5:30 PM', status: 'open', claimedBy: null },
      { id: 's3', category: 'Errand', title: 'Week 3 · Grocery Pickup (Prepaid Curbside)', windowLabel: 'In 2 Weeks · Mon 10:00 AM', status: 'open', claimedBy: null }
    ]
  },
  {
    id: 'cp2',
    shareToken: 'miller-newborn',
    title: 'Welcome Baby — Miller Household',
    seasonType: 'Newborn',
    neighborhoodLabel: 'West Area',
    allergies: 'Dairy-light preferred',
    porchNotes: 'Front porch bench drop—text when leaving so we can bring it inside.',
    freezerFull: false,
    lowEnergyDay: false,
    slots: [
      { id: 's4', category: 'Meal', title: 'Week 1 · Family Dinner Drop', windowLabel: 'Fri 5:30 PM', status: 'open', claimedBy: null },
      { id: 's5', category: 'Meal', title: 'Week 2 · Breakfast Basket', windowLabel: 'Next Sun 8:30 AM', status: 'open', claimedBy: null }
    ]
  }
];

const DEFAULT_TABLES = [
  { id: 't1', title: 'Friday Porch Chili & Firepit (Phone-Free)', vibe: 'Phone-Free Family Night', when: 'Fri · 6:00 PM', area: 'Northside', seatsTotal: 6, seatsTaken: 3, approvalMode: 'instant', tableAngel: false, coPilot: false, joined: false },
  { id: 't2', title: 'Sunday Post-Service Soup Table', vibe: 'Sunday Lunch', when: 'Sun · 12:15 PM', area: 'West Area', seatsTotal: 8, seatsTaken: 3, approvalMode: 'instant', tableAngel: false, coPilot: false, joined: false }
];

function syncProfileToBus(p) {
  const levels = p.languageLevels || {};
  const levelVals = Object.values(levels);
  const hasAsl = (p.spokenLanguages || []).includes(ASL_LANGUAGE_LABEL) || Boolean(p.conversationalAsl);
  const hasAslCert = (p.certifications || []).includes(ASL_INTERPRETER_CERT) || levelVals.includes('formal_asl');
  const hasMedInterp = (p.certifications || []).includes(MED_INTERPRETER_CERT) || levelVals.includes('formal_med');
  const hasLegalInterp = (p.certifications || []).includes(LEGAL_INTERPRETER_CERT) || levelVals.includes('formal_legal');
  const hasBlower = (p.shedItems || []).includes('Snowblower');
  const hasSteward = (p.skills || []).includes(MAP_STEWARD_SKILL);
  const bridges = Array.isArray(p.communityBridges) && p.communityBridges.length
    ? [...new Set(['Deaf / Hard of Hearing', 'Hispanic / Latino', 'Hmong', ...p.communityBridges])]
    : ['Deaf / Hard of Hearing', 'Hispanic / Latino', 'Hmong'];

  syncMemberAssets({
    aslSigners: 2 + (hasAsl ? 1 : 0),
    certifiedAslInterpreters: 1 + (hasAslCert ? 1 : 0),
    formalMedicalInterpreters: 1 + (hasMedInterp ? 1 : 0),
    formalLegalInterpreters: hasLegalInterp ? 1 : 0,
    communityBridges: bridges,
    motelOwners: 1 + (p.motelOwner ? 1 : 0),
    shortTermHospitalityRooms: 2 + (p.shortTermHospitalityRoom ? 1 : 0),
    accreditedHostHomeInterest: 1 + (p.accreditedHostHomeInterest ? 1 : 0),
    mapStewards: 1 + (hasSteward ? 1 : 0),
    snowblowers: 4 + (hasBlower ? 1 : 0),
    blockoutDates: p.blockoutDates || '',
    householdSyncMode: p.householdSyncMode || 'Serve Together'
  });
}

function getTierBadgeMeta(item) {
  if (item.requiresHnoa || /vetted|cleared/i.test(item.tier || '')) {
    return { cls: 'badge badge-harbor', text: 'Screened Helper' };
  }
  if (/partner|licensed/i.test(item.tier || '')) {
    return { cls: 'badge badge-amber', text: 'Local Partner' };
  }
  return { cls: 'badge badge-emerald', text: 'Neighbor Porch' };
}

function resolveCrisisHowGuide(crisisId) {
  const id = String(crisisId || '').toLowerCase();
  if (/death|widow|bereave|funeral/.test(id)) return 'fm_funeral';
  if (/icu|hosp|surg|cancer/.test(id)) return 'fm_discharge';
  if (/dv|abuse|youth_sh|suicide|stalk/.test(id)) return 'fm_abuse_crisis';
  if (/layoff|bill|shutoff|evict|finance|debt/.test(id)) return 'fm_501r';
  return 'fm_basics';
}

function resolveHelpHowGuide(ladderId) {
  if (ladderId === 'expense') return 'fm_501r';
  if (ladderId === 'newborn' || ladderId === 'moving') return 'fm_discharge';
  return 'fm_basics';
}

function getUpcomingDayStrip() {
  const now = new Date();
  const days = [
    { key: 'all', label: 'All Open' },
    { key: 'today', label: `Today (${DAY_NAMES[now.getDay()]})` }
  ];
  for (let i = 1; i <= 6; i++) {
    const d = new Date(now.getTime() + i * 86400000);
    const dayName = DAY_NAMES[d.getDay()];
    days.push({
      key: i === 1 ? 'tomorrow' : dayName.toLowerCase(),
      dayCode: dayName,
      label: i === 1 ? `Tomorrow (${dayName})` : `${dayName} ${d.getMonth() + 1}/${d.getDate()}`
    });
  }
  days.push({ key: 'flexible', label: 'Flexible Timing' });
  return days;
}

const l1Local = {
  serveSub: 'needs',
  bulletinLane: 'all',
  gatherSub: 'weekend',
  mycareSub: 'card',
  starterDismissed: false,
  serveDayFilter: 'all',
  quick15Only: false,
  fromHomeOnly: false,
  kidFriendlyOnly: false,
  sandwichGenOnly: false,
  matchedMyHouseOnly: false,
  showAllNeeds: false,
  openNeeds: [
    { id: 'n1', title: 'A household in Northside needs a warm dinner drop', revealTitle: 'Porch Meal Drop — Peterson Family (Blue cooler by side garage)', anonymousUntilClaimed: true, squadPriority: true, window_label: 'Thu 5:00–6:00 PM', dayTag: 'thu', quick15: true, fromHome: false, kidFriendly: true, sandwichGen: false, tier: 'Porch Drop (No Entry Needed)', category: 'meals', outdoor: false, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n2', title: 'A senior household in West Area needs porch & walkway clearing', revealTitle: 'Porch & Walkway Clearing — Mrs. Lindqvist', anonymousUntilClaimed: true, squadPriority: true, corridor: 'Northside', area: 'Northside', window_label: 'Sat 9:30–11:30 AM', dayTag: 'tomorrow', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: true, tier: 'Outdoor Helper', category: 'yard', outdoor: true, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: true },
    { id: 'n3', title: 'A household in Central Area needs prepaid grocery pickup', revealTitle: 'Prepaid Curbside Pickup & Porch Drop — Davis Household', anonymousUntilClaimed: true, squadPriority: false, requiresDriving: true, corridor: 'Northside', area: 'Northside', window_label: 'Sat 10:00 AM–12:00 PM', dayTag: 'sat', quick15: true, fromHome: false, kidFriendly: true, sandwichGen: false, tier: 'Porch Drop (No Entry Needed)', category: 'meals', outdoor: false, hazardous: false, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n4', title: 'A neighbor in Rogers needs a clinic ride', revealTitle: 'Outpatient Follow-Up Ride — Mr. Alvarez', anonymousUntilClaimed: true, squadPriority: false, requiresDriving: true, window_label: 'Fri 9:30 AM', dayTag: 'fri', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: false, tier: 'Vetted Church Driver', category: 'rides', outdoor: false, hazardous: true, requiresHnoa: true, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n5', title: 'Handwritten Encouragement Card & Phone Check-In (Homebound)', revealTitle: 'Encouragement Card & Phone Hello — Homebound Care List', anonymousUntilClaimed: false, squadPriority: false, window_label: 'Today · From Home', dayTag: 'today', quick15: true, fromHome: true, kidFriendly: true, sandwichGen: false, tier: 'From Home / Card or Call', category: 'pets', outdoor: false, hazardous: false, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n6', title: 'Evening Senior Companionship Visit (2 Hours)', revealTitle: 'Friendly Living-Room Visit — Thompson Family Caregiver Breather', anonymousUntilClaimed: true, squadPriority: true, window_label: 'Fri 6:00–8:00 PM', dayTag: 'fri', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: true, tier: 'Evening / Weekend Swap', category: 'fixes', outdoor: false, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: false }
  ],
  gearItems: [
    { id: 'g1', name: 'Knee Scooter & Crutches Set', status: 'Available', holder: 'Church Care Closet', motorized: false, fairDraw: false },
    { id: 'g2', name: 'Portable Wheelchair Ramp (6 ft)', status: 'Available', holder: 'Care Team Garage', motorized: false, fairDraw: false },
    { id: 'g3', name: 'Inverter Generator (High-Demand Storm Loaner)', status: 'Available', holder: 'Church Shed', motorized: true, fairDraw: true }
  ],
  prayers: [
    { id: 'p1', text: 'Recovering smoothly after knee replacement — grateful for the meal drops.', scope: 'Church Family', count: 6, prayed: false, flagged: false, answered: true, praiseNote: 'Walking without crutches this week — thank you for praying!' },
    { id: 'p2', text: 'Wisdom and calm for an upcoming job interview this Thursday.', scope: 'Church Family', count: 4, prayed: false, flagged: false, answered: false }
  ],
  groups: CUSTOM_CHURCH_GROUPS.map(g => ({ ...g })),
  shelfFilter: 'All'
};

if (typeof document !== 'undefined') {
  document.addEventListener('splice:member-profile-reset', () => {
    l1Local.serveDayFilter = 'all';
    l1Local.quick15Only = false;
    l1Local.fromHomeOnly = false;
    l1Local.kidFriendlyOnly = false;
    l1Local.sandwichGenOnly = false;
    l1Local.shelfFilter = 'All';
    l1Local.starterDismissed = false;
    l1Local.openNeeds = l1Local.openNeeds.filter(nd => !/^n\d{10,}|^ask_\d{10,}|^need_\d{10,}/.test(String(nd.id || '')) && !nd.userCreated);
    l1Local.prayers = l1Local.prayers.filter(pr => !/^p\d{10,}/.test(String(pr.id || '')) && !pr.userCreated);
    for (const nd of l1Local.openNeeds) { nd.status = 'open'; nd.shadowTaken = false; }
    for (const pr of l1Local.prayers) { pr.prayed = false; pr.flagged = false; }
  });
}

function loadJsonKey(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function saveJsonKey(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

function loadPorchCircle() { return loadJsonKey(PORCH_STORAGE_KEY, []); }
function savePorchCircle(list) { saveJsonKey(PORCH_STORAGE_KEY, list); }
function loadCarePages() { return loadJsonKey(CARE_PAGES_STORAGE_KEY, DEFAULT_CARE_PAGES.map(p => ({ ...p, slots: p.slots.map(s => ({ ...s })) }))); }
function saveCarePages(pages) { saveJsonKey(CARE_PAGES_STORAGE_KEY, pages); }
function loadThanksLog() { return loadJsonKey(THANKS_STORAGE_KEY, []); }
function saveThanksLog(log) { saveJsonKey(THANKS_STORAGE_KEY, log); }
function loadTables() {
  const bespoke = getBespokeDemoSeeds(getChurchDNA()).tables;
  const saved = loadJsonKey(TABLES_STORAGE_KEY, null);
  if (!Array.isArray(saved) || !saved.length) return bespoke;
  const onlyLegacy = saved.every(x => x && (x.id === 't1' || x.id === 't2') && /Firepit|Soup Table/i.test(String(x.title || '')));
  return onlyLegacy ? bespoke : saved;
}
function saveTables(list) { saveJsonKey(TABLES_STORAGE_KEY, list); }
function loadMemberShed() { return loadJsonKey(MEMBER_SHED_KEY, []); }
function saveMemberShed(list) { saveJsonKey(MEMBER_SHED_KEY, list); }

function normalizeImportedChurchEvents(list = []) {
  return (Array.isArray(list) ? list : [])
    .filter(ev => ev && ev.title)
    .map((ev, idx) => {
      const dateText = String(ev.dateText || ev.whenLabel || 'Upcoming').trim();
      const parsedMs = Date.parse(dateText);
      return {
        id: String(ev.id || `imp_ev_${idx}_${String(ev.title).slice(0, 16).replace(/[^a-z0-9]+/gi, '_')}`),
        title: String(ev.title).trim().slice(0, 90),
        startsAt: Number.isFinite(parsedMs) ? new Date(parsedMs).toISOString() : '',
        dateText,
        whenLabel: dateText,
        locationLabel: String(ev.location || ev.locationLabel || '').trim().slice(0, 70),
        url: String(ev.url || '').trim(),
        source: String(ev.source || 'Imported Church Schedule').trim()
      };
    });
}

function getVisibleChurchEvents() {
  const cfg = getConfig();
  const synced = Array.isArray(cfg.syncedEvents) ? cfg.syncedEvents : [];
  const imported = normalizeImportedChurchEvents(cfg.importedEvents);
  const isRealChurch = Boolean(cfg.churchWebsiteUrl || cfg.churchNameOverride);
  if (synced.length || imported.length) {
    const seen = new Set();
    const merged = [];
    for (const ev of [...synced, ...imported]) {
      const k = String(ev?.title || '').trim().toLowerCase();
      if (!k || seen.has(k)) continue;
      seen.add(k);
      merged.push(ev);
    }
    saveJsonKey(OFFLINE_CAL_CACHE_KEY, merged.slice(0, 12));
    return merged;
  }
  if (isRealChurch) {
    if (cfg.serviceTimesNote) {
      return [{
        id: 'imported_weekly_worship',
        title: `${getTenant().name} — Weekly Worship Services`,
        startsAt: '',
        dateText: formatHours12hLocal(cfg.serviceTimesNote),
        whenLabel: formatHours12hLocal(cfg.serviceTimesNote),
        locationLabel: [cfg.cityOverride, cfg.stateCodeOverride].filter(Boolean).join(', '),
        url: cfg.importedSectionUrls?.events || cfg.churchWebsiteUrl || '',
        source: 'Imported Service Times'
      }];
    }
    return [];
  }
  const cachedOffline = loadJsonKey(OFFLINE_CAL_CACHE_KEY, []);
  if (cachedOffline.length) return cachedOffline;
  return cfg.practiceMode ? getDemoChurchCalendarEvents() : [];
}

function toggleCalendarEventReminder(ev) {
  const map = loadJsonKey(CAL_REMINDERS_KEY, {});
  const cur = Boolean(map[ev.id]);
  if (!cur) {
    const gate = evaluateOutboundNudge({
      category: 'events',
      topicKey: `cal_${ev.id}`,
      isRoutine: true
    });
    if (!gate.allow && gate.reason === 'tcpa_opted_out') {
      showToast('Calendar text reminders are muted in Quiet Hours & Texts — tap Add to Phone (.ics) instead.');
      return;
    }
  }
  map[ev.id] = !cur;
  saveJsonKey(CAL_REMINDERS_KEY, map);
  showToast(!cur
    ? `24-hour reminder set for "${ev.title}" (respects your quiet hours).`
    : `Reminder cleared for "${ev.title}".`);
  notify();
}

function buildSubBar(options, activeKey, onPick, trailingNode = null) {
  return el('div', { class: 'workspace-subbar' }, [
    el('div', { class: 'sub-pills', role: 'group', 'aria-label': 'Section view' }, options.map(opt =>
      el('button', {
        type: 'button',
        class: 'sub-pill',
        'aria-pressed': String(activeKey === opt.key),
        text: opt.label,
        onClick: () => onPick(opt.key)
      })
    )),
    trailingNode
  ].filter(Boolean));
}

export function speakGuideText(text) {
  if (!('speechSynthesis' in window)) {
    showToast('Read Aloud is not supported in this browser.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(String(text || ''));
  utter.lang = state.lang || 'en';
  utter.rate = getSpeechRate();
  window.speechSynthesis.speak(utter);
  showToast('Reading aloud… tap Stop Audio anytime.');
}

export function downloadIcsFile(title, whenLabel, daysOut = 2, startIso = '') {
  const esc = s => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
  const pad = n => String(n).padStart(2, '0');
  const fmtUtc = d => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

  let start = startIso ? new Date(startIso) : null;
  if (!start || Number.isNaN(start.getTime())) {
    start = new Date(Date.now() + Math.max(1, Number(daysOut) || 1) * 86400000);
    start.setHours(17, 0, 0, 0);
  }
  const end = new Date(start.getTime() + 60 * 60000);
  const now = new Date();
  const uid = `splice-${Date.now()}@splicetogether.com`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Splice Church Care//v25.6.8//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${fmtUtc(now)}`,
    `DTSTART:${fmtUtc(start)}`,
    `DTEND:${fmtUtc(end)}`,
    `SUMMARY:${esc(title)}`,
    `DESCRIPTION:${esc(`Scheduled via ${getTenant().name} on Splice (${whenLabel}).`)}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  const blob = new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  showToast('Calendar invite (.ics) saved.');
}

function buildGroupedSelect(items, selectedId, ariaLabel, onChange) {
  const sel = el('select', { class: 'select', 'aria-label': ariaLabel });
  const byGroup = new Map();
  for (const item of items) {
    const g = item.group || 'General';
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g).push(item);
  }
  for (const [groupName, groupItems] of byGroup.entries()) {
    const og = el('optgroup', { label: groupName }, groupItems.map(item =>
      el('option', {
        value: item.id,
        text: `${item.icon ? `${item.icon} ` : ''}${item.label}${item.tier ? ` — ${item.tier}` : ''}`,
        selected: item.id === selectedId
      })
    ));
    sel.appendChild(og);
  }
  sel.addEventListener('change', () => onChange(sel.value));
  return sel;
}

async function openInfoPin(pinKey) {
  const catalog = await loadHelpCatalog();
  const entry = catalog[pinKey];
  if (!entry) {
    showToast('Privacy & safety details loaded.');
    return;
  }
  openSheet({
    title: entry.title,
    subtitle: entry.badge || 'Splice™ Privacy Shield',
    bodyNodes: [
      el('div', { class: 'data-list' }, (entry.points || []).map(pt =>
        el('div', { class: 'data-row' }, [el('span', { text: pt })])
      ))
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Close', onClick: () => closeShell(true) })
    ]
  });
}

function makeInfoPinBtn(pinKey, ariaLabel) {
  return el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    'aria-label': ariaLabel || 'How this protects your privacy',
    title: 'How this protects your privacy',
    text: '?',
    onClick: () => openInfoPin(pinKey)
  });
}

function showOfflineCrisisFallback(tenant) {
  const realPhone = !isPlaceholderPhone(tenant.carePhone);
  const dialButtons = [
    el('a', { href: 'tel:911', class: 'btn btn-rose', text: 'Call 911 (Emergency)' }),
    el('a', { href: 'tel:988', class: 'btn btn-harbor', text: 'Call / Text 988 (Crisis Lifeline)' })
  ];
  if (realPhone) {
    dialButtons.push(
      el('a', {
        href: `tel:${tenant.carePhone.replace(/[^0-9+]/g, '')}`,
        class: 'btn btn-amber',
        text: `Call ${tenant.name} (${tenant.carePhone})`
      })
    );
  }

  openSheet({
    title: 'No Cell Data — Call Directly',
    subtitle: 'Splice never fakes a Crisis or Pastor alert while offline. Use direct cellular calling below:',
    bodyNodes: [
      el('div', { class: 'notice-bar notice-rose', text: 'Your phone is currently offline. Tap a number below to connect immediately over cellular voice or text.' }),
      el('div', { class: 'stack-row block-gap-md' }, dialButtons)
    ]
  });
}

function confirmLaborOrGearSafety(title, onAccept) {
  openSheet({
    title: `Quick Safety Check — ${title}`,
    subtitle: 'Neighborly hands-on help · Please confirm before stepping in',
    bodyNodes: [
      el('div', { class: 'notice-bar', text: 'Check equipment before starting, work within a comfortable physical pace, and leave roof, high-ladder, chainsaw, or licensed electrical/gas repairs to licensed pros.' })
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Confirm & Continue ✓', onClick: () => { closeShell(true); onAccept(); } })
    ]
  });
}

/**
 * 2-Step Dignity Reveal for Anonymous-Until-Claimed Neighbor Requests
 * Prevents casual "claim-to-unmask" snooping by confirming time-window commitment first
 * and logging the reveal commitment cleanly.
 */
function openDignityClaimConfirmSheet(item, onCommit) {
  openSheet({
    title: 'Confirm Time Window & Dignity Promise',
    subtitle: `${item.window_label} · ${item.tier}`,
    showDignityPledge: true,
    bodyNodes: [
      echoHost,
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'To protect neighbor dignity, household first names and porch drop-off instructions unlock only after you confirm you can cover this time window.'
        }),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: item.title }),
            el('p', { class: 'muted', text: `Window: ${item.window_label} · Drop-off details erase automatically 7 days after completion.` })
          ])
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Not This Window', onClick: () => closeShell(true) }),
      el('button', { type: 'button', class: 'btn btn-neutral', text: '📤 Share to Group Chat', onClick: () => shareGroupChatClaimLink(item) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'I Can Cover This — Unlock Details ✓',
        onClick: () => {
          closeShell(true);
          onCommit();
        }
      })
    ]
  });
}

function renderLogisticsInputs(fields, form) {
  if (!Array.isArray(fields) || !fields.length) return null;
  form.logistics = form.logistics || {};
  return el('div', { class: 'data-list block-gap-end' }, fields.map(f => {
    let control;
    if (f.type === 'select') {
      if (!form.logistics[f.key]) form.logistics[f.key] = f.options?.[0] || '';
      control = el('select', { class: 'select', 'aria-label': f.label }, (f.options || []).map(opt =>
        el('option', { value: opt, text: opt, selected: form.logistics[f.key] === opt })
      ));
      control.addEventListener('change', () => { form.logistics[f.key] = control.value; });
    } else {
      control = el('input', {
        class: 'input',
        type: 'text',
        placeholder: f.placeholder || '',
        value: form.logistics[f.key] || ''
      });
      control.addEventListener('input', () => { form.logistics[f.key] = control.value; });
    }
    return el('div', { class: 'field' }, [el('label', { text: f.label }), control]);
  }));
}

function triggerIntercessoryPrayerFirst({ mode = 'crisis', isSafeHarbor = false, allowFirstName = false }) {
  const jitterMins = isSafeHarbor ? (3 + Math.floor(Math.random() * 10)) : 0;
  const prayerCount = isSafeHarbor ? 5 : 7;

  emitBus('intercessory_prayer_triggered', {
    mode,
    zeroPii: isSafeHarbor || !allowFirstName,
    jitterMins,
    prayingNowCount: prayerCount
  });

  if (!isSafeHarbor) {
    l1Local.prayers.unshift({
      id: `p_auto_${Date.now()}`,
      text: allowFirstName
        ? 'Urgent Care Watch: Praying for strength, peace, and wisdom for a church household walking through a hard hour right now.'
        : 'Anonymous Urgent Watch: Lord, You know the name and the home — surround them with peace, protection, and timely help.',
      scope: '24-Hr Urgent Watch',
      count: prayerCount,
      prayed: false,
      flagged: false,
      answered: false
    });
  }

  return { jitterMins, prayerCount };
}

function openPostCrisisHoldOntoHopeSheet({ isSafeHarbor = false, prayerCount = 7 }) {
  const cfg = getConfig();
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const hopeCopy = isSafeHarbor
    ? (cfg.redemptionMessage || '“God is our refuge and strength, an ever-present help in trouble.” (Psalm 46:1, WEB) — You are not alone, and you do not have to carry this in the dark.')
    : (cfg.crisisHopeMessage || '“Cast all your worries on him, because he cares for you.” (1 Peter 5:7, WEB) — Breathe. Today only asks for one small step at a time, and God holds the center.');

  openSheet({
    title: 'You Are Covered in Prayer Right Now',
    subtitle: `${prayerCount} prayer partners from our church are lifting you up right now`,
    calm: true,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: hopeCopy }),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: `🔊 ${t('read_aloud_btn', 'Read Aloud')}`,
            onClick: () => speakGuideText(hopeCopy)
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Stop Audio',
            onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
          }),
          buildReadAloudSpeedPills()
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'One Step at a Time' }),
            el('p', { class: 'muted', text: `You do not need to solve next month tonight. Your ${careLeadTerm} is handling the next practical step.` })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Life & Faith Shelf — Quiet Comfort & Practical Guides' }),
            el('p', { class: 'muted', text: 'Pastor-chosen Scripture promises, hospital bill relief steps, and local counseling resources whenever you are ready.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Open Shelf →',
            onClick: () => {
              closeShell(true);
              l1Local.mycareSub = 'growth';
              setSpace('mypass');
            }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

export function openNeighborBulletinPostSheet() {
  const areaLbl = getAreaLabel();
  const laneSel = el('select', { class: 'select', 'aria-label': 'Help category' }, [
    el('option', { value: 'chores', text: 'Chores, Yard, Pets & Home Repair' }),
    el('option', { value: 'meals', text: 'Meals, Cooking & Freezer Drops' }),
    el('option', { value: 'rides', text: 'Rides, Errands & Grocery Runs' }),
    el('option', { value: 'tech', text: 'Tech, Phone & Paperwork Help' }),
    el('option', { value: 'tutoring', text: 'Tutoring, Resume & Mentoring' }),
    el('option', { value: 'babysitting', text: 'In-Home Babysitting (Private Family Arrangement)' })
  ]);
  const titleIn = el('input', { class: 'input', placeholder: `e.g., ${getChurchDNA().climate.outdoorExample}, Dog Walking, or Friday Babysitting` });
  const whoIn = el('input', { class: 'input', placeholder: 'Your first name (or Parent/Household Name if posting for a teen)' });
  const areaIn = el('input', { class: 'input', placeholder: `${areaLbl} (e.g., Northside / West Area)` });
  const exchangeSel = el('select', { class: 'select', 'aria-label': 'Exchange type' }, [
    el('option', { value: 'Free Favor', text: 'Free Favor (Gift to a Neighbor)' }),
    el('option', { value: 'Skill / Time Swap', text: 'Skill / Time Swap (Trade Help Ahead of Time)' }),
    el('option', { value: 'Paid Side-Job / Teen Work', text: 'Paid Side-Job / Teen Work (Settled Privately Off-Platform)' })
  ]);
  const leadSel = el('select', { class: 'select', 'aria-label': 'Advance notice needed' }, [
    el('option', { value: '1+ Week Notice', text: 'Plan Ahead — 1+ Week Notice Preferred' }),
    el('option', { value: '3+ Days Notice', text: 'A Few Days Notice (3+ Days)' }),
    el('option', { value: 'Flexible', text: 'Flexible / Open Schedule' })
  ]);
  const notesIn = el('textarea', { class: 'textarea', maxlength: '180', placeholder: 'Helpful details, typical open days, or references available on request (max 180 chars)…' });
  const certsWrap = el('div', { class: 'field', hidden: true });
  const certsIn = el('input', { class: 'input', placeholder: 'Optional self-reported training (e.g., Red Cross Babysitter / CPR)' });
  certsWrap.appendChild(el('label', { text: 'Self-Reported Training (No Church Background-Check Badges)' }));
  certsWrap.appendChild(certsIn);

  const babysitNotice = el('div', {
    class: 'notice-bar notice-amber',
    hidden: true,
    text: 'Private Family Arrangement Only: Babysitting listings are a neighbor directory—not a church-operated, supervised, or insured program. Parents are responsible for interviewing and checking references.'
  });

  laneSel.addEventListener('change', () => {
    const isBabysit = laneSel.value === 'babysitting';
    certsWrap.hidden = !isBabysit;
    babysitNotice.hidden = !isBabysit;
  });

  const isYouthCb = el('input', { type: 'checkbox' });
  const parentConfirmCb = el('input', { type: 'checkbox' });
  const parentConfirmRow = el('label', { class: 'check-tile', hidden: true }, [
    parentConfirmCb,
    el('span', { text: 'Parent / Guardian Managed: I am the parent/guardian creating this listing and ALL inquiries route to me first (zero direct messaging to minors under 18).' })
  ]);
  isYouthCb.addEventListener('change', () => {
    parentConfirmRow.hidden = !isYouthCb.checked;
    if (!isYouthCb.checked) parentConfirmCb.checked = false;
  });

  openSheet({
    title: 'Offer Practical Help or Teen Work Ahead of Time',
    subtitle: 'Share chores, pet care, cooking, or private babysitting—pause anytime in one tap.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Non-commercial neighbor board (zero MLM or business pitching). Any private pay or trades are settled directly between households.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Choose Category' }), laneSel]),
        babysitNotice,
        el('div', { class: 'field' }, [el('label', { text: 'What Can You Help With?' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Name / Parent Contact Name' }), whoIn]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} / General Area` }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Arrangement Style' }), exchangeSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Advance Notice Needed' }), leadSel]),
        certsWrap,
        el('label', { class: 'check-tile' }, [isYouthCb, el('span', { text: 'This listing is for my teen / youth (under 18).' })]),
        parentConfirmRow,
        el('div', { class: 'field' }, [el('label', { text: 'Details & Typical Availability' }), notesIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Publish Listing ✓',
        onClick: () => {
          const res = addNeighborBulletinListing({
            lane: laneSel.value,
            title: titleIn.value,
            offeredBy: whoIn.value,
            area: areaIn.value || areaLbl,
            exchange: exchangeSel.value,
            leadTime: leadSel.value,
            notes: notesIn.value,
            certs: certsIn.value,
            isYouthListing: isYouthCb.checked,
            parentManaged: parentConfirmCb.checked
          });
          if (!res.ok) { showToast(res.message); return; }
          closeShell(true);
          showToast('Listing published — tap Pause anytime when your week fills up.');
          notify();
        }
      })
    ]
  });
}

function openDishSafetyLabel(pageTitle = 'Neighbor Meal Drop') {
  const dishIn = el('input', { class: 'input', placeholder: 'e.g., Chicken Wild Rice Soup & Rolls' });
  const reheatIn = el('input', { class: 'input', placeholder: 'e.g., Bake covered at 350°F for 30 min (or microwave 2–3 min)' });
  const singleServeCb = el('input', { type: 'checkbox' });
  const checkedAllergens = new Set();
  const summaryBox = el('div', { class: 'dish-allergen-summary allergen-none', text: 'FDA TOP-9 ALLERGENS: None Checked' });

  const allergenTiles = el('div', { class: 'check-grid' }, FDA_TOP_9_ALLERGENS.map(a => {
    const cb = el('input', { type: 'checkbox' });
    cb.addEventListener('change', () => {
      if (cb.checked) checkedAllergens.add(a);
      else checkedAllergens.delete(a);
      const list = [...checkedAllergens];
      summaryBox.textContent = list.length
        ? `CONTAINS TOP-9 ALLERGENS: ${list.join(', ').toUpperCase()}`
        : 'FDA TOP-9 ALLERGENS: None Checked';
      summaryBox.className = list.length ? 'dish-allergen-summary' : 'dish-allergen-summary allergen-none';
    });
    return el('label', { class: 'check-tile' }, [cb, el('span', { text: a })]);
  }));

  openSheet({
    title: 'Printable Dish Safety & Top-9 Allergen Label',
    subtitle: `${pageTitle} · Home-cooked neighbor hospitality`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Home-cooked neighbor hospitality — refrigerate promptly (keep out of 40°F–140°F danger zone) and reheat thoroughly.' }),
        el('div', { class: 'dish-label-card' }, [
          el('strong', { text: `Prepared: ${new Date().toLocaleDateString()} · No-Return Disposable Container` }),
          el('label', { class: 'check-tile block-gap-sm' }, [singleServeCb, el('span', { text: 'Packed in Individual Single-Serve Portions (Great for Seniors & Busy Evenings)' })]),
          el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Dish Name' }), dishIn]),
          el('div', { class: 'field block-gap-sm' }, [el('label', { text: 'Reheating Steps' }), reheatIn]),
          el('strong', { class: 'block-gap-md', text: 'Check Any FDA Top-9 Major Allergens Present:' }),
          el('div', { class: 'block-gap-sm' }, [allergenTiles]),
          summaryBox
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-harbor', text: 'Print Dish Label', onClick: () => window.print() }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

function openPostHelpPulse(mode = 'helper', itemTitle = 'Recent Porch Meal Drop', otherPartyName = 'Neighbor') {
  openUnifiedPostHelpSheet({
    role: mode === 'recipient' ? 'recipient' : 'helper',
    itemTitle,
    otherPartyName
  });
}

function openSafeValleyBridge() {
  const valleys = getValleysCatalog();
  let selectedValley = valleys[0]?.id;
  const safeSel = el('select', { class: 'select', 'aria-label': 'Safe contact window' }, [
    el('option', { value: 'Text first — weekday mornings', text: 'Text first — weekday mornings' }),
    el('option', { value: 'Coffee at church or neutral spot', text: 'Coffee at church or neutral public spot' }),
    el('option', { value: 'Do NOT call or text — I will reach out to Pastor', text: 'Do NOT call or text — I will reach out to Pastor' })
  ]);

  const valleySelect = buildGroupedSelect(valleys, selectedValley, 'Choose a life road', val => { selectedValley = val; });

  openSheet({
    title: 'Talk With Someone Who Has Walked This Road',
    subtitle: 'Warm 1-to-1 introduction to someone in our church who has walked this same road.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'How This Protects Both People: (1) A Pastor or Care Lead checks in briefly first. (2) A steady peer receives a nameless preview with private Pass/Accept. (3) Starts with one simple coffee conversation, with an easy Warm Hand-Back to a Pastor anytime.' }),
        el('div', { class: 'notice-bar notice-amber', text: 'Neighborly Companion Boundary: Peer companions are caring church neighbors—not licensed therapists, attorneys, or formal counselors.' }),
        el('div', { class: 'field' }, [el('label', { text: '1. Choose the Road You Are Walking' }), valleySelect]),
        el('div', { class: 'field' }, [el('label', { text: '2. Preferred Way for a Pastor or Care Lead to Reach Out' }), safeSel])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Request Pastor Step-In',
        onClick: () => {
          pushCareQueueItem({
            label: 'Peer Companion Warm Hand-Back Requested (Pastor Step-In)',
            tier: 'Ordained Pastor / Care Lead',
            category: 'valley_handback'
          });
          closeShell(true);
          showToast('Sent privately — a Pastor will step in smoothly.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Request Quiet Introduction ✓',
        onClick: () => {
          const vObj = valleys.find(v => v.id === selectedValley) || valleys[0];
          triggerIntercessoryPrayerFirst({ mode: 'safe_harbor', isSafeHarbor: true, allowFirstName: false });
          pushValleyBridgeRequest({
            valleyId: vObj.id,
            valleyLabel: vObj.label,
            safeWindow: safeSel.value
          });
          closeShell(true);
          showToast(`Introduction requested quietly (${vObj.label}) & anonymous prayer watch started.`);
        }
      })
    ]
  });
}

function openWalkInWithMeSheet() {
  const serviceSel = el('select', { class: 'select', 'aria-label': 'Service time' }, [
    el('option', { value: 'This Sunday · Early Service', text: 'This Sunday · Early Service' }),
    el('option', { value: 'This Sunday · Late Service', text: 'This Sunday · Late Service' }),
    el('option', { value: 'Next Sunday · Any Service', text: 'Next Sunday · Any Service' })
  ]);
  const sundayBuddyCb = el('input', { type: 'checkbox' });
  const noteIn = el('input', { class: 'input', maxlength: '120', placeholder: 'e.g., First Sunday back in a while, coming solo, or sensory-friendly buddy' });

  openSheet({
    title: 'Walk In With Me & Sunday Buddy',
    subtitle: 'Meet a friendly face at the main entrance so nobody walks in alone.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'A screened welcome host meets you in the main-door lobby sightline before the service (your exact seat is never posted publicly).' }),
        el('div', { class: 'field' }, [el('label', { text: 'Which Sunday Service?' }), serviceSel]),
        el('label', { class: 'check-tile' }, [sundayBuddyCb, el('span', { text: 'Sunday Buddy (Open-Sightline Companion): Pair our household with a screened buddy for disability or sensory support.' })]),
        el('div', { class: 'field' }, [el('label', { text: 'Anything Helpful to Know? (Optional)' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Match Me Before Sunday ✓',
        onClick: () => {
          pushCareQueueItem({
            label: `${sundayBuddyCb.checked ? 'Sunday Buddy (In-Sightline)' : 'Walk In With Me'} (${serviceSel.value})${noteIn.value.trim() ? ` — ${noteIn.value.trim()}` : ''}`,
            tier: 'Hospitality / Care Team',
            category: 'tables'
          });
          closeShell(true);
          showToast('Matched! A welcome host will reach out before Sunday.');
        }
      })
    ]
  });
}

export function openLivingProfileTile(tileId) {
  syncProfileToBus(state.profile);
  l1Local.mycareSub = 'card';
  setSpace('mypass');
  showToast(`Opened My House & Serve Card (${tileId}).`);
}

export function openCarePageByToken(token) {
  l1Local.gatherSub = 'weekend';
  const pages = loadCarePages();
  const match = pages.find(p => p.shareToken === token || p.id === token);
  if (match) openCarePageDetail(match.id);
  else showToast('Opened Family Care Pages — select any active recovery page below.');
}

function openCarePageDetail(pageId) {
  const pages = loadCarePages();
  const page = pages.find(p => p.id === pageId);
  if (!page) return;
  const tenant = getTenant();
  const shareUrl = `https://www.splicetogether.com/?carepage=${encodeURIComponent(page.shareToken)}`;

  const renderBody = () => {
    const freshPages = loadCarePages();
    const cur = freshPages.find(p => p.id === pageId) || page;

    const slotRows = el('div', { class: 'data-list' }, cur.slots.map(slot =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: `${slot.category}: ${cur.freezerFull && slot.category === 'Meal' && slot.status === 'open' ? 'Local Grocery / Takeout Card (Freezer Full)' : slot.title}` }),
          el('p', { class: 'muted', text: `${slot.windowLabel}${slot.claimedBy ? ` · Covered by ${slot.claimedBy}` : ' · Open spot'}` })
        ]),
        slot.status === 'claimed'
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: slot.claimedBy === 'You' ? 'Release Spot' : 'Covered ✓',
              disabled: slot.claimedBy !== 'You',
              onClick: () => {
                slot.status = 'open';
                slot.claimedBy = null;
                saveCarePages(freshPages);
                showToast('Spot reopened cleanly for another neighbor.');
                openCarePageDetail(pageId);
                notify();
              }
            })
          : el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: cur.freezerFull ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: 'Cover w/ Local Meal Card',
                onClick: () => {
                  slot.status = 'claimed';
                  slot.claimedBy = 'You (Local Meal Card)';
                  saveCarePages(freshPages);
                  showToast(`Covered ${slot.title} with a local meal card.`);
                  openCarePageDetail(pageId);
                  notify();
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: 'Cover This Spot',
                onClick: () => {
                  slot.status = 'claimed';
                  slot.claimedBy = 'You';
                  saveCarePages(freshPages);
                  showToast(`Thank you! Covered: ${slot.title} (${slot.windowLabel}).`);
                  openCarePageDetail(pageId);
                  notify();
                }
              })
            ])
      ])
    ));

    const newSlotIn = el('input', { class: 'input', placeholder: 'Add a spot (e.g., Week 3 Dinner Drop · 5:30 PM)' });

    return [
      el('div', { class: 'notice-bar', text: `Address Shield Active: Shared links show "${cur.neighborhoodLabel}" only—never a street address, minor names, or donation solicitation.` }),
      el('div', { class: 'card block-gap-sm block-gap-end' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: cur.seasonType }),
          el('span', { class: 'badge badge-harbor', text: cur.neighborhoodLabel }),
          cur.allergies ? el('span', { class: 'badge badge-rose', text: `Allergies: ${cur.allergies}` }) : null,
          cur.freezerFull ? el('span', { class: 'badge badge-amber', text: 'Freezer Full → Meal Cards Preferred' }) : null,
          cur.lowEnergyDay ? el('span', { class: 'badge badge-harbor', text: 'Resting Today (Porch Drop Only)' }) : null
        ]),
        el('p', { class: 'muted block-gap-sm', text: `Helper Pinboard: ${cur.porchNotes} · Tip: Add a short handwritten sticky note on top of the dish.` }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: cur.freezerFull ? 'Freezer Full: ON ✓' : 'Freezer Is Full',
            onClick: () => { cur.freezerFull = !cur.freezerFull; saveCarePages(freshPages); openCarePageDetail(pageId); notify(); }
          }),
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: cur.lowEnergyDay ? 'Resting Today: ON ✓' : 'Resting Today',
            onClick: () => { cur.lowEnergyDay = !cur.lowEnergyDay; saveCarePages(freshPages); openCarePageDetail(pageId); notify(); }
          }),
          el('button', {
            type: 'button', class: 'btn btn-harbor btn-sm', text: 'Print Dish Safety Label',
            onClick: () => openDishSafetyLabel(cur.title)
          })
        ])
      ]),
      el('strong', { text: 'Care Calendar Spots (Open Spots Also Sync to Neighborhood Needs)' }),
      slotRows,
      el('div', { class: 'stack-row block-gap-md' }, [
        newSlotIn,
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '+ Add Spot',
          onClick: () => {
            const val = newSlotIn.value.trim();
            if (!val) return;
            cur.slots.push({ id: `s${Date.now()}`, category: 'Care', title: val, windowLabel: 'Flexible Window', status: 'open', claimedBy: null });
            saveCarePages(freshPages);
            showToast('Added to Care Page & synced to neighborhood open needs.');
            openCarePageDetail(pageId);
            notify();
          }
        })
      ])
    ];
  };

  openSheet({
    title: page.title,
    subtitle: `${page.seasonType} · ${tenant.name} Family Care Page`,
    bodyNodes: renderBody(),
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Copy Neighbor Link (No Login Required)',
        onClick: () => {
          navigator.clipboard?.writeText(shareUrl).catch(() => {});
          showToast('Copied privacy-safe Neighbor Link (zero address or donation wall).');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Close Sheet', onClick: () => closeShell(true) })
    ]
  });
}

function openCreateCarePageSheet() {
  const areaLbl = getAreaLabel();
  const p = state.profile || {};
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Davis Household or Northside Senior Care' });
  const seasonSel = el('select', { class: 'select', 'aria-label': 'Care season' }, [
    el('option', { value: 'Medical Recovery', text: 'Medical or Surgery Recovery' }),
    el('option', { value: 'Newborn', text: 'Newborn or Adoption Welcome' }),
    el('option', { value: 'Foster Rapid Porch Drop', text: '2-Hour Emergency Foster Placement Rapid Drop (Sizes Only, Zero Child Names)' }),
    el('option', { value: 'Hospital Waiting-Room Vigil', text: 'Hospital Waiting-Room Vigil & Home-Front Relay' }),
    el('option', { value: 'Bereavement / Second-Wave Kit', text: 'Bereavement & Weeks 2–4 Support' }),
    el('option', { value: '6-Month Wrap-Around Team', text: '6-Month Wrap-Around Team (Foster / Kinship / Single Parent)' }),
    el('option', { value: 'Senior Aging-in-Place Circle', text: 'Senior Aging-in-Place Support Circle' }),
    el('option', { value: 'Deployment / Shift-Work Home Shield', text: 'Deployment / Extended Shift-Work Home Front' })
  ]);
  const hoodIn = el('input', { class: 'input', value: p.workCorridor ? p.workCorridor.split(' (')[0] : '', placeholder: `${areaLbl} label only (never a street address)` });
  const allergyIn = el('input', { class: 'input', value: p.consentHealthSave ? (p.allergiesNotes || '') : '', placeholder: 'Allergies or dietary notes (e.g., Gluten-free, nut-free)' });
  const porchIn = el('textarea', { class: 'textarea', value: p.porchNotes || '', placeholder: 'Cooler spot, quiet hours, or hospital coffee/parking notes…' });

  openSheet({
    title: 'Start a Family Care Page',
    subtitle: 'Coordinates steady meals, hospital vigils, or foster drops—and auto-syncs open spots to Pitch In.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Page Title' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Care Season' }), seasonSel]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} Label (Shown on Shared Link)` }), hoodIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Allergies & Dietary Notes' }), allergyIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Helper Pinboard & Drop-Off Cues' }), porchIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Create Care Page ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          if (!title) { showToast('Please enter a Care Page title.'); return; }
          const pages = loadCarePages();
          const st = seasonSel.value;
          const slots = st === 'Foster Rapid Porch Drop'
            ? [
                { id: `s_${Date.now()}_1`, category: 'Tonight Drop', title: 'Hot Family Dinner & Breakfast Basics (Porch Drop)', windowLabel: 'Tonight · Within 2 Hours', status: 'open', claimedBy: null },
                { id: `s_${Date.now()}_2`, category: 'Essentials', title: 'Age-Sized Pajamas, Diapers & Toothbrushes (Zero Child Names)', windowLabel: 'Tonight / Tomorrow AM', status: 'open', claimedBy: null }
              ]
            : st === 'Hospital Waiting-Room Vigil'
              ? [
                  { id: `s_${Date.now()}_1`, category: 'Vigil Shift', title: '2-Hour Quiet Waiting-Room Presence (So Spouse Can Rest)', windowLabel: 'Today · Afternoon', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_2`, category: 'Coffee & Charger', title: 'Warm Coffee, Snacks & Phone Charger Run to Hospital Lobby', windowLabel: 'Tomorrow Morning', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_3`, category: 'Home Front', title: 'Walk Dog, Grab Mail & Check House Overnight', windowLabel: 'This Evening', status: 'open', claimedBy: null }
                ]
              : st === '6-Month Wrap-Around Team'
                ? [
                    { id: `s_${Date.now()}_1`, category: 'Meal Lead', title: 'Every-Other-Week Freezer Meals & Groceries', windowLabel: 'Every Other Week', status: 'open', claimedBy: null },
                    { id: `s_${Date.now()}_2`, category: 'Home & Yard', title: 'Monthly Yard, Outdoor & Basic Home Check', windowLabel: 'Monthly', status: 'open', claimedBy: null },
                    { id: `s_${Date.now()}_3`, category: 'Caregiver Breather', title: 'Scheduled 2-Hour Parent / Caregiver Respite', windowLabel: 'Twice Monthly', status: 'open', claimedBy: null },
                    { id: `s_${Date.now()}_4`, category: 'Prayer Lead', title: 'Weekly Prayer & Encouragement Check-In', windowLabel: 'Weekly', status: 'open', claimedBy: null }
                  ]
                : st === 'Senior Aging-in-Place Circle'
                  ? [
                      { id: `s_${Date.now()}_1`, category: 'Caller', title: 'Weekly Friendly Phone Check-In', windowLabel: 'Weekly', status: 'open', claimedBy: null },
                      { id: `s_${Date.now()}_2`, category: 'Single-Serve Meals', title: 'Twice-Weekly Single-Serve Dinner Portions', windowLabel: '2x / Week', status: 'open', claimedBy: null },
                      { id: `s_${Date.now()}_3`, category: 'Rides & Pharmacy', title: 'Pharmacy, Groceries & Clinic Rides', windowLabel: 'As Needed', status: 'open', claimedBy: null },
                      { id: `s_${Date.now()}_4`, category: 'Visit & Prayer', title: 'Relaxed Home Visit & Prayer', windowLabel: 'Every Other Week', status: 'open', claimedBy: null }
                    ]
                  : [
                      { id: `s_${Date.now()}_1`, category: 'Week 1', title: 'Warm Dinner or Practical Porch Drop', windowLabel: 'This Week', status: 'open', claimedBy: null },
                      { id: `s_${Date.now()}_2`, category: 'Week 2', title: 'Follow-Up Meal or Outdoor Help Check', windowLabel: 'Next Week', status: 'open', claimedBy: null },
                      { id: `s_${Date.now()}_3`, category: 'Weeks 3–4', title: 'Week-3 Check-In or Local Grocery Card', windowLabel: 'Weeks 3–4', status: 'open', claimedBy: null }
                    ];

          pages.unshift({
            id: `cp_${Date.now()}`,
            shareToken: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32),
            title,
            seasonType: st,
            neighborhoodLabel: hoodIn.value.trim() || areaLbl,
            allergies: allergyIn.value.trim() || 'None noted',
            porchNotes: porchIn.value.trim() || 'Porch drop preferred — resting quietly.',
            freezerFull: false,
            lowEnergyDay: false,
            slots
          });
          saveCarePages(pages);
          closeShell(true);
          showToast(`Care Page ready: ${title} (open spots synced to neighborhood needs).`);
          notify();
        }
      })
    ]
  });
}

function openHostTableSheet() {
  const areaLbl = getAreaLabel();
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Saturday Backyard Soup & Firepit' });
  const vibeSel = el('select', { class: 'select', 'aria-label': 'Table style' }, [
    el('option', { value: 'Order at Counter', text: 'Order-at-the-Counter / Coffee / Food Hall (No minimum spend)' }),
    el('option', { value: 'Host Treat Outing', text: 'Out to Eat — Host\u2019s Treat (Tab is on the host)' }),
    el('option', { value: 'Park or Walk', text: 'Park, Patio or Walk (Free public spot — bring a mug or takeout)' }),
    el('option', { value: 'At Home Table', text: 'At Home — Simple Table (No cooking needed, just come sit)' }),
    el('option', { value: 'Phone-Free Family Night', text: 'Phone-Free / Analog Table (Phones in a basket at the door)' }),
    el('option', { value: 'Sit-Down Own Tab', text: 'Sit-Down Spot (Own Tab · ~$15–20)' })
  ]);
  const whenIn = el('input', { class: 'input', placeholder: 'e.g., Saturday 5:30 PM' });
  const areaIn = el('input', { class: 'input', placeholder: `${areaLbl} label only (street address stays private)` });
  const seatsSel = el('select', { class: 'select', 'aria-label': 'Open seats' }, [
    el('option', { value: '2', text: '2 open chairs' }),
    el('option', { value: '4', text: '4 open chairs' }),
    el('option', { value: '6', text: '6 open chairs' }),
    el('option', { value: '8', text: '8 open chairs' })
  ]);
  const approvalSel = el('select', { class: 'select', 'aria-label': 'RSVP style' }, [
    el('option', { value: 'instant', text: 'Instant RSVP (Verified Church Members)' }),
    el('option', { value: 'confirm', text: 'Host Confirmation First' })
  ]);
  const coPilotCb = el('input', { type: 'checkbox' });
  const angelCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Host a Shared Table',
    subtitle: 'Open 2–8 extra chairs so newcomers, singles, and families build real weekday friendships (address shared only with confirmed guests).',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Address Shield Active' }),
          makeHowLinkBtn('fm_open_table', 'Easy Hosting Tips')
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Table Name' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Gathering Style' }), vibeSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Day & Time' }), whenIn]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} Label` }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Open Chairs' }), seatsSel]),
        el('div', { class: 'field' }, [el('label', { text: 'RSVP Confirmation' }), approvalSel]),
        el('label', { class: 'check-tile' }, [coPilotCb, el('span', { text: 'First-Time Host Co-Pilot: Pair me with an experienced co-host for our first dinner.' })]),
        el('label', { class: 'check-tile' }, [angelCb, el('span', { text: 'Table Grocery Support: Quietly let our Care Team cover groceries so budget never stands in the way of hospitality.' })]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Open Our Table ✓',
        onClick: () => {
          const title = titleIn.value.trim();
          if (!title) { showToast('Please add a short name for your Shared Table.'); return; }
          const tables = loadTables();
          tables.unshift({
            id: `t_${Date.now()}`,
            title,
            vibe: vibeSel.value,
            when: whenIn.value.trim() || 'This Weekend',
            area: areaIn.value.trim() || areaLbl,
            seatsTotal: Number(seatsSel.value) || 4,
            seatsTaken: 0,
            approvalMode: approvalSel.value,
            coPilot: coPilotCb.checked,
            tableAngel: angelCb.checked,
            joined: true
          });
          saveTables(tables);
          if (coPilotCb.checked || angelCb.checked) {
            pushCareQueueItem({
              label: `Shared Table Support (${angelCb.checked ? 'Grocery Support' : 'Co-Host'}): ${title}`,
              tier: 'Hospitality / Care Team',
              category: 'tables'
            });
          }
          closeShell(true);
          showToast(`Shared Table open: ${title}.`);
          notify();
        }
      })
    ]
  });
}

function openSayThanksSheet() {
  const presets = [
    'Thank you for the warm meal — it lifted a real weight off our household this week.',
    'Grateful for your prayers and steady kindness while we walked through this.',
    'Thank you for stepping in on short notice—we felt genuinely cared for by our church family.',
    'Lifting a quiet prayer of gratitude for your kindness today (no reply needed).'
  ];

  const recipientIn = el('input', { class: 'input', placeholder: 'Neighbor or team name (e.g., Sarah M. or Meal Helpers)' });
  const noteIn = el('textarea', { class: 'textarea', placeholder: 'Tap a quick starter above or write a sentence whenever you feel up to it…' });
  const quietPrayerCb = el('input', { type: 'checkbox' });

  const presetBtns = el('div', { class: 'chip-row' }, presets.map((msg, idx) =>
    el('button', { type: 'button', class: 'chip-btn', text: `Starter #${idx + 1}`, onClick: () => { noteIn.value = msg; } })
  ));

  const echoHost = el('div');
  renderOneTapThankYouEchoCard(echoHost);

  openSheet({
    title: t('say_thanks_title', 'Say Thanks (Whenever You’re Ready)'),
    subtitle: 'Strictly on your own timeline — Splice never sends automated thank-you reminders.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Every meal and favor is given freely. Send a thank-you note whenever you feel up to it, or simply tap the quiet prayer option below.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Who Would You Like to Thank?' }), recipientIn]),
        el('div', { class: 'field' }, [el('label', { text: 'One-Tap Starters' }), presetBtns]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Note' }), noteIn]),
        el('label', { class: 'check-tile' }, [quietPrayerCb, el('span', { text: 'Send as a simple "Thanked God for you today" card (no reply thread).' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Send Thank-You ✓',
        onClick: () => {
          const who = recipientIn.value.trim() || 'Our Care Helpers';
          const text = noteIn.value.trim() || presets[3];
          const log = loadThanksLog();
          log.unshift({ id: `thx_${Date.now()}`, to: who, text, quietPrayer: quietPrayerCb.checked, sentAt: new Date().toLocaleDateString() });
          saveThanksLog(log.slice(0, 12));
          closeShell(true);
          showToast(quietPrayerCb.checked ? `Quiet prayer of thanks sent to ${who}.` : `Thank-you note sent to ${who}.`);
          notify();
        }
      })
    ]
  });
}

function openFaithGuideSheet(item) {
  const fullNarration = `${item.title}. ${item.scriptureRef}. ${item.summary}. ${(item.steps || []).join('. ')}`;

  openSheet({
    title: item.title,
    subtitle: `${item.category} · ${item.scriptureRef}`,
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: `🔊 ${t('read_aloud_btn', 'Read Aloud')}`, onClick: () => speakGuideText(fullNarration) }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Stop Audio', onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } }),
          buildReadAloudSpeedPills()
        ]),
        el('p', { text: item.summary }),
        item.uplNote ? el('div', { class: 'notice-bar', text: item.uplNote }) : null,
        el('strong', { text: 'Steady Next Steps' }),
        el('div', { class: 'data-list' }, (item.steps || []).map((st, idx) =>
          el('div', { class: 'data-row' }, [el('span', { text: `${idx + 1}. ${st}` })])
        ))
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); closeShell(true); } }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Ask for Prayer on This', onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); closeShell(true); openCoreDoor('prayer'); } })
    ]
  });
}

export async function openCoreDoor(doorType) {
  const tenant = getTenant();
  const cfg = getConfig();
  const careLeadTerm = getTerm('careLead', 'Care Lead');
  const careTeamTerm = getTerm('careTeam', 'Care Team');
  const groupTerm = getTerm('smallGroup', 'Small Group');
  const crisisSla = getResponseWindow('crisis');
  const pastorSla = getResponseWindow('pastor');
  const helpSla = getResponseWindow('help');

  if (doorType === 'crisis') {
    const checklists = await loadCrisisChecklists();
    const groups = ['All', ...new Set(checklists.map(c => c.group || 'Care'))];
    const stormHopeCopy = cfg.crisisHopeMessage || 'God’s love holds the center when life feels overwhelming — take one calm step at a time.';

    openIntakeWizard({
      title: t('door_crisis_title', 'Urgent Crisis & Care Guides'),
      subtitle: `Private Urgent Care · On-Call ${careTeamTerm} (${crisisSla}) · Prayer begins right away.`,
      calm: true,
      sensitive: true,
      hesitationPhone: tenant.carePhone,
      steps: [
        {
          render: (form, rerender) => {
            form.forWhom = form.forWhom || 'self';
            form.proxyConsent = form.proxyConsent || 'yes';
            form.groupFilter = form.groupFilter || 'All';
            const filtered = form.groupFilter === 'All'
              ? checklists
              : checklists.filter(c => (c.group || 'Care') === form.groupFilter);
            if (!form.crisisId || !filtered.some(c => c.id === form.crisisId)) {
              form.crisisId = filtered[0]?.id || checklists[0]?.id;
            }
            const active = checklists.find(c => c.id === form.crisisId) || checklists[0];

            const CAT_META = {
              'Medical, Hospital & Loss': { icon: '\u{1F3E5}', tone: 'cat-harbor', sub: 'ER, surgery, death, hospice' },
              'Home, Bills, Job & Storm': { icon: '\u26C8\uFE0F', tone: 'cat-amber', sub: 'Utilities, job loss, outage, weather' },
              'Family, Kids & Caregiving': { icon: '\u{1F91D}', tone: 'cat-emerald', sub: 'Caregiver fatigue, kids, family' },
              'Immediate Life & Home Safety': { icon: '\u{1F6A8}', tone: 'cat-rose', sub: `${getChurchDNA().civic.emergency} / ${getChurchDNA().civic.crisisLine.split(' ')[0]}, safety, urgent` }
            };
            const groupChips = el('div', { class: 'crisis-cat-grid' }, groups.filter(g => g !== 'All').map(g => {
              const meta = CAT_META[g] || { icon: '\u{1F6E1}\uFE0F', tone: 'cat-harbor', sub: 'Step-by-step care guides' };
              const count = checklists.filter(c => (c.group || 'Care') === g).length;
              const activeCat = form.groupFilter === g;
              return el('button', {
                type: 'button',
                class: `crisis-cat-card ${meta.tone}${activeCat ? ' is-active' : ''}`,
                'aria-pressed': String(activeCat),
                onClick: () => { form.groupFilter = activeCat ? "All" : g; rerender(); }
              }, [
                el('div', { class: 'crisis-cat-top' }, [
                  el('span', { class: 'crisis-cat-icon', 'aria-hidden': 'true', text: meta.icon }),
                  el('span', { class: 'badge', text: `${count} Guides` })
                ]),
                el('strong', { text: g }),
                el('span', { class: 'muted', text: meta.sub })
              ]);
            }));

            const sel = buildGroupedSelect(filtered, form.crisisId, 'Choose situation', val => {
              form.crisisId = val;
              form.selectedSteps = new Set();
              form.logistics = {};
              rerender();
            });

            const proxyToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Who is this for?' }, [
              el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'self'), text: 'For my household', onClick: () => { form.forWhom = 'self'; rerender(); } }),
              el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'proxy'), text: 'For someone I love', onClick: () => { form.forWhom = 'proxy'; rerender(); } })
            ]);

            const proxyConsentSel = el('select', { class: 'select', 'aria-label': 'Does the person know?' }, [
              el('option', { value: 'yes', text: 'Yes — they asked me to reach out', selected: form.proxyConsent === 'yes' }),
              el('option', { value: 'no', text: 'No — please have a pastor check in quietly', selected: form.proxyConsent === 'no' })
            ]);
            proxyConsentSel.addEventListener('change', () => { form.proxyConsent = proxyConsentSel.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'notice-bar notice-rose', text: 'Immediate danger? Call 911 or 988 (ASL & Spanish "Ayuda" available). Suspect child or vulnerable-adult abuse? Contact 911 or county protection immediately—never wait for church review.' }),
              el('div', { class: 'notice-bar', text: stormHopeCopy }),
              el('div', { class: 'field' }, [el('label', { class: 'v307-key-q', text: '★ Key Question 1 of 3 · Who Needs Support?' }), proxyToggle]),
              form.forWhom === 'proxy' ? el('div', { class: 'field' }, [el('label', { class: 'v307-key-q', text: '★ Key Question · Do They Know You Are Reaching Out?' }), proxyConsentSel]) : null,
              el('div', { class: 'field' }, [el('label', { class: 'v307-key-q', text: '1. Pick a Main Category' }), groupChips]),
              el('div', { class: 'field' }, [el('label', { class: 'v307-key-q', text: '★ Key Question 2 of 3 · Choose Closest Situation' }), sel]),
              active?.youthPin ? el('div', { class: 'notice-bar notice-rose', text: 'Youth Safety Pin: Call or text 988 (or text HOME to 741741) right away and stay physically present.' }) : null,
              active?.dvLock ? el('div', { class: 'notice-bar notice-rose', text: 'Domestic Safety Shield: Zero joint couples counseling. 24/7 DV Hotline: 1-800-799-7233 (Text START to 88788).' }) : null,
              el('div', { class: 'stack-row block-gap-xs' }, [
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: '📖 Just Want to Read Privately? Walking Through Hard Seasons →',
                  onClick: () => {
                    closeShell(true);
                    openMountedComponentSheet({
                      title: 'Walking Through Hard Seasons',
                      wideView: true,
                      skipAutoTabs: true,
                      hideDefaultDone: true,
                      renderFn: b => renderNextStepsGrowthHub(b, {
                        initialView: 'heal',
                        onOpenSayThanks: () => openSayThanksSheet(),
                        onOpenWalkingPartner: () => { l1Local.gatherSub = 'circles'; setSpace('together'); },
                        onOpenPastorTalk: () => openCoreDoor('pastor')
                      })
                    });
                  }
                })
              ])
            ]);
          }
        },
        {
          render: form => {
            const active = checklists.find(c => c.id === form.crisisId) || checklists[0];
            form.selectedSteps = form.selectedSteps || new Set();
            const list = el('div', { class: 'check-grid' }, (active.steps || []).map((st, idx) => {
              const label = typeof st === 'string' ? st : (st.label || st.text || String(st));
              const cb = el('input', { type: 'checkbox', checked: form.selectedSteps.has(idx) });
              cb.addEventListener('change', () => {
                if (cb.checked) form.selectedSteps.add(idx);
                else form.selectedSteps.delete(idx);
              });
              return el('label', { class: 'check-tile' }, [cb, el('span', { text: label })]);
            }));

            const quietNavDrawer = Array.isArray(active.quietNavigator) && active.quietNavigator.length
              ? el('details', { class: 'schematic-collapse block-gap-sm' }, [
                  el('summary', { class: 'schematic-summary', text: 'Quiet Navigator: Paced Checklists for Days 3 to Month 6 ▾' }),
                  el('div', { class: 'data-list block-gap-sm' }, active.quietNavigator.map(qn =>
                    el('div', { class: 'data-row' }, [
                      el('div', {}, [
                        el('strong', { text: qn.window || 'Next Window' }),
                        el('p', { class: 'muted', text: qn.action || '' })
                      ])
                    ])
                  ))
                ])
              : null;

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'stack-row' }, [
                el('strong', { text: `${active.icon ? `${active.icon} ` : ''}${active.label}` }),
                makeHowLinkBtn(active.howGuideId || resolveCrisisHowGuide(active.id), '2-Min Guide')
              ]),
              active.uplGuard ? el('div', { class: 'notice-bar', text: 'Organizational checklist & neighbor care only — verify legal, tax, insurance, or medical questions with a licensed professional.' }) : null,
              renderLogisticsInputs(active.logisticsFields, form),
              el('p', { class: 'muted', text: `Optional — Check any practical steps you want our ${careTeamTerm} to help carry (or tap Continue):` }),
              list,
              quietNavDrawer
            ].filter(Boolean));
          }
        },
        {
          render: form => {
            form.safeContact = form.safeContact || 'do_not_call';
            form.prayerPrivacy = form.prayerPrivacy || 'anonymous';
            const safeSel = el('select', { class: 'select', 'aria-label': 'Safe contact preference' }, [
              el('option', { value: 'do_not_call', text: 'Do NOT Call or Text (Wait for me to reach out)', selected: form.safeContact === 'do_not_call' }),
              el('option', { value: 'text_only', text: 'Safe to Text Only', selected: form.safeContact === 'text_only' }),
              el('option', { value: 'call_ok', text: 'Safe to Call Right Now', selected: form.safeContact === 'call_ok' })
            ]);
            safeSel.addEventListener('change', () => { form.safeContact = safeSel.value; });

            const prayPrivSel = el('select', { class: 'select', 'aria-label': 'Prayer privacy' }, [
              el('option', { value: 'anonymous', text: 'Anonymous Prayer Watch (Zero Name or Area)', selected: form.prayerPrivacy === 'anonymous' }),
              el('option', { value: 'first_name', text: 'First Name Only to Vetted Prayer Team', selected: form.prayerPrivacy === 'first_name' }),
              el('option', { value: 'pastors_only', text: 'Ordained Pastors & On-Call Lead Only', selected: form.prayerPrivacy === 'pastors_only' })
            ]);
            prayPrivSel.addEventListener('change', () => { form.prayerPrivacy = prayPrivSel.value; });

            const note = el('textarea', {
              class: 'textarea',
              maxlength: '160',
              placeholder: 'Brief practical note only (max 160 chars — omit IDs or clinical diagnoses)…'
            });
            note.value = form.note || '';
            note.addEventListener('input', () => { form.note = note.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'field' }, [el('label', { text: '★ Key Question 3 of 3 · Safe Contact Rule (Defaults to Do NOT Call/Text)' }), safeSel]),
              el('div', { class: 'field' }, [el('label', { text: '★ Key Question · Immediate Prayer Coverage' }), prayPrivSel]),
              el('div', { class: 'field' }, [el('label', { text: 'Optional — Short Practical Note (Skip Anytime)' }), note]),
              createPredictabilityReceipt({
                seenBy: `On-Call Pastor & ${careLeadTerm} only`,
                replyChannel: form.safeContact === 'do_not_call' ? 'Held quietly until you contact us' : 'Direct personal outreach following your safe-contact rule',
                replyWindow: crisisSla,
                cancelNote: 'Zero drafts saved on device; Quick Exit clears screen instantly.'
              })
            ]);
          },
          submitLabel: 'Start Prayer & Alert On-Call Care →'
        }
      ],
      onComplete: form => {
        if (!navigator.onLine) {
          closeShell(true);
          showOfflineCrisisFallback(tenant);
          return true;
        }
        const active = checklists.find(c => c.id === form.crisisId) || checklists[0];
        const unconsentedProxy = form.forWhom === 'proxy' && form.proxyConsent === 'no';
        const isSafeHarborLike = Boolean(active?.dvLock || unconsentedProxy);

        const { prayerCount } = triggerIntercessoryPrayerFirst({
          mode: 'crisis',
          isSafeHarbor: isSafeHarborLike,
          allowFirstName: form.prayerPrivacy === 'first_name' && !isSafeHarborLike
        });

        const qId = pushCareQueueItem({
          label: unconsentedProxy ? `Quiet Check-In: ${active.label}` : `Crisis Care: ${active.label}`,
          tier: unconsentedProxy ? 'Private Pastor / Care Lead Only' : 'On-Call Care Team',
          category: 'crisis',
          isProxy: form.forWhom === 'proxy',
          proxyConsented: !unconsentedProxy
        });
        showToast(
          unconsentedProxy
            ? 'Received quietly for private pastoral check-in & anonymous prayer.'
            : (cfg.practiceMode ? '[Practice Mode] On-call alert & prayer simulated.' : 'Prayer started & on-call care team notified.'),
          {
            undoLabel: 'Undo — Accidental Tap',
            onUndo: () => { cancelCareQueueItem(qId); showToast('Alert cancelled cleanly.'); }
          }
        );

        closeShell(true);
        openPostCrisisHoldOntoHopeSheet({
          isSafeHarbor: isSafeHarborLike,
          prayerCount
        });
        return true;
      }
    });
    return;
  }

  if (doorType === 'pastor_classic') {
    doorType = "pastor_wizard";
  }
  if (doorType === 'pastor') {
    await openPrivatePastorSanctuarySheet({ onOpenClassicWizard: () => openCoreDoor('pastor_classic') });
    mountPastorTalkTriageBar();
    return;
  }
  if (doorType === 'pastor_wizard') {
    const [playbooks] = await Promise.all([loadSafeHarbor(), loadStateComplianceData()]);
    const redemptionCopy = cfg.redemptionMessage || 'God is our Refuge, Defender, and Redeemer (Psalm 46:1) — you are welcome to speak honestly in confidence and grace.';
    const clergyLaw = getActiveClergyDisclosure();

    openIntakeWizard({
      title: t('door_pastor_title', 'Private Pastor Talk'),
      subtitle: `Private Message for a Pastor Only · ${pastorSla} · Never Shared With Volunteers`,
      calm: true,
      sensitive: true,
      hesitationPhone: tenant.carePhone,
      steps: [
        {
          render: (form, rerender) => {
            form.topicId = form.topicId || playbooks[0]?.id;
            const active = playbooks.find(p => p.id === (playbooks.some(x => x.id === form.topicId) ? form.topicId : playbooks[0]?.id)) || playbooks[0];
            const sel = buildGroupedSelect(playbooks, form.topicId, 'Private Pastor Care topic', val => {
              form.topicId = val;
              rerender();
            });

            const preview = el('div', { class: 'data-list' }, (active.steps || []).slice(0, 5).map(st =>
              el('div', { class: 'data-row' }, [el('span', { text: typeof st === 'string' ? st : (st.label || st.text || '') })])
            ));

            return el('div', { class: 'data-list' }, [
              el('div', {
                class: 'notice-bar',
                text: `Clergy-Privilege Shield: This schedules a private conversation solely with an ordained minister acting in their official capacity as a spiritual advisor—zero deacons, admins, or third parties are copied. ${redemptionCopy}`
              }),
              el('div', { class: 'notice-bar notice-amber' }, [
                el('strong', { text: `${clergyLaw.stateName} Confidentiality & Mandatory Reporting Notice: ` }),
                el('span', { text: `${clergyLaw.summary} Child Protection: ${clergyLaw.childHotline} · Adult Protection: ${clergyLaw.adultHotline}.` })
              ]),
              el('div', { class: 'field' }, [el('label', { text: `Choose General Area for Conversation (${playbooks.length} Guides)` }), sel]),
              active?.dvLock ? el('div', { class: 'notice-bar notice-rose', text: 'Domestic Safety Protection: Zero joint couples counseling. Routes strictly to an Ordained Pastor plus 24/7 DV Hotline (1-800-799-7233).' }) : null,
              el('strong', { text: 'What your conversation can cover:' }),
              preview,
              active.resource ? el('div', { class: 'notice-bar block-gap-sm', text: active.resource }) : null
            ].filter(Boolean));
          }
        },
        {
          render: form => {
            form.safeRule = form.safeRule || 'do_not_call';
            const safeSel = el('select', { class: 'select', 'aria-label': 'Safe callback rule' }, [
              el('option', { value: 'do_not_call', text: 'Do NOT Call or Text (I will call or meet at church)', selected: form.safeRule === 'do_not_call' }),
              el('option', { value: 'daytime_call', text: 'Safe to Call During Daytime', selected: form.safeRule === 'daytime_call' }),
              el('option', { value: 'work_window', text: 'Safe During Work Hours Only', selected: form.safeRule === 'work_window' })
            ]);
            safeSel.addEventListener('change', () => { form.safeRule = safeSel.value; });

            const winIn = el('input', {
              class: 'input',
              maxlength: '120',
              placeholder: 'Time window & phone/in-person preference only (save personal details for your live talk)'
            });
            winIn.value = form.window || '';
            winIn.addEventListener('input', () => { form.window = winIn.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'field' }, [el('label', { text: 'Safe Contact Rule' }), safeSel]),
              el('div', { class: 'field' }, [el('label', { text: `Preferred Meeting or Call Window (${pastorSla})` }), winIn]),
              createPredictabilityReceipt({
                seenBy: 'Ordained Pastor only (excluded from lay leaders, staff admins & Break-Glass overrides)',
                replyChannel: form.safeRule === 'do_not_call' ? 'Held privately until you speak with your pastor' : 'Direct call from an ordained pastor',
                replyWindow: pastorSla,
                cancelNote: 'Keep written notes to scheduling only so your conversation happens voice-to-voice.'
              })
            ]);
          },
          submitLabel: 'Request Private Pastor Conversation ✓'
        }
      ],
      onComplete: () => {
        if (!navigator.onLine) {
          closeShell(true);
          showOfflineCrisisFallback(tenant);
          return true;
        }
        const { prayerCount } = triggerIntercessoryPrayerFirst({
          mode: 'safe_harbor',
          isSafeHarbor: true,
          allowFirstName: false
        });
        showToast(cfg.practiceMode
          ? `[Practice Mode] Private Pastor conversation simulated (${pastorSla}).`
          : `Private Pastor request received (${pastorSla}) — anonymous prayer started.`);
        closeShell(true);
        openPostCrisisHoldOntoHopeSheet({
          isSafeHarbor: true,
          prayerCount
        });
        return true;
      }
    });
    return;
  }

  if (doorType === 'prayer') {
    openIntakeWizard({
      title: t('door_prayer_title', 'Prayer & Good News'),
      subtitle: 'Lift up a prayer need—or share an answered prayer with your church family.',
      steps: [
        {
          render: form => {
            form.scope = form.scope || 'Pastoral Team Only';
            const scopeSel = el('select', { class: 'select', 'aria-label': 'Who can see this prayer?' }, [
              el('option', { value: 'Pastoral Team Only', text: 'Pastors Only (Private)', selected: form.scope === 'Pastoral Team Only' }),
              el('option', { value: '24-Hr Urgent Watch', text: '24-Hour Urgent Prayer Watch (Screened Prayer Team)', selected: form.scope === '24-Hr Urgent Watch' }),
              el('option', { value: 'Church Family', text: 'Church Family Prayer Wall', selected: form.scope === 'Church Family' }),
              el('option', { value: 'Anonymous Church Wall', text: 'Church Wall (Post Anonymously)', selected: form.scope === 'Anonymous Church Wall' })
            ]);
            const txt = el('textarea', { class: 'textarea', maxlength: '240', placeholder: 'How can we pray with your household this week?' });
            const actionBridgeCb = el('input', { type: 'checkbox' });
            scopeSel.addEventListener('change', () => { form.scope = scopeSel.value; });
            txt.addEventListener('input', () => { form.text = txt.value; });
            actionBridgeCb.addEventListener('change', () => { form.needsPracticalHand = actionBridgeCb.checked; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'data-row' }, [
                el('span', { text: 'Celebrating an answered prayer or milestone instead?' }),
                el('button', {
                  type: 'button',
                  class: 'btn btn-emerald btn-sm',
                  text: 'Share Good News →',
                  onClick: () => {
                    closeShell(true);
                    openShareGoodNewsSheet();
                  }
                })
              ]),
              el('div', { class: 'notice-bar', text: 'Share your own household’s request (or confirm you have direct permission before naming someone else).' }),
              el('div', { class: 'field' }, [el('label', { text: 'Who Can See This Prayer?' }), scopeSel]),
              el('div', { class: 'field' }, [el('label', { text: 'Prayer Request' }), txt]),
              el('label', { class: 'check-tile' }, [
                actionBridgeCb,
                el('span', { text: `Include a Quiet ${careTeamTerm} Check-In: Let a ${careLeadTerm} reach out privately if practical help or a listening ear would also lighten the load.` })
              ]),
              createPredictabilityReceipt({
                seenBy: form.scope,
                replyChannel: 'Your chosen prayer circle + 1-tap "Prayer Answered" follow-up whenever ready',
                replyWindow: 'Shared immediately with your chosen circle',
                cancelNote: 'Mark answered or remove anytime.'
              })
            ]);
          },
          submitLabel: 'Share Prayer ✓'
        }
      ],
      onComplete: form => {
        const isWall = form.scope === 'Church Family' || form.scope === 'Anonymous Church Wall';
        if (form.text && form.text.trim() && isWall && cfg.prayerModerationMode === 'instant') {
          l1Local.prayers.unshift({ id: `p${Date.now()}`, text: form.text.trim(), scope: form.scope, count: 1, prayed: true, flagged: false, answered: false });
          notify();
        }
        if (form.needsPracticalHand) {
          pushCareQueueItem({
            label: `Prayer + Practical Check-In (${form.scope})`,
            tier: `${careTeamTerm} Quiet Follow-Up`,
            category: 'care'
          });
        }
        showToast(form.needsPracticalHand
          ? `Prayer shared & ${careLeadTerm} notified quietly to offer practical support.`
          : (isWall && cfg.prayerModerationMode === 'queue' ? `Prayer received — queued for quick ${careLeadTerm} review.` : `Prayer shared (${form.scope}).`));
      }
    });
    return;
  }

  // Door 1: Ask for Practical Help (Prefilled from My Care Card + Structured 120-char Guard + Anonymous-Until-Claimed + >2/30d Cooldown)
  const ladders = await loadNeedLadders();
  const disabledSet = new Set(cfg.playbookCapabilities?.disabledLadders || []);
  const disabledOptsMap = cfg.playbookCapabilities?.disabledOptionsByLadder || {};
  const visibleLadders = ladders.filter(l => {
    if (disabledSet.has(l.id)) return false;
    if (l.id === 'meals' && !cfg.modules.meals) return false;
    if (l.id === 'yard' && !cfg.modules.yard) return false;
    return true;
  });
  const disabledLadders = ladders.filter(l => !visibleLadders.some(v => v.id === l.id));

  if (!visibleLadders.length) {
    openSheet({
      title: 'Local Community Care Partners (211)',
      subtitle: `${tenant.name} currently routes practical requests through local partners.`,
      bodyNodes: [el('div', { class: 'notice-bar', text: 'Dial 211 anytime for free local food, utility, transit, and housing support, or reach out via Private Pastor Talk.' })]
    });
    return;
  }

  openIntakeWizard({
    title: t('door_help_title', 'Ask for Practical Help'),
    subtitle: `Our church family is glad to step in (${careTeamTerm} check-in: ${helpSla} · address shared only with your matched helper).`,
    draftKey: 'practical_help',
    hesitationPhone: tenant.carePhone,
    steps: [
      {
        render: (form, rerender) => {
          form.forWhom = form.forWhom || 'self';
          form.proxyConsent = form.proxyConsent || 'yes';
          form.ladderId = form.ladderId || visibleLadders[0]?.id;
          if (!visibleLadders.some(l => l.id === form.ladderId)) form.ladderId = visibleLadders[0].id;
          const active = visibleLadders.find(l => l.id === form.ladderId) || visibleLadders[0];

          const proxyToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Who is this request for?' }, [
            el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'self'), text: 'For my household', onClick: () => { form.forWhom = 'self'; rerender(); } }),
            el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'proxy'), text: 'For someone I love', onClick: () => { form.forWhom = 'proxy'; rerender(); } })
          ]);

          const consentSel = el('select', { class: 'select', 'aria-label': 'Do they know?' }, [
            el('option', { value: 'yes', text: 'Yes — they asked me to reach out', selected: form.proxyConsent === 'yes' }),
            el('option', { value: 'no', text: `No — have a ${careLeadTerm} check in privately first`, selected: form.proxyConsent === 'no' })
          ]);
          consentSel.addEventListener('change', () => { form.proxyConsent = consentSel.value; });

          const sel = buildGroupedSelect(visibleLadders, form.ladderId, 'Need category', val => {
            form.ladderId = val;
            form.picked = new Set();
            form.logistics = {};
            rerender();
          });

          const ridesBlocked = active?.requiresHnoa && !cfg.hnoaVerified;
          const partnerRedirects = cfg.playbookCapabilities?.partnerRedirects || {};

          return el('div', { class: 'data-list' }, [
            el('div', { class: 'field' }, [el('label', { text: 'Who could use a hand?' }), proxyToggle]),
            form.forWhom === 'proxy' ? el('div', { class: 'field' }, [el('label', { text: 'Do they know you are reaching out?' }), consentSel]) : null,
            el('div', { class: 'field' }, [el('label', { text: 'What kind of practical hand would help?' }), sel]),
            ridesBlocked ? el('div', { class: 'notice-bar notice-amber', text: `Church-coordinated rides are paused until Non-Owned Auto coverage is checked in Setup. ${partnerRedirects.rides || active.partnerFallback || 'Dial 211 for local transit options.'}` }) : null,
            active?.tradeGuard ? el('div', { class: 'notice-bar', text: 'Everyday non-licensed help & 20-minute second opinions only. Any licensed trade work arranged privately is strictly between you and the contractor.' }) : null,
            active?.childcareGuard ? el('div', { class: 'notice-bar', text: 'Church screening applies only to supervised church programs. Private babysitting is strictly a parent-to-parent arrangement.' }) : null,
            disabledLadders.length
              ? el('div', { class: 'card block-gap-sm' }, [
                  el('strong', { text: 'Local Community Partners (211)' }),
                  el('div', { class: 'data-list block-gap-sm' }, disabledLadders.map(dl =>
                    el('div', { class: 'data-row' }, [
                      el('div', {}, [
                        el('strong', { text: `${dl.icon ? `${dl.icon} ` : ''}${dl.label}` }),
                        el('p', { class: 'muted', text: partnerRedirects[dl.id] || dl.partnerFallback || 'Dial 211 for vetted local assistance.' })
                      ])
                    ])
                  ))
                ])
              : null
          ]);
        }
      },
      {
        render: form => {
          const active = visibleLadders.find(l => l.id === form.ladderId) || visibleLadders[0];
          const p = state.profile || {};
          const offOptSet = new Set(disabledOptsMap[active.id] || []);
          const availableOptions = (active.options || []).filter((opt, idx) => {
            const optKey = typeof opt === 'string' ? opt : (opt.id || opt.label || `opt_${idx}`);
            return !offOptSet.has(optKey);
          });

          // Auto-prefill private porch & allergy notes from My Care Card so exhausted households never re-type
          if (form.privatePorchDetails === undefined) {
            const prefilledParts = [
              p.porchNotes ? `Porch: ${p.porchNotes}` : '',
              (p.consentHealthSave && p.allergiesNotes) ? `Allergies: ${p.allergiesNotes}` : ''
            ].filter(Boolean);
            form.privatePorchDetails = prefilledParts.join(' · ');
          }

          form.picked = form.picked || new Set();
          const tiles = el('div', { class: 'check-grid' }, availableOptions.map((opt, idx) => {
            const label = typeof opt === 'string' ? opt : (opt.label || opt.text || String(opt));
            const cb = el('input', { type: 'checkbox', checked: form.picked.has(idx) });
            cb.addEventListener('change', () => {
              if (cb.checked) form.picked.add(idx);
              else form.picked.delete(idx);
            });
            return el('label', { class: 'check-tile' }, [cb, el('span', { text: label })]);
          }));

          const overshareWarn = el('div', { class: 'notice-bar notice-amber', hidden: true });
          const peerSummaryIn = el('input', {
            class: 'input',
            maxlength: '120',
            value: form.peerSummary || '',
            placeholder: 'Short 1-line summary (120 chars max — e.g., "Thu evening porch dinner for 4")'
          });
          peerSummaryIn.addEventListener('input', () => {
            form.peerSummary = peerSummaryIn.value;
            const check = evaluateStructuredHelpInput(peerSummaryIn.value);
            if (check.flagged) {
              overshareWarn.textContent = check.nudge;
              overshareWarn.hidden = false;
            } else {
              overshareWarn.hidden = true;
            }
          });

          const privateNotesIn = el('textarea', {
            class: 'textarea',
            maxlength: '240',
            value: form.privatePorchDetails || '',
            placeholder: `Private for ${careLeadTerm} & confirmed helper only: cooler spot, allergies, or context…`
          });
          privateNotesIn.addEventListener('input', () => { form.privatePorchDetails = privateNotesIn.value; });

          const syncBackCb = el('input', { type: 'checkbox', checked: Boolean(form.saveBackToCard) });
          syncBackCb.addEventListener('change', () => { form.saveBackToCard = syncBackCb.checked; });

          return el('div', { class: 'data-list' }, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: `${active.icon ? `${active.icon} ` : ''}${active.label} — Practical Details` }),
              makeHowLinkBtn(active.howGuideId || resolveHelpHowGuide(active.id), '2-Min Guide')
            ]),
            renderLogisticsInputs(active.logisticsFields, form),
            el('p', { class: 'muted', text: 'Tap any specifics that fit:' }),
            tiles,
            el('div', { class: 'field' }, [
              el('label', { text: 'Short Summary for Helpers (Optional — Share Only What a Helper Needs to Say Yes)' }),
              peerSummaryIn,
              overshareWarn
            ]),
            el('div', { class: 'field' }, [
              el('label', { text: `Private Drop-Off & ${careLeadTerm} Notes (Never Shown on Open Board)` }),
              privateNotesIn
            ]),
            el('label', { class: 'check-tile' }, [
              syncBackCb,
              el('span', { text: 'Save these drop-off notes to My House so they pre-fill automatically next time.' })
            ])
          ]);
        }
      },
      {
        render: form => {
          form.valve = form.valve || 'squad_first';
          if (form.anonymousUntilClaimed === undefined) {
            form.anonymousUntilClaimed = state.profile?.anonymousByDefault !== false;
          }
          const squadHours = cfg.routeSquadFirstHours || 4;
          const escHours = cfg.unclaimedEscalationHours || 8;

          const valveSel = el('select', { class: 'select', 'aria-label': 'How should we route this?' }, [
            el('option', {
              value: 'squad_first',
              text: `My ${groupTerm} & 12-Home Care Squad First (${squadHours}h), Then Widen (Recommended)`,
              selected: form.valve === 'squad_first'
            }),
            el('option', {
              value: 'deacon_first',
              text: `${careTeamTerm} Private Match Only (Never Posted on Board)`,
              selected: form.valve === 'deacon_first'
            }),
            el('option', {
              value: 'church_board',
              text: 'Church Serve Board Right Away',
              selected: form.valve === 'church_board'
            })
          ]);
          valveSel.addEventListener('change', () => { form.valve = valveSel.value; });

          const anonCb = el('input', { type: 'checkbox', checked: Boolean(form.anonymousUntilClaimed) });
          anonCb.addEventListener('change', () => { form.anonymousUntilClaimed = anonCb.checked; });

          return el('div', { class: 'data-list' }, [
            el('div', { class: 'field' }, [el('label', { text: 'How Should We Match Helpers?' }), valveSel]),
            el('label', { class: 'check-tile' }, [
              anonCb,
              el('span', {
                text: `Anonymous Until Claimed: Show general area & time window only ("A household in ${getAreaLabel()} needs a hand") until a neighbor commits.`
              })
            ]),
            createPredictabilityReceipt({
              seenBy: form.valve === 'deacon_first'
                ? `${careTeamTerm} Leads only`
                : (form.anonymousUntilClaimed ? `Anonymous area summary to helpers; ${careLeadTerm} backup watches at ${escHours}h` : `Verified ${tenant.name} members`),
              replyChannel: '3-Step Progress Tracker on your Porch + personal follow-up',
              replyWindow: helpSla,
              cancelNote: 'Street address unlocks only for your matched helper and erases 7 days after completion.'
            })
          ]);
        },
        submitLabel: 'Send Help Request ✓'
      }
    ],
    onComplete: form => {
      const active = visibleLadders.find(l => l.id === form.ladderId) || visibleLadders[0];
      const unconsentedProxy = form.forWhom === 'proxy' && form.proxyConsent === 'no';
      const areaName = (state.profile?.workCorridor || '').split(' (')[0] || getAreaLabel();
      const windowSummary = Object.values(form.logistics || {}).filter(Boolean).slice(0, 2).join(' · ') || 'This Week';

      if (form.privatePorchDetails?.trim()) rememberSessionEntry('porchNotes', form.privatePorchDetails);
      if (windowSummary) rememberSessionEntry('preferredWindow', windowSummary);
      if (form.saveBackToCard && form.privatePorchDetails?.trim()) {
        state.profile.porchNotes = form.privatePorchDetails.trim().slice(0, 200);
        saveProfileSilent();
      }

      const structured = evaluateStructuredHelpInput(form.peerSummary || '', {
        isAnonymous: Boolean(form.anonymousUntilClaimed),
        category: active.label,
        windowLabel: windowSummary,
        areaLabel: areaName
      });

      // Safeguard #3: Soft Care-Lead Cooldown (>2 non-crisis peer asks in 30 days routes quietly to L2 triage)
      const cooldown = unconsentedProxy
        ? { routeToTriageHold: true, countIn30d: 1 }
        : recordAndEvaluatePeerHelpAsk();

      const shouldHoldForLeader = unconsentedProxy || form.valve === 'deacon_first' || cooldown.routeToTriageHold || structured.flagged;

      const qId = pushCareQueueItem({
        label: unconsentedProxy
          ? `Quiet Check-In: ${active.label}`
          : `${active.label} (${windowSummary})`,
        tier: shouldHoldForLeader ? `${careLeadTerm} Personal Review` : active.tier,
        category: active.id,
        status: cooldown.routeToTriageHold ? 'triage_hold' : 'open',
        triageReason: cooldown.routeToTriageHold ? 'repeat_30d_checkin' : (structured.flagged ? 'overshare_protected' : ''),
        dignityMode: structured.dignityMode,
        routingMode: form.valve || 'squad_first',
        isProxy: form.forWhom === 'proxy',
        proxyConsented: !unconsentedProxy
      });

      if (!unconsentedProxy) {
        pushMyCareTracker({
          id: qId,
          title: `${active.label}`,
          windowLabel: windowSummary,
          stage: 1
        });
      }

      if (!shouldHoldForLeader) {
        l1Local.openNeeds.unshift({
          id: qId,
          title: structured.peerTitle,
          revealTitle: `${active.label} — ${structured.cleanText || windowSummary}`,
          anonymousUntilClaimed: Boolean(form.anonymousUntilClaimed),
          squadPriority: form.valve === 'squad_first',
          requiresDriving: Boolean(active.requiresHnoa || active.id === 'rides'),
          window_label: windowSummary,
          dayTag: 'flexible',
          quick15: false,
          fromHome: false,
          kidFriendly: false,
          sandwichGen: false,
          tier: active.tier || 'Neighbor Porch',
          category: active.id,
          outdoor: active.id === 'yard',
          hazardous: Boolean(active.requiresHnoa),
          shadowSpot: false,
          shadowTaken: false,
          status: 'open',
          simulateConflict: false
        });
      }

      showToast(
        unconsentedProxy
          ? `Routed privately to a ${careLeadTerm} for a gentle check-in.`
          : `Request received (${active.label}) — track live status right on your Porch.`
      );
      notify();
    }
  });
}
// ===== HOME PORCH: SCRIPTURE + LIVING PULSE + CARE PROGRESS + 4 DOORS + THIS WEEK =====
function openHeavyWeekMealSheet() {
  const form = {
    audience: 'Small Group or Nearby Neighbors',
    allergies: state.profile?.allergies || '',
    porchNote: state.profile?.porchNote || '',
    healthShareConsent: false
  };

  const audienceSel = el('select', { class: 'select', 'aria-label': 'Who should see this meal request?' }, [
    el('option', { value: 'Small Group or Nearby Neighbors', text: 'My Circle or Nearby Neighbors (Recommended)' }),
    el('option', { value: 'Care Team Only', text: 'Care Team Only (Private)' }),
    el('option', { value: 'Church Family Meal Helpers', text: 'Church Family Meal Helpers' })
  ]);
  audienceSel.addEventListener('change', () => { form.audience = audienceSel.value; });

  const allergyIn = el('input', {
    class: 'input',
    maxlength: '120',
    value: form.allergies,
    placeholder: 'Allergies or dietary notes (e.g., nut-free, gluten-free, 2 adults + 2 kids)'
  });
  allergyIn.addEventListener('input', () => { form.allergies = allergyIn.value.trim(); });

  const porchIn = el('input', {
    class: 'input',
    maxlength: '120',
    value: form.porchNote,
    placeholder: 'Drop-off cue (e.g., leave in cooler by side door, no need to knock)'
  });
  porchIn.addEventListener('input', () => { form.porchNote = porchIn.value.trim(); });

  const healthConsentCb = el('input', {
    type: 'checkbox',
    role: 'switch',
    class: 'splice-switch',
    'aria-label': 'Share optional health context beyond pastors'
  });
  healthConsentCb.checked = false;
  healthConsentCb.addEventListener('change', () => { form.healthShareConsent = healthConsentCb.checked; });

  openSheet({
    title: 'Just a Heavy Week — Dinner Would Help',
    subtitle: 'No hospital wristband needed — let your church family drop off a warm supper.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: '1. Choose Who Sees This' }), audienceSel]),
        el('div', { class: 'field' }, [el('label', { text: '2. Allergies & Household Size' }), allergyIn]),
        el('div', { class: 'field' }, [el('label', { text: '3. Porch Drop-Off Preference' }), porchIn]),
        el('label', { class: 'check-tile' }, [
          healthConsentCb,
          el('span', { text: 'Optional: share health context if a meal helper asks (off by default — health details stay private unless you turn this on).' })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Cancel Request', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald btn-sm',
        text: 'Ask for a Dinner Drop-Off',
        onClick: () => {
          pushCareQueueItem({
            label: `Heavy Week Dinner Drop-Off (${form.audience})${form.allergies ? ` · ${form.allergies}` : ''}`,
            tier: 'Meal Care (Peer Hospitality)',
            category: 'meals',
            healthShareConsent: Boolean(form.healthShareConsent),
            porchNote: form.porchNote
          });
          closeShell(true);
          showToast('Meal request shared quietly — helpers follow your porch drop-off preference.');
        }
      })
    ]
  });
}


function syncBespokeOpenNeeds() {
  const dna = getChurchDNA();
  const tenant = getTenant();
  const seeds = getBespokeDemoSeeds(dna) || {};
  const patches = seeds.openNeedPatches || {};
  const rawCity = String(tenant?.city || dna.city || '').split(',')[0].trim();
  const localArea = rawCity && !/st\.?\s*michael/i.test(rawCity) ? (rawCity + ' Area') : (getAreaLabel() || 'Local Area');
  const warmClimate = /sun|warm|coastal|desert|humid|tropical|mild/i.test(String(dna.climate?.zone || dna.climate?.label || seeds.climateBand || ''));

  for (const nd of l1Local.openNeeds) {
    const p = patches[nd.id];
    if (p) { nd.title = p.title; nd.revealTitle = p.revealTitle; }
    if (nd.id === 'n1' && rawCity && /Northside/i.test(nd.title)) {
      nd.title = 'A household in ' + localArea + ' needs a warm dinner drop';
    }
    if (nd.id === 'n2' && warmClimate && /walkway clearing|snow/i.test(nd.title)) {
      nd.title = 'A senior household in ' + localArea + ' needs quick yard & porch help';
      nd.revealTitle = 'Quick Yard & Porch Help — Mrs. Lindqvist';
    } else if (nd.id === 'n2' && rawCity && /West Area/i.test(nd.title)) {
      nd.title = nd.title.replace(/West Area/i, localArea);
    }
    if (nd.id === 'n3' && rawCity && /Central Area/i.test(nd.title)) {
      nd.title = nd.title.replace(/Central Area/i, localArea);
    }
    if (nd.id === 'n4' && /Rogers/i.test(nd.title)) {
      nd.title = 'A neighbor in ' + localArea + ' needs a clinic ride';
    }
    if (rawCity && (!nd.area || /^(Northside|West Area|Central Area)$/i.test(nd.area))) {
      nd.area = localArea;
      nd.corridor = localArea;
    }
  }
  for (const tb of DEFAULT_TABLES) {
    if (rawCity) tb.area = localArea;
    if (tb.id === 't2' && tenant?.name && !tb.title.includes(tenant.name)) {
      tb.title = 'Post-Service Table · ' + tenant.name;
    }
  }
}

function renderHome(container, tenant) {
  syncBespokeOpenNeeds();
  const cfg = getConfig();
  const pastorSla = getResponseWindow('pastor');
  const crisisSla = getResponseWindow('crisis');
  const porchNeighbors = loadPorchCircle();

  if (state.bedsideMode) {
    renderHospitalBedsideView(container, { onOpenPastorSanctuary: () => openPrivatePastorSanctuarySheet() });
    return;
  }
  renderActiveTempoBannerIfNeeded(container);
  renderTodayPillIfNeeded(container, { spaceLabel: 'Porch' });
  syncActiveStopBar();
  renderPorchSlotA(container, {
    onOpenCommitment: (item) => {
      const titleText = item?.title || item?.label || 'Scheduled Care Stop';
      const isPeterson = /peterson/i.test(titleText);
      const isTable = item?.type === 'table';
      const areaLine = item?.area || (isPeterson ? 'Northside Area' : getAreaLabel());
      const allergyLine = item?.allergies || (isPeterson ? 'Nut-free · Mild spice' : '');
      const porchLine = item?.porchNotes || item?.notes || (
        isPeterson
          ? 'Leave in blue cooler by side garage door. Resting 2–4 PM — no need to knock.'
          : isTable
            ? 'Phone-free shared table. Bring yourself — no fancy prep needed.'
            : 'Check allergies & quiet hours before knocking. Need backup? Let your Care Team know anytime.'
      );

      const detailsCard = el('div', { class: 'card card-emerald' }, [
        el('p', { class: 'eyebrow', text: isTable ? 'SHARED TABLE COMMITMENT' : 'UPCOMING CARE STOP' }),
        el('h3', { text: titleText }),
        el('p', { class: 'muted', text: (item?.when || 'Scheduled this week') + ' · ' + areaLine }),
        allergyLine ? el('p', { class: 'block-gap-sm', text: 'Dietary / Allergies: ' + allergyLine }) : null,
        el('p', { class: 'block-gap-sm', text: 'Porch & Arrival Note: ' + porchLine })
      ].filter(Boolean));

      openSheet({
        title: titleText,
        subtitle: item?.when || 'Upcoming Commitment',
        bodyNodes: [detailsCard],
        footerNodes: [
          el('button', {
            type: 'button',
            class: 'btn btn-emerald',
            text: 'Mark Done ✓',
            onClick: () => {
              if (item) item.status = 'done';
              closeShell();
              showToast('Marked complete — thank you for showing up! ✓');
              notify();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral',
            text: 'Open My House →',
            onClick: () => {
              closeShell();
              setSpace('mypass');
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral',
            text: 'Close',
            onClick: () => closeShell()
          })
        ]
      });
    },
    onOpenMyHouse: () => { setSpace('mypass'); }
  });

  const quoteText = el('p', {
    text: cfg.welcomeLine || 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.'
  });
  const quoteRef = el('span', { class: 'welcome-ref', text: tenant.name });
  const largeSimpleOn = isLargeSimpleViewActive();
  const comfortPill = el('div', { class: 'porch-quick-controls' }, [
    el('button', {
      type: 'button',
      class: 'chip-btn chip-compact porch-comfort-pill' + (largeSimpleOn ? ' is-active' : ''),
      'aria-pressed': String(largeSimpleOn),
      'aria-label': 'Large & Simple View',
      title: 'Large & Simple View (bigger text & wider buttons)',
      onClick: () => {
        const next = toggleLargeSimpleView();
        showToast(next ? 'Simple View active (bigger text & wider buttons) ✓' : 'Standard reading density restored.');
      }
    }, [
      iconEl('glasses', { size: 17, className: 'porch-comfort-ico' }),
      el('span', { text: largeSimpleOn ? 'Larger Text: ON' : 'Larger Text' })
    ])
  ]);
  container.appendChild(el('div', { class: 'welcome-strip porch-top-bar r2-home-hero' }, [
    el('div', { class: 'porch-quote-col' }, [
      quoteText,
      quoteRef,
      el('div', { class: 'stack-row r2-hero-meta-row block-gap-sm' }, [
        cfg.cityOverride ? el('span', { class: 'badge badge-harbor', text: `\uD83D\uDCCD ${tenant.city}` }) : null,
        comfortPill,
        cfg.detectedPlatform?.label ? el('span', { class: 'badge', text: `\uD83D\uDD17 ${cfg.detectedPlatform.label} Ready` }) : null
      ].filter(Boolean))
    ].filter(Boolean))
  ]));

  loadQuotes().then(list => {
    if (!quoteText.isConnected || !list.length) return;
    const dayIdx = Math.floor(Date.now() / 86400000) % list.length;
    const q = list[dayIdx];
    quoteText.textContent = q.text || q.quote || cfg.welcomeLine;
    quoteRef.textContent = `${q.ref || q.source || tenant.name} · ${tenant.name}`;
  });

  // 1. Above-the-Fold 4 Core Care Doors (Warm Vellum & Duotone SVG Iconography)
  const doors = [
    {
      id: 'help',
      cls: 'door-card door-amber',
      svg: 'door-help',
      title: (() => { const d = getChurchDNA(); return d.culture.framing === 'honor_shame_indirect' ? formatBespokeCopy('Share a Need With Your {careTeam}', d) : t('door_help_title', 'Ask for Practical Help'); })(),
      sub: (() => { const d = getChurchDNA(); return formatBespokeCopy(`A neighborly hand with meals, rides, or ${d.climate.outdoorExample}`, d); })(),
      trust: (() => { const d = getChurchDNA(); return formatBespokeCopy(`Our ${d.posture === 'stealth' ? 'community' : 'church'} shows up · ${getResponseWindow('help')}`, d); })()
    },
    {
      id: 'prayer',
      cls: 'door-card door-emerald',
      svg: 'door-prayer',
      title: (() => { const d = getChurchDNA(); return d.posture === 'stealth' ? 'Support & Good News' : t('door_prayer_title', 'Prayer & Good News'); })(),
      sub: (() => { const d = getChurchDNA(); return d.posture === 'stealth' ? 'Share an encouragement or request quiet support' : t('door_prayer_sub', 'Let your church family pray with you'); })(),
      trust: cfg.prayerModerationMode === 'queue' ? 'Lifted up privately or on our church wall' : 'Lifted up in prayer & praise'
    },
    {
      id: 'pastor',
      cls: 'door-card door-harbor',
      svg: 'door-pastor',
      title: (() => { const d = getChurchDNA(); return d.polity.shepherd === 'Pastor' ? t('door_pastor_title', 'Private Pastor Talk') : `Private ${d.polity.shepherd} Talk`; })(),
      sub: (() => { const d = getChurchDNA(); return `Personal conversation with a ${d.polity.shepherd.toLowerCase()}`; })(),
      trust: (() => { const d = getChurchDNA(); return `Strictly between you and your ${d.polity.shepherd.toLowerCase()} · ${pastorSla}`; })()
    },
    {
      id: 'crisis',
      cls: 'door-card door-rose',
      svg: 'door-crisis',
      title: t('door_crisis_title', 'Urgent Crisis & Care Guides'),
      sub: t('door_crisis_sub', 'Immediate lifelines and calm next steps'),
      trust: `Nobody walks alone · 911 / 988 · ${crisisSla}`
    }
  ];

  container.appendChild(el('section', {
    id: 'l1-core-doors',
    class: 'hero-doors',
    'aria-label': 'The 4 Core Doors'
  }, doors.map(d =>
    el('button', { type: 'button', class: d.cls, onClick: () => openCoreDoor(d.id) }, [
      el('div', { class: 'door-head' }, [
        el('span', { class: 'door-title', text: d.title }),
        el('span', { class: 'door-icon', 'aria-hidden': 'true' }, [iconEl(d.svg, { size: 22 })])
      ]),
      el('p', { class: 'door-sub', text: d.sub }),
      el('span', { class: 'door-trust', text: d.trust })
    ])
  )));

  // 2. v28.5.0 Live 4-Stage Care Tracker + Pinpoint Search Sync
  syncL1SearchRegistry({ openNeeds: l1Local.openNeeds, services: getNeighborBulletin(getChurchDNA()), tables: loadTables() });
  const beforeTrackerCount = container.children.length;
  renderV285LiveCareTracker(container);
  // Calm 3-Step Care Progress Tracker (only if live tracker did not already mount)
  if (container.children.length === beforeTrackerCount) {
    renderMyCareProgressStrip(container);
  }

  // Layer 2 of 3-Layer Intake Funnel: optional plain-language box visible directly below the 4 Doors
  renderJustSayItIntentBar(container, { openCoreDoor });

  // v28.5.2 True 1-Screen Porch: tuck secondary widgets behind ONE clean closed drawer
  const porchExtrasBody = el('div', { class: 'data-list block-gap-sm' });
  renderZeroFormUnfoldCard(porchExtrasBody);
  renderLivingPorchPulse(porchExtrasBody, {
    onOpenGoodNews: () => {
      l1Local.gatherSub = 'bridges';
      setSpace('together');
    }
  });
  renderPorchSignatureZone(porchExtrasBody, { prayers: l1Local.prayers, openCoreDoor });

  const activeUpcoming = state.myUpcoming.filter(u => u.status === "active" && u.daysOut <= state.horizonDays);
  const churchEvents = getVisibleChurchEvents().slice(0, 4);
  const remindersMap = loadJsonKey(CAL_REMINDERS_KEY, {});

  const openThisWeekMicroSheet = () => {
    openSegmentedVisualMicroSheet({
      title: `📅 This Week at ${tenant.name}`,
      tabs: [
        {
          key: "my_stops",
          icon: "✅",
          label: `My Week (${activeUpcoming.length})`,
          render: stage => {
            const hToggle = el("div", { class: "seg-toggle block-gap-end", role: "group", "aria-label": "Upcoming horizon" }, [
              el("button", { type: "button", class: "seg-btn", "aria-pressed": String(state.horizonDays === 7), text: "7 Days", onClick: () => { setHorizonDays(7); closeShell(true); openThisWeekMicroSheet(); } }),
              el("button", { type: "button", class: "seg-btn", "aria-pressed": String(state.horizonDays === 14), text: "14 Days", onClick: () => { setHorizonDays(14); closeShell(true); openThisWeekMicroSheet(); } })
            ]);
            stage.appendChild(hToggle);
            if (!activeUpcoming.length) {
              stage.appendChild(el("div", { class: "empty-state" }, [
                spotArt("welcome-porch", { variant: "two-tone" }),
                el("strong", { text: `Your Next ${state.horizonDays} Days Are Clear` }),
                el("p", { class: "muted", text: `${l1Local.openNeeds.filter(n => n.status === "open").length} neighbor favors are open in Pitch In whenever you have 20 minutes.` })
              ]));
              return;
            }
            for (const u of activeUpcoming) {
              stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
                el("strong", { text: u.title }),
                el("span", { class: "gui-row-meta", text: u.when }),
                el("div", { class: "stack-row" }, [
                  el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "📅 Add to Phone", onClick: () => downloadIcsFile(u.title, u.when, u.daysOut) }),
                  u.type === "serve" ? el("button", { type: "button", class: "btn btn-emerald btn-sm", text: "Finished ✓", onClick: () => openPostHelpPulse("helper", u.title) }) : null,
                  u.type === "serve" ? el("button", { type: "button", class: "btn btn-neutral btn-sm", text: "🤒 Life Happened — Backup", onClick: () => { u.status = "handed_off"; closeShell(true); showToast("Backup helper & Care Lead notified — thank you for the heads-up ✓"); notify(); } }) : el("span", { class: "badge badge-emerald", text: "Seat Saved ✓" })
                ].filter(Boolean))
              ]));
            }
          }
        },
        {
          key: "church_cal",
          icon: "⛪",
          label: "Church Schedule",
          render: stage => {
            if (!churchEvents.length) {
              stage.appendChild(el("p", { class: "muted", text: "No upcoming events posted yet." }));
              return;
            }
            for (const ev of churchEvents) {
              const whenStr = formatCalendarEventWhen(ev.startsAt, ev.allDay);
              const reminded = Boolean(remindersMap[ev.id]);
              stage.appendChild(el("div", { class: "vms-launchpad-row" }, [
                el("strong", { text: ev.title }),
                el("span", { class: "gui-row-meta", text: `${whenStr}${ev.locationLabel ? " · " + ev.locationLabel : ""}` }),
                el("div", { class: "stack-row" }, [
                  el("button", { type: "button", class: reminded ? "btn btn-emerald btn-sm" : "btn btn-neutral btn-sm", text: reminded ? "24h Reminder ✓" : "Remind 24h", onClick: () => toggleCalendarEventReminder(ev) }),
                  el("button", { type: "button", class: "btn btn-amber btn-sm", text: "📅 Add to Phone", onClick: () => downloadIcsFile(ev.title, whenStr, 2, ev.startsAt) })
                ])
              ]));
            }
            stage.appendChild(createTrustFooter({ source: cfg.calendarIcsUrl ? "Synced from Church Calendar" : `${tenant.name} Schedule`, freshness: navigator.onLine === false ? "Saved offline" : "Live" }));
          }
        },
        {
          key: "walk",
          icon: "🌿",
          label: "Weekly Walk",
          render: stage => renderThisWeeksWalkCard(stage, { neighborName: porchNeighbors[0] || "" })
        }
      ]
    });
  };

  // Auto-Hiding "My Active Week" Visual Strip (0px when empty)
  if (activeUpcoming.length > 0) {
    container.appendChild(el("div", { class: "vms-active-week-strip block-gap-md" }, [
      el("strong", { class: "gui-shelf-title", text: "My Active Week:" }),
      ...activeUpcoming.slice(0, 3).map(u => el("button", {
        type: "button",
        class: "vms-subfacet-pill is-on",
        text: `${u.type === "serve" ? "🍲" : "🪑"} ${u.title} (${u.when})`,
        onClick: openThisWeekMicroSheet
      }))
    ]));
  }

  // Round 2: Flat 2x2 Home tile grid (zero nested More-within-More menus)
  const openCheckInAndBlessSheet = () => {
    const host = el('div', { class: 'data-list' });
    renderPorchMoreDrawer(host, { openSayThanksSheet, openHeavyWeekMealSheet });
    openSheet({
      title: 'Check In & Bless',
      subtitle: 'Quiet ways to encourage a friend, say thanks, or cover a heavy-week dinner.',
      bodyNodes: [host]
    });
  };
  const openQuickHomeToolsSheet = () => {
    const host = el('div', { class: 'data-list' }, [
      el('button', { type: 'button', class: 'data-row data-row-btn', onClick: () => setBedsideMode(true) }, [
        el('div', {}, [el('strong', { text: '\uD83C\uDFE5 Bedside Board' }), el('p', { class: 'muted', text: '3 jumbo high-contrast hospital buttons' })]),
        el('span', { class: 'badge badge-harbor', text: 'Open \u203A' })
      ]),
      el('button', { type: 'button', class: 'data-row data-row-btn', onClick: () => openVerifyChurchMessageSheet() }, [
        el('div', {}, [el('strong', { text: '\u2705 Verify Church Text' }), el('p', { class: 'muted', text: 'Check if a church text or email is real' })]),
        el('span', { class: 'badge badge-harbor', text: 'Check \u203A' })
      ]),
      el('button', { type: 'button', class: 'data-row data-row-btn', onClick: () => { l1Local.mycareSub = 'card'; setSpace('mypass'); } }, [
        el('div', {}, [el('strong', { text: '\uD83D\uDC9B 1-Minute Setup' }), el('p', { class: 'muted', text: 'Set your neighborhood, quiet hours & skills' })]),
        el('span', { class: 'badge badge-emerald', text: 'Open \u203A' })
      ])
    ]);
    openSheet({
      title: 'Quick Tools',
      subtitle: 'Hospital mode, message verification, and fast household setup.',
      bodyNodes: [host]
    });
  };
  renderGuiTileShelf(container, {
    shelfTitle: 'Around Your Church',
    compact: true,
    tiles: [
      { id: 'l1-home-prayer', icon: '\uD83D\uDE4F', title: 'Prayer Wall', hint: 'Share prayers with your church', badge: 'Live', badgeClass: 'badge-emerald', info: 'Lift up a prayer request or celebrate answered prayer with your church family.', onOpen: () => openCoreDoor('prayer') },
      { id: 'l1-this-week', icon: '\uD83D\uDCC5', title: 'This Week', hint: activeUpcoming.length ? `${activeUpcoming.length} items on your calendar` : 'Your schedule for the week', badge: state.quietWeek ? 'Quiet Week' : (activeUpcoming.length ? `${activeUpcoming.length} Active` : ''), badgeClass: 'badge-emerald', info: 'Check your claimed stops and upcoming church gatherings.', onOpen: openThisWeekMicroSheet },
      { id: 'l1-home-bless', icon: '\uD83D\uDC9B', title: 'Check In & Bless', hint: 'Send a warm check-in', info: 'Send a no-pressure check-in, thank a helper, or share a heavy-week meal.', onOpen: openCheckInAndBlessSheet },
      { id: 'l1-home-tools', icon: '\uD83E\uDDF0', title: 'Quick Tools', hint: 'Everyday helper tools', info: 'Open Hospital Bedside Mode, verify a church text, or update your 1-minute setup.', onOpen: openQuickHomeToolsSheet }
    ]
  });
}

// ===== SERVE & SHARE TAB =====
function renderServe(container) {
  syncBespokeOpenNeeds();
  const claimedMap = idbGet("splice_v223_claimed_stops", {}) || {};
  for (const nd of l1Local.openNeeds) {
    if (claimedMap[nd.id]?.status === "claimed" || claimedMap[nd.id]?.status === "completed") nd.status = "claimed";
  }
  const cfg = getConfig();
  const areaLbl = getAreaLabel();
  const groupTerm = getTerm('smallGroup', 'Small Group');
  const disabledSet = new Set(cfg.playbookCapabilities?.disabledLadders || []);
  const activeServeSub = l1Local.serveSub === 'bulletin' ? 'services' : (l1Local.serveSub === 'shed' ? 'gear' : l1Local.serveSub);
  const openNeedCount = (l1Local.openNeeds || []).filter(nd => nd.status !== 'claimed' && nd.status !== 'completed').length;

  renderPinnedSectionStrip(container, {
    ariaLabel: 'Pitch In sections',
    activeKey: activeServeSub,
    lanes: [
      { key: 'needs', label: 'Needs', count: openNeedCount },
      { key: 'gear', label: 'Tools & Gear' },
      { key: 'services', label: 'Skills', count: getNeighborBulletin(getChurchDNA()).length }
    ],
    onSelect: k => { l1Local.serveSub = k; notify(); }
  });
  renderTodayPillIfNeeded(container, { spaceLabel: 'Pitch In' });
  syncActiveStopBar();
  if (activeServeSub === "needs") {
    const openOnly = (l1Local.openNeeds || []).filter(n => n.status === "open");
    const mealCnt = openOnly.filter(n => n.category === "meals").length;
    const rideCnt = openOnly.filter(n => n.category === "rides" || n.requiresDriving).length;
    const yardCnt = openOnly.filter(n => n.category === "yard" || n.category === "fixes" || n.quick15).length;
    const svcCnt = getNeighborBulletin(getChurchDNA()).length;
    if (openOnly.length > 3) {
      renderGuiTileShelf(container, {
        shelfTitle: "Pick Your Lane (20-Minute Neighbor Favors)",
        layout: "2x2",
        tiles: [
          { id: "l1-pitchin-smart-meals", icon: "\u{1F372}", title: "Meals & Drops", hint: "Drop off a warm meal", badge: mealCnt + " Open", badgeClass: "badge-emerald", renderSheet: b => renderPitchInSignatureZone(b, { openNeeds: openOnly.filter(n => n.category === "meals"), onDownloadIcs: downloadIcsFile, onChanged: () => notify() }) },
          { id: "l1-pitchin-smart-rides", icon: "\u{1F697}", title: "Rides & Errands", hint: "Offer a local ride", badge: rideCnt + " Open", badgeClass: "badge-harbor", renderSheet: b => renderPitchInSignatureZone(b, { openNeeds: openOnly.filter(n => n.category === "rides" || n.requiresDriving), onDownloadIcs: downloadIcsFile, onChanged: () => notify() }) },
          { id: "l1-pitchin-smart-yard", icon: "\u{1F6E0}\uFE0F", title: "15-Min Quick & Yard", hint: "Lend a quick hand", badge: yardCnt + " Open", badgeClass: "badge-amber", renderSheet: b => renderPitchInSignatureZone(b, { openNeeds: openOnly.filter(n => n.category === "yard" || n.category === "fixes" || n.quick15), onDownloadIcs: downloadIcsFile, onChanged: () => notify() }) },
          { id: "l1-pitchin-smart-tools", icon: "\u{1F9F0}", title: "Tools & Skills", hint: "Borrow tools from neighbors", badge: svcCnt + " Ready", badgeClass: "badge-harbor", onOpen: () => { closeShell(true); l1Local.serveSub = "gear"; notify(); } }
        ]
      });
    }
    renderPitchInSignatureZone(container, { openNeeds: l1Local.openNeeds, onDownloadIcs: downloadIcsFile, onChanged: () => notify() });
    const hasMyStops = Object.values(claimedMap || {}).some(c => c && c.status === 'claimed' && c.claimedBySelf !== false);
    renderPitchInWaveCZone(container, { onChanged: () => notify(), hasClaimedStops: hasMyStops });
  }

  if (activeServeSub === 'services') {
    renderGuiTileShelf(container, {
      shelfTitle: 'Workplace, Hiring & Trade Mentoring',
      tiles: [
        { id: 'l1-biz-hiring-quick-tile', icon: '💼', title: 'Business & Hiring Lead', hint: 'Share job openings or mentor workers', badge: state.profile?.businessOwner ? 'Active ✓' : 'Private to Pastor', badgeClass: 'badge-emerald', info: 'Let your pastor & Care Lead know privately if you own a business, hire locally, or host 2-4 hr career shadowing (zero fundraising ever).', onOpen: () => openSingleHouseholdDeckMicroSheet('business_hiring_leadership') },
        { id: 'l1-mentoring-quick-jump', icon: '☕', title: '1-on-1 Mentoring', hint: '90-day coffee walking partner', info: 'Open Together -> Circles & Mentoring to find or offer a 90-day walking partner.', onOpen: () => { l1Local.gatherSub = 'circles'; setSpace('together'); } }
      ]
    });
    renderSoloParentAndVillageSkillsCard(container);
    const safeListings = filterSafePairs(state.memberHash || 'member_local', getNeighborBulletin(getChurchDNA()), { idField: 'offeredBy' });
    const visible = l1Local.bulletinLane === 'all'
      ? safeListings
      : safeListings.filter(item => item.lane === l1Local.bulletinLane);
    const benches = getAskAProBenches();

    const catSel = el('select', { class: 'select', 'aria-label': 'Filter skills category' }, [
      { k: 'all', lbl: `Category: All (${safeListings.length})` },
      { k: 'chores', lbl: 'Chores & Home' },
      { k: 'meals', lbl: 'Meals' },
      { k: 'rides', lbl: 'Rides & Errands' },
      { k: 'tech', lbl: 'Tech & Paperwork' },
      { k: 'tutoring', lbl: 'Tutoring' },
      { k: 'babysitting', lbl: 'Babysitting (Private)' }
    ].map(opt => el('option', { value: opt.k, text: opt.lbl, selected: l1Local.bulletinLane === opt.k })));
    catSel.addEventListener('change', () => { l1Local.bulletinLane = catSel.value; notify(); });

    const openSkillDetail = item => {
      openSheet({
        title: item.title,
        subtitle: `${item.offeredBy} · ${item.area} · ${item.exchange}`,
        bodyNodes: [
          el('div', { class: 'data-list' }, [
            item.lane === 'babysitting' ? el('div', { class: 'notice-bar notice-amber', text: 'Private Family Arrangement Only: Babysitting listings are a neighbor directory—not a church-operated, supervised, or insured program. Parents interview and check references directly.' }) : null,
            el('div', { class: 'data-row' }, [el('strong', { text: 'Lead Time / Status' }), el('span', { class: 'muted', text: item.paused ? 'Full / Paused' : (item.leadTime || 'Flexible') })]),
            item.certs ? el('div', { class: 'data-row' }, [el('strong', { text: 'Experience' }), el('span', { class: 'muted', text: item.certs })]) : null,
            item.notes ? el('p', { class: 'muted', text: item.notes }) : null
          ].filter(Boolean))
        ],
        footerNodes: [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: item.paused ? 'Resume' : 'Pause', onClick: () => { toggleNeighborBulletinPause(item.id); closeShell(true); notify(); } }),
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Send Note ✓', onClick: () => { closeShell(true); showToast(item.parentManaged ? `Inquiry routed directly to parent/guardian for ${item.offeredBy} (zero under-18 direct messaging).` : `Plan-ahead note sent to ${item.offeredBy} (${item.leadTime}).`); } })
        ]
      });
    };

    container.appendChild(el('div', { id: 'l1-serve-services', class: 'card card-harbor card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Member Services & Favors' }),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Post a Service or Favor', onClick: openNeighborBulletinPostSheet })
      ]),
      el('div', { class: 'v307-filter-bar-row block-gap-sm' }, [catSel]),
      l1Local.bulletinLane === 'babysitting'
        ? el('div', { class: 'notice-bar notice-amber block-gap-sm', text: 'Private Family Arrangement Only: Babysitting listings are a neighbor directory—not a church-operated, supervised, or insured program. Parents interview and check references directly.' })
        : null,
      el('div', { class: 'data-list block-gap-sm' },
        visible.length
          ? visible.map(item => el('button', {
              type: 'button',
              class: 'v307-compact-row',
              dataset: { entryId: `service-${item.id}` },
              onClick: () => openSkillDetail(item)
            }, [
              el('div', { class: 'v307-compact-row-main' }, [
                el('span', { class: 'v307-compact-row-title', text: item.title }),
                el('div', { class: 'v307-compact-row-sub', text: `${item.lane === 'babysitting' ? 'Babysitting (Private)' : 'Chores & Home'} · ${item.exchange} · ${item.area} · ${item.offeredBy}` })
              ]),
              el('span', { class: 'muted', text: '›' })
            ]))
          : [el('p', { class: 'muted', text: 'No listings in this category yet — tap "+ Post a Service or Favor" to add one.' })]
      )
    ].filter(Boolean)));

    container.appendChild(el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Ask a Neighbor Pro' }),
        el('span', { class: 'badge badge-harbor', text: 'No Sales Pitch — Advice Only' })
      ]),
      el('p', { class: 'muted', text: 'Get a free 20-minute second opinion from an experienced church neighbor before signing a repair bid, car estimate, or medical bill.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '🛡️ Check a Quote or Suspicious Call',
          onClick: () => openQuickCard({
            title: 'Check a Quote or Suspicious Call',
            subtitle: 'A calm second pair of eyes before paying, wiring funds, or signing high-pressure contracts.',
            items: [
              { label: 'AI Voice-Clone & Urgent Call Protection', detail: 'If a caller claims a family emergency, bail need, or utility shutoff demanding gift cards/crypto, hang up and dial your family member’s saved number directly using your family safe word.' },
              benches[0],
              benches[2]
            ]
          })
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: `Browse All ${benches.length} Topics`,
          onClick: () => openQuickCard({
            title: `All ${benches.length} Neighbor Pro Topics`,
            subtitle: 'No Sales Pitch — Advice Only · Any licensed work hired later off-platform is strictly a private arrangement.',
            items: benches
          })
        })
      ])
    ]));
    return;
  }

  if (activeServeSub === 'gear') {
    const gearAnchor = el('div', { id: 'l1-serve-gear' });
    container.appendChild(gearAnchor);
    renderErrandRadarAndFreeGear(container);

    const memberShed = loadMemberShed();
    const visibleGear = [...l1Local.gearItems, ...memberShed].filter(g => cfg.motorizedGearAllowed || !g.motorized);

    const gearList = el('div', { class: 'data-list' }, visibleGear.map(g =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: g.name }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: 'badge', text: g.holder }),
            g.fairDraw ? el('span', { class: 'badge badge-amber', text: '24-Hr Fair Draw' }) : null
          ].filter(Boolean))
        ]),
        g.status === 'Available'
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: g.fairDraw ? 'Enter 24-Hr Draw' : 'Borrow & Guidelines',
              onClick: () => {
                if (g.fairDraw) {
                  confirmLaborOrGearSafety(g.name, () => {
                    g.status = 'In 24-Hr Draw';
                    showToast(`Entered 24-hour fair draw for ${g.name}.`);
                    notify();
                  });
                } else {
                  openShedPoliciesAndBorrowSheet(g);
                }
              }
            })
          : el('span', { class: 'badge', text: g.status })
      ])
    ));

    const seasonalList = el('div', { class: 'data-list block-gap-sm' }, getBespokeShedCall().map(sc =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: sc.item }),
          el('p', { class: 'muted', text: `${sc.season} · ${sc.need}` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'I Have One',
            onClick: () => {
              const list = loadMemberShed();
              list.unshift({ id: `ms_${Date.now()}`, name: sc.item, status: 'Available', holder: 'Neighbor Garage (Standby)', motorized: false, fairDraw: false });
              saveMemberShed(list.slice(0, 8));
              showToast(`Added ${sc.item} to your standby garage list (Care Team asks before matching).`);
              notify();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Donate',
            onClick: () => {
              pushCareQueueItem({ label: `Shed Donation Offer: ${sc.item}`, tier: 'Care Closet Lead', category: 'gear' });
              showToast(`Thank you! Care Closet lead notified about ${sc.item}.`);
            }
          })
        ])
      ])
    ));

    renderSeasonalSurplusPoolCard(container);
    const shedMode = l1Local.shedTab || 'borrow';
    container.appendChild(el('div', { class: 'card r2-shed-card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Tool & Gear Shed' }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Guidelines',
          onClick: () => openShedPoliciesAndBorrowSheet({ name: 'Church Tool & Gear Shed', motorized: false })
        })
      ]),
      el('p', { class: 'muted', text: 'Borrow mobility or storm gear, or let the Care Team know what you can lend from your garage.' }),
      cfg.modules.gear ? el('div', { class: 'seg-bar block-gap-sm' }, [
        el('button', { type: 'button', class: 'seg-btn' + (shedMode === 'borrow' ? ' is-active' : ''), text: 'Borrow Gear', onClick: () => { l1Local.shedTab = 'borrow'; notify(); } }),
        el('button', { type: 'button', class: 'seg-btn' + (shedMode === 'offer' ? ' is-active' : ''), text: 'Offer / Standby', onClick: () => { l1Local.shedTab = 'offer'; notify(); } })
      ]) : null,
      cfg.modules.gear && shedMode === 'borrow' ? gearList : null,
      cfg.modules.gear && shedMode === 'offer' ? seasonalList : null
    ]));
    return;
  }

  // v28.9.0: Mutually exclusive Pitch In sub-tabs (do not bleed Open Needs under Tools or Skills)
  if (activeServeSub && activeServeSub !== 'needs') return;

  // Open Neighbor Needs + Auto-Synced Family Care Page Open Spots (Zero Double-Posting)
  renderSermonToStreetStripIfActive(container, { onChanged: () => notify() });
  // Round 2: Removed duplicate Gentle Fit strip (Open Neighbor Needs already has Matched to My House)
  renderCareSprintsStrip(container, { soloOnly: Boolean(l1Local.soloFriendlyOnly), onChanged: () => notify() });
  renderPitchInFiveMinBlessingRow(container);
  const mrWrap = el('details', { class: 'card v285-drawer v2951-milkrun-drawer block-gap-sm' }, [
    el('summary', { class: 'v285-drawer-summary', text: '🗺️ Chain 2 Nearby Stops Along One Route ▾' })
  ]);
  const mrBody = el('div', { class: 'block-gap-sm' });
  renderMilkRunBatchChainerCard(mrBody, { openNeeds: l1Local.openNeeds, onChanged: () => notify() });
  mrWrap.appendChild(mrBody);
  container.appendChild(mrWrap);
  const dayStrip = getUpcomingDayStrip();
  const whenSel = el('select', { class: 'select', 'aria-label': 'Filter by day' }, dayStrip.map(d => el('option', { value: d.key, text: `When: ${d.label}`, selected: l1Local.serveDayFilter === d.key })));
  whenSel.addEventListener('change', () => { l1Local.serveDayFilter = whenSel.value; notify(); });
  const activeExtraCount = [l1Local.quick15Only, l1Local.fromHomeOnly, l1Local.kidFriendlyOnly, l1Local.sandwichGenOnly, Boolean(l1Local.soloFriendlyOnly)].filter(Boolean).length;
  const extraDrawer = el('div', { class: 'chip-row block-gap-xs', hidden: !l1Local.showExtraNeedFilters && activeExtraCount === 0 }, [
    el('button', { type: 'button', class: 'chip-btn chip-compact', 'aria-pressed': String(l1Local.quick15Only), text: `⚡ ${t('quick15_label', '15-Min Quick')}`, onClick: () => { l1Local.quick15Only = !l1Local.quick15Only; notify(); } }),
    el('button', { type: 'button', class: 'chip-btn chip-compact', 'aria-pressed': String(l1Local.fromHomeOnly), text: '🏠 From Home', onClick: () => { l1Local.fromHomeOnly = !l1Local.fromHomeOnly; notify(); } }),
    el('button', { type: 'button', class: 'chip-btn chip-compact', 'aria-pressed': String(l1Local.kidFriendlyOnly), text: '👨‍👩‍👧 Kid-Friendly', onClick: () => { l1Local.kidFriendlyOnly = !l1Local.kidFriendlyOnly; notify(); } }),
    el('button', { type: 'button', class: 'chip-btn chip-compact', 'aria-pressed': String(l1Local.sandwichGenOnly), text: '🌙 Evenings & Weekends', onClick: () => { l1Local.sandwichGenOnly = !l1Local.sandwichGenOnly; notify(); } }),
    el('button', { type: 'button', class: 'chip-btn chip-compact', 'aria-pressed': String(Boolean(l1Local.soloFriendlyOnly)), text: '🤫 Quiet / Solo', onClick: () => { l1Local.soloFriendlyOnly = !l1Local.soloFriendlyOnly; notify(); } })
  ]);
  const filterBar = el('div', { class: 'block-gap-sm' }, [
    el('div', { class: 'v307-filter-bar-row' }, [
      whenSel,
      el('button', {
        type: 'button',
        class: activeExtraCount ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: activeExtraCount ? `🎛️ Filter (${activeExtraCount})` : '🎛️ Filter',
        onClick: () => { l1Local.showExtraNeedFilters = !l1Local.showExtraNeedFilters; extraDrawer.hidden = !extraDrawer.hidden; }
      })
    ]),
    extraDrawer
  ]);

  const carePageAutoSlots = [];
  for (const cp of loadCarePages()) {
    for (const slot of (cp.slots || [])) {
      if (slot.status !== 'open') continue;
      carePageAutoSlots.push({
        id: `cp_${cp.id}_${slot.id}`,
        carePageId: cp.id,
        careSlotId: slot.id,
        title: `${cp.seasonType} (${cp.neighborhoodLabel}) — ${slot.title}`,
        revealTitle: `${cp.title} · ${slot.title} (${cp.porchNotes})`,
        anonymousUntilClaimed: false,
        squadPriority: true,
        requiresDriving: /ride|pickup|grocery|errand/i.test(`${slot.category} ${slot.title}`),
        window_label: slot.windowLabel || 'Flexible',
        dayTag: 'flexible',
        quick15: true,
        fromHome: false,
        kidFriendly: true,
        sandwichGen: false,
        tier: 'Family Care Page Spot',
        category: 'meals',
        outdoor: false,
        hazardous: false,
        shadowSpot: false,
        shadowTaken: false,
        status: 'open',
        simulateConflict: false
      });
    }
  }

  const combinedNeeds = [...l1Local.openNeeds, ...carePageAutoSlots].sort(
    (a, b) => Number(Boolean(b.squadPriority)) - Number(Boolean(a.squadPriority))
  );

  const safeNeeds = filterSafePairs(state.memberHash || 'member_local', combinedNeeds, { idField: 'id' });
  const visibleNeeds = safeNeeds.filter(item => {
    if (disabledSet.has(item.category)) return false;
    if (item.category === 'meals' && !cfg.modules.meals) return false;
    if (item.category === 'yard' && !cfg.modules.yard) return false;
    if (item.requiresHnoa && !cfg.hnoaVerified) return false;
    if (l1Local.quick15Only && !item.quick15) return false;
    if (l1Local.fromHomeOnly && !item.fromHome) return false;
    if (l1Local.kidFriendlyOnly && !item.kidFriendly) return false;
    if (l1Local.sandwichGenOnly && !item.sandwichGen) return false;
    if (l1Local.soloFriendlyOnly && !/porch|drop|errand|pray|yard|snow|tool|note|solo|meal|grocer/i.test(`${item.title || ''} ${item.category || ''} ${item.window_label || ''}`)) return false;
    if (l1Local.matchedMyHouseOnly) {
      let energyMap = {};
      try { energyMap = JSON.parse(localStorage.getItem('splice_v285_energy_v1') || '{}') || {}; } catch { energyMap = {}; }
      const laneKey = item.category === 'meals' ? 'meals' : (item.category === 'rides' ? 'rides' : (item.category === 'yard' ? 'yard' : (item.category === 'fixes' ? 'visits' : item.category)));
      if (energyMap[laneKey]?.state === 'wears_down') return false;
    }
    if (l1Local.serveDayFilter !== 'all') {
      if (l1Local.serveDayFilter === 'flexible') return item.dayTag === 'flexible';
      if (item.dayTag !== l1Local.serveDayFilter && item.dayTag !== 'flexible') return false;
    }
    return true;
  });

  const openShadowSheet = item => {
    const adultOrParentCb = el('input', { type: 'checkbox' });
    openSheet({
      title: `Tag Along as +1 Buddy — ${item.title}`,
      subtitle: 'Learn alongside an experienced church neighbor (Watch → Help → Lead).',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Youth & Safety Boundary: Minors under 18 never ride along solo with an unrelated adult (a parent/guardian or Two-Adult Rule is required) and never operate power machinery.' }),
          el('label', { class: 'check-tile' }, [adultOrParentCb, el('span', { text: 'I am 18 or older (or a parent/guardian accompanying my teen on this non-hazardous favor).' })])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button',
          class: 'btn btn-harbor',
          text: 'Reserve +1 Buddy Spot ✓',
          onClick: () => {
            if (!adultOrParentCb.checked) { showToast('Please check the age / parent-supervision confirmation first.'); return; }
            item.shadowTaken = true;
            closeShell(true);
            showToast(`+1 Buddy spot saved for: ${item.title}`);
            notify();
          }
        })
      ]
    });
  };

  const commitClaim = item => {
    if (item.simulateConflict) {
      openConflictRedirect({
        claimedBy: 'Sarah M.',
        alternates: visibleNeeds.filter(n => n.id !== item.id && n.status === 'open'),
        onPickAlternate: alt => { alt.status = 'claimed'; showToast(`Covered alternate favor: ${alt.title}`); notify(); }
      });
      return;
    }
    if (item.carePageId && item.careSlotId) {
      const pages = loadCarePages();
      const cp = pages.find(p => p.id === item.carePageId);
      const sl = cp?.slots?.find(s => s.id === item.careSlotId);
      if (sl) {
        sl.status = 'claimed';
        sl.claimedBy = 'You';
        saveCarePages(pages);
      }
      showToast(`Thank you! Covered Care Page spot: ${item.revealTitle || item.title}`);
      notify();
      return;
    }
    if (!navigator.onLine) {
      enqueueOfflineAction({
        endpoint: `/api/events/${item.id}`,
        method: 'PATCH',
        label: item.title,
        expectedVersion: 1,
        body: { status: 'claimed', claimedBy: 'You' }
      });
    }
    item.status = 'claimed';
    showToast(`Thank you! Details unlocked: ${item.revealTitle || item.title}`);
    notify();
    if (!item.fromHome && !item.hazardous) {
      openNearbyAddOnSheet({ sourceTitle: item.revealTitle || item.title, areaLabel: state.profile?.workCorridor || areaLbl });
    }
  };

  const displayNeeds = l1Local.showAllNeeds ? visibleNeeds : visibleNeeds.slice(0, 4);
  const needsList = el('div', { class: 'data-list' },
    displayNeeds.length
      ? displayNeeds.map(item => {
          const tierMeta = getTierBadgeMeta(item);
          const displayTitle = (item.status === 'claimed' && item.revealTitle) ? item.revealTitle : item.title;
          const metaParts = [
            item.window_label,
            item.quick15 ? '15 min' : null,
            item.fromHome ? 'From Home' : tierMeta.text,
            item.kidFriendly ? 'Kid-Friendly' : null
          ].filter(Boolean);
          const polityParts = [
            item.squadPriority ? (groupTerm + ' First') : null,
            item.anonymousUntilClaimed && item.status === 'open' ? 'Anonymous until claimed' : null,
            item.carePageId ? 'Synced Care Page' : null
          ].filter(Boolean);
          return el('div', { class: 'data-row pitch-need-row' }, [
            el('div', {}, [
              el('strong', { text: displayTitle }),
              el('div', { class: 'pitch-need-meta', text: metaParts.join(' · ') }),
              polityParts.length ? el('div', { class: 'pitch-need-polity', text: polityParts.join(' · ') }) : null
            ].filter(Boolean)),
            el('div', { class: 'stack-row' }, [
              item.shadowSpot && !item.hazardous
                ? el('button', {
                    type: 'button',
                    class: item.shadowTaken ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
                    disabled: item.shadowTaken,
                    text: item.shadowTaken ? 'Buddy Filled ✓' : '+1 Buddy',
                    onClick: () => openShadowSheet(item)
                  })
                : null,
              item.status === 'claimed'
                ? el('button', {
                    type: 'button',
                    class: 'btn btn-emerald btn-sm',
                    text: 'Finished & Prayed ✓',
                    onClick: () => openPostHelpPulse('helper', displayTitle)
                  })
                : el('button', {
                    type: 'button',
                    class: 'btn btn-amber btn-sm',
                    text: t('cover_this_btn', 'Cover This'),
                    onClick: () => {
                      const runWithDignityGate = () => {
                        if (item.anonymousUntilClaimed) {
                          openDignityClaimConfirmSheet(item, () => commitClaim(item));
                        } else {
                          commitClaim(item);
                        }
                      };
                      const runWithSafetyGate = () => {
                        if (item.outdoor) confirmLaborOrGearSafety(item.title, runWithDignityGate);
                        else runWithDignityGate();
                      };
                      if (item.requiresDriving || item.requiresHnoa || item.category === 'rides') {
                        ensureVolunteerDriverAttested(runWithSafetyGate);
                      } else {
                        runWithSafetyGate();
                      }
                    }
                  })
            ].filter(Boolean))
          ]);
        })
      : [
          el('div', { class: 'empty-state' }, [
            spotArt('care-complete', { variant: 'two-tone' }),
            el('strong', { text: 'Every Open Neighbor Request Here Is Covered — Thank God!' }),
            el('p', { class: 'muted', text: 'Reset your day filters, share Good News, or host an easy Shared Table.' }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Show All Days',
              onClick: () => {
                l1Local.serveDayFilter = 'all';
                l1Local.quick15Only = false;
                l1Local.fromHomeOnly = false;
                l1Local.kidFriendlyOnly = false;
                l1Local.sandwichGenOnly = false;
                notify();
              }
            })
          ])
        ]
  );

  const showMoreBar = visibleNeeds.length > 4
    ? el('div', { class: 'pitch-show-more-bar' }, [
        el('button', {
          type: 'button',
          id: 'l1-pitch-show-all-btn',
          class: 'btn btn-neutral btn-sm',
          text: l1Local.showAllNeeds ? 'Show Fewer Needs ▴' : ('Show All ' + visibleNeeds.length + ' Open Needs ▾'),
          onClick: () => { l1Local.showAllNeeds = !l1Local.showAllNeeds; notify(); }
        })
      ])
    : null;

  container.appendChild(el('div', { id: 'l1-serve-needs', class: 'card' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: t('open_needs_title', 'Open Neighbor Needs') }),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          id: 'l1-pitch-matched-toggle',
          class: l1Local.matchedMyHouseOnly ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          'aria-pressed': String(l1Local.matchedMyHouseOnly),
          text: l1Local.matchedMyHouseOnly ? '✨ Matched to My House ✓' : '✨ Matched to My House',
          onClick: () => { l1Local.matchedMyHouseOnly = !l1Local.matchedMyHouseOnly; notify(); }
        }),
        el('span', { class: 'badge badge-harbor', text: `${groupTerm} · ${areaLbl}` }),
        makeInfoPinBtn('door_help', 'Privacy rules for neighbor needs')
      ])
    ]),
    el('p', { class: 'v3050-consequence-line', text: 'Claiming a favor unlocks the drop-off note privately — your phone number stays hidden and you can pass the baton anytime.' }),
    filterBar,
    needsList,
    showMoreBar
  ].filter(Boolean)));
}

// ===== PEOPLE & GROUPS TAB =====
function renderGather(container) {
  const tenant = getTenant();
  const tables = filterSafePairs(state.memberHash || "member_local", loadTables(), { idField: "id" });
  const churchEvents = getVisibleChurchEvents().map(ev => {
    const baseWhen = ev.startsAt
      ? formatCalendarEventWhen(ev.startsAt, ev.allDay)
      : (ev.dateText || ev.whenLabel || 'Upcoming');
    return {
      ...ev,
      whenLabel: `${baseWhen}${ev.locationLabel ? " · " + ev.locationLabel : ""}`
    };
  });

  renderVisualTogetherFourTabs(container, {
    activeSub: l1Local.gatherSub || "tables",
    onSelectSub: k => { l1Local.gatherSub = k; notify(); },
    tables,
    onClaimTableSeat: tb => {
      tb.seatsTaken = Math.min(Number(tb.seatsTotal || 6), Number(tb.seatsTaken || 0) + 1);
      saveTables(tables);
      showToast(`Saved 1 chair at "${tb.title}" ✓`);
      notify();
    },
    onOpenHostTable: () => openHostTableSheet(),
    onOpenBlindTable: () => openMountedComponentSheet({ title: "Shared Meal & Table Builder", renderFn: b => renderGoodSamaritanMealShareCard(b) }),
    renderCareTidesFn: box => {
      renderMealTrainGuardrailsCard(box);
      renderProxyCareAndQualityBar(box);
      renderTogetherCareTideZone(box, { onOpenFullCarePage: tok => openCarePageByToken(tok) });
  // Option B (v30 Wave 1B): Gentle & Honest Talk Prep moved to My House Private Folder (window.spliceOpenGentleTalkPrep alias preserved)
      renderGuiTileShelf(box, {
        shelfTitle: "Meal & Care Train Settings",
        tiles: [
          { id: "l1-tide-start-tile", icon: "➕", title: "Start a Meal & Care Train", hint: "14-day meal schedule for a household", info: "Create a calm 14-day recovery or new-baby calendar for a household.", onOpen: () => openCreateCarePageSheet() },
          { id: "l1-tide-comfort-tile", icon: "🧺", title: "Porch & Allergy Rules", hint: "Set cooler and allergy instructions", info: "Set cooler drop rules, no-flowers scent boundaries, and severe anaphylaxis locks.", renderSheet: b => { renderComfortBoundariesSoftSocializingAndFrontYardDrawer(b); } }
        ]
      });
    },
    churchEvents,
    onAddEventIcs: ev => downloadIcsFile(ev.title, ev.whenLabel, 2, ev.startsAt),
    onOpenWalkInDoor: () => openWalkInWithMeSheet(),
    onOpenSundayRide: () => openMountedComponentSheet({ title: "Sunday Seat & Carpool Match", renderFn: b => renderWeekendConnectionCard(b) }),
    onOpenQuietSensory: () => openMountedComponentSheet({ title: "Quiet Sensory Welcome & Respite", renderFn: b => renderNeuroWelcomeAndRespiteCard(b) }),
    onOpenMentoring: () => openMountedComponentSheet({ title: "1-on-1 Mentoring & Walking Partners", renderFn: b => renderMentoringAndWalkingPartnersTile(b) }),
    onOpenCommonGround: () => openMountedComponentSheet({ title: "Common-Ground & Family Bridges", renderFn: b => renderFriendshipAndFamilyBridgeCard(b) }),
    onOpenParentBridge: () => openMountedComponentSheet({ title: "Parent Class & Backup Village", renderFn: b => renderFriendshipAndFamilyBridgeCard(b) }),
    onOpenBlockKit: () => openMountedComponentSheet({ title: "5 Closest Homes — Street & Church Neighbors", skipAutoTabs: true, renderFn: b => renderDualFiveClosestHomesSheet(b) }),
    onOpenRespite: () => openMountedComponentSheet({ title: "2-Hour Screened Caregiver Break", renderFn: b => renderNeuroWelcomeAndRespiteCard(b) }),
    onOpenPastorTalk: () => openCoreDoor("pastor"),
    onOpenGoodNews: () => openCoreDoor("prayer")
  });


  renderTogetherCleanFitBlocks(container, {
    activeSub: l1Local.gatherSub || 'tables',
    onOpenConnect: () => openMountedComponentSheet({ title: '30-Second Pew Connect Card', skipAutoTabs: true, hideDefaultDone: true, renderFn: b => renderPewConnectCardSheet(b, { onDone: () => closeShell() }) }),
    onChanged: () => notify()
  });
}

// ===== MY CARE & READINESS TAB =====
function renderMyCare(container) {
  const p = state.profile;
  const thanksLog = loadThanksLog();

  const normalizedSub = l1Local.mycareSub === 'profile'
    ? 'card'
    : (l1Local.mycareSub === 'shelf' || l1Local.mycareSub === 'grow' ? 'growth' : l1Local.mycareSub);

  const activeMyCareTab = normalizedSub === 'boundaries' ? 'boundaries' : 'card';
  container.appendChild(buildSubBar([
    { key: 'card', label: '💛 My Pace & How I Help' },
    { key: 'boundaries', label: '🛡️ Privacy, Alerts & Readiness' }
  ], activeMyCareTab, k => { l1Local.mycareSub = k; notify(); }));

  if (normalizedSub === 'growth') {
    container.appendChild(el('div', { id: 'l1-mycare-growth', class: 'card card-spaced' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('strong', { text: '🌱 Next Steps & Growth Now Lives on Your Porch' }),
          el('p', { class: 'muted', text: 'Daily Walk, Prayer Watch, Say Thanks, 21-Day Walking Partners, and Walking Through Hard Seasons are right on Porch.' })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Open Next Steps & Growth →',
          onClick: () => openMountedComponentSheet({
            title: getConfig().terminologyOverrides?.growthDoor || 'Next Steps & Growth',
            wideView: true,
            skipAutoTabs: true,
            hideDefaultDone: true,
            renderFn: b => renderNextStepsGrowthHub(b, {
              onOpen7StepWalk: () => openMountedComponentSheet({ title: '7-Step Walk & Strengths', wideView: true, skipAutoTabs: true, renderFn: box => renderDiscipleshipAndShape(box) }),
              onOpenSayThanks: () => openSayThanksSheet(),
              onOpenWalkingPartner: () => { l1Local.gatherSub = 'circles'; setSpace('together'); },
              onOpenPastorTalk: () => openCoreDoor('pastor')
            })
          })
        })
      ])
    ]));
    return;
  }

  if (normalizedSub === 'card') {
    renderWholeLifeStepperDeck(container, {
      onOpenBlockKit: () => openMountedComponentSheet({ title: "5 Closest Homes — Street & Church Neighbors", skipAutoTabs: true, renderFn: b => renderDualFiveClosestHomesSheet(b) })
    });
    renderMyHouseV285Stack(container, { onUpdated: () => notify(), hideEnergyDrawer: true });
    renderHouseholdCadenceAndPactCard(container);
    renderMyHouseContinuityCard(container);
  }

  if (normalizedSub === 'boundaries') {
    renderGuiTileShelf(container, {
      shelfTitle: 'Household Readiness, Pass & Privacy Controls',
      tiles: [
        { id: 'l1-mycare-boundaries', icon: '🔔', tone: 'amber', shape: 'square', badge: state.quietWeek ? 'Quiet Week ON' : 'Protected', badgeClass: 'badge-amber', title: 'Quiet Hours & Texts', hint: 'Protect your sleep and rest hours', info: 'Control how often Splice messages you and set night or Sabbath quiet hours.', renderSheet: box => renderAlertsAndBoundariesView(box) },
        { id: 'l1-mycare-privacy-exit', icon: '\u{1F512}', tone: 'slate', shape: 'shield', badge: 'Private by Design', badgeClass: 'badge-emerald', title: 'Privacy, Encrypted Vault & Exit', hint: 'Lock a backup file or clear your data', info: 'Encrypt your private household notes into a downloadable backup file, review account safety, or leave cleanly anytime.', wideView: true, renderSheet: box => { renderAccountSafetyAndExitView(box); renderMemberVaultAndLocalUnpackSheet(box); } },
        { id: 'l1-tile-emergency-binder', icon: '🗂️', title: 'Emergency Binder', hint: 'Device-locked family medical notes', info: 'Private device-locked family emergency binder saved on your phone for hospital trips or power outages.', renderSheet: box => { renderZeroKnowledgeBinderCard(box); renderEmergencyFridgeMedicalSheetCard(box); } },
        { id: 'l1-tile-pass-doctor-cal', icon: '🪪', title: 'Helper Pass & Calendar', hint: 'Sync claimed stops to your phone', info: 'Sync your commitments to Apple or Google Calendar and view your Verified Helper badge.', renderSheet: box => renderMyPassCalendarBadgeAndDoctorCard(box) },
        { id: 'l1-tile-doctor-prep', icon: '\u{1FA7A}', title: 'Doctor Prep & Hospital Bedside', hint: 'Jot clinic questions or set visitor hours', info: 'Write down clinic questions, share a 1-tap hospital visitor traffic light, or open the offline bedside tap-board.', wideView: true, renderSheet: box => { renderDoctorVisitPrepCard(box); renderHospitalDischarge24hCard(box); renderIcuTrafficLightAndBedsideSheet(box); } },
        { id: 'l1-tile-talk-prep', icon: '💬', title: 'Gentle & Honest Talk Prep', hint: 'Private screen-only conversation scratchpad', info: 'Draft hard conversations privately on your screen — nothing is saved or sent.', onOpen: () => openGentleTalkPrepSheet() },
        { id: 'l1-tile-peace-anon-repair', icon: '💚', title: 'Family Peace Link', hint: 'Share an I-am-okay link with family', info: 'Share a read-only green morning status link with out-of-state family, mint an anonymous member proof, or run a 1-tap app health check.', renderSheet: box => { renderHouseholdPeaceWalletPrivacyPassAndRepairDrawer(box); const d = box.querySelector('details'); if (d) d.open = true; } },
        { id: 'l1-tile-resiliency-guides', icon: '🔦', title: 'Storm & Home Readiness', hint: 'Checklists before weather or outages', info: 'Step-by-step household storm/hospital readiness checklists, outage roll call, and your private gratitude keepsake.', wideView: true, renderSheet: box => { renderResiliencyAndGrowthSuite(box); renderFallProofHomeWalkCard(box); } },
        { id: 'l1-tile-sunday-access-fridge', icon: '♿', title: 'Easy Reading, Calm Focus & Fridge Card', hint: 'Comfort settings and printable fridge card', info: 'Enable Calm Focus View or Steady-Touch stabilization, subscribe to your live calendar, use the 3-step Clear-the-Air script, or print a fridge card.', wideView: true, renderSheet: box => { renderAccessibilityAndPorchCard(box); renderRestorativeAndAccessSheet(box); } }
      ]
    });
    return;
  }

  if (normalizedSub === 'growth') {
    const growthAnchor = el('div', { id: 'l1-mycare-growth' });
    container.appendChild(growthAnchor);

    renderGuiTileShelf(container, {
      shelfTitle: 'Faith, Weekly Rhythm & Encouragement',
      tiles: [
        {
          id: 'l1-tile-discipleship-walk',
          icon: '🌿',
          title: '2-Min Prayer Pause & Stories',
          hint: 'Quiet prayer pause and stories of faithfulness',
          wideView: true,
          info: 'Explore 7 unhurried relational discipleship steps, pastor margin notes for hard seasons, your strengths, and stories of faithfulness.',
          renderSheet: box => renderDiscipleshipAndShape(box)
        },
        {
          id: 'l1-tile-say-thanks',
          icon: '💌',
          title: 'Say Thanks (No Pressure)',
          hint: thanksLog.length ? `${thanksLog.length} note${thanksLog.length === 1 ? '' : 's'} sent` : 'Send a note or quiet prayer card',
          info: 'Send a thank-you note or quiet prayer card on your own timeline—zero automated reminders.',
          onOpen: openSayThanksSheet
        },
        {
          id: 'l1-tile-mentoring-jump',
          icon: '🤝',
          title: '1-on-1 Walking Partner',
          hint: '90-day coffee mentor or friend',
          info: 'Jump to Together to request or offer a 90-day coffee walking partner.',
          onOpen: () => { l1Local.gatherSub = 'circles'; setSpace('together'); }
        }
      ]
    });

    const shelfBody = el('div', { class: 'data-list' }, [el('p', { class: 'muted', text: 'Loading Life & Faith Shelf…' })]);
    const shelfChips = el('div', { class: 'chip-row block-gap-sm' });
    let showAllShelf = false;
    const toggleAllBtn = el('button', { type: 'button', class: 'btn btn-neutral btn-sm block-gap-sm', text: 'Show All Guides ▾', hidden: true });

    const shelfCard = el('div', { class: 'card card-harbor card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: t('faith_shelf_title', 'Life & Faith Shelf') }),
          el('p', { class: 'muted', text: 'Pastor-chosen Scripture comfort and steady practical guides for heavy seasons.' })
        ]),
        el('span', { class: 'badge badge-harbor', text: '🔊 Read Aloud Ready' })
      ]),
      shelfChips,
      shelfBody,
      toggleAllBtn
    ]);

    loadFaithShelf().then(items => {
      if (!shelfBody.isConnected) return;
      const cats = ['All', ...new Set(items.map(i => i.category))];
      const drawShelf = () => {
        clear(shelfChips);
        for (const c of cats) {
          shelfChips.appendChild(el('button', {
            type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.shelfFilter === c), text: c,
            onClick: () => { l1Local.shelfFilter = c; showAllShelf = false; drawShelf(); }
          }));
        }
        clear(shelfBody);
        const visible = l1Local.shelfFilter === 'All' ? items : items.filter(i => i.category === l1Local.shelfFilter);
        const shown = showAllShelf ? visible : visible.slice(0, 3);
        for (const item of shown) {
          shelfBody.appendChild(el('div', { class: 'data-row' }, [
            el('div', {}, [el('strong', { text: item.title }), el('p', { class: 'muted', text: `${item.category} · ${item.scriptureRef}` })]),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Read', onClick: () => openFaithGuideSheet(item) })
          ]));
        }
        toggleAllBtn.hidden = visible.length <= 3;
        toggleAllBtn.textContent = showAllShelf ? 'Show Fewer Guides ▴' : `Show All ${visible.length} Guides ▾`;
      };
      toggleAllBtn.addEventListener('click', () => { showAllShelf = !showAllShelf; drawShelf(); });
      drawShelf();
    });

    container.appendChild(shelfCard);
    return;
  }

  // v28.5.2 True 1-Screen My House: tuck 7-Deck Studio & legacy tools into ONE closed drawer
  const myHouseExtrasBody = el('div', { class: 'data-list block-gap-sm' });
  renderSevenDeckHouseholdVisualStudio(container);
  renderUniversalPersonaQuickBar(container);
  const myCareCardMount = el('div', { id: 'l1-mycare-card-mount' });
  const summaryDock = el('details', { class: 'vms-shield-pill block-gap-md' }, [
    el('summary', { text: '📋 Whole-Life Story, Two-Church Snowbird Pass & Pace Summary ▾' }),
    myCareCardMount
  ]);
  myHouseExtrasBody.appendChild(summaryDock);
  renderMyCareCardView(myCareCardMount);

  const recentServes = (p.servedTimestamps || []).filter(ts => ts >= Date.now() - 14 * 86400000).length;
  myHouseExtrasBody.appendChild(el('div', { class: 'card block-gap-md' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Additional Care & Privacy Tools' }),
        el('p', { class: 'muted', text: `Favors covered in the last 14 days: ${recentServes}/3 (automatic rest breather activates at 3).` })
      ]),
      state.quietWeek ? el('span', { class: 'badge badge-emerald', text: 'Quiet Week: Active ✓' }) : null
    ].filter(Boolean)),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: p.storyShield ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
        text: p.storyShield ? 'Story Shield: ON ✓' : 'Story Shield (Practical Details Only)',
        onClick: () => {
          p.storyShield = !p.storyShield;
          saveProfile();
          showToast(p.storyShield ? 'Story Shield active — helpers see practical drop-off steps only.' : 'Story Shield turned off.');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Quick Care Follow-Up', onClick: () => openPostHelpPulse('recipient') }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Talk With Someone Who Has Walked This Road', onClick: openSafeValleyBridge }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🌊 Extended Family & Caregiver Guides', onClick: openSecondOrderRippleSheet }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Quiet Hours & Texts →',
        onClick: () => { l1Local.mycareSub = 'boundaries'; notify(); }
      })
    ]),
    el('div', { class: 'data-row block-gap-md' }, [
      /* R5-W2A-PEACE-CODE */
      el('div', {}, [
        el('strong', { text: 'Out-of-Town Family Peace-of-Mind Code' }),
        el('p', {
          class: 'muted',
          text: p.outOfTownFamilyEnabled
            ? `Active \u00b7 Code ${p.familyStatusCode} (Shows aggregate "Cared for this week \u2713" checkmarks only \u2014 zero timestamps, addresses, or helper names)`
            : 'Share an 8-character code so adult children see aggregate "Cared for this week \u2713" checkmarks only \u2014 zero timestamps, addresses, or helper names.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: p.outOfTownFamilyEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: p.outOfTownFamilyEnabled ? 'Active \u2713' : 'Turn On',
          onClick: () => {
            const genCode = () => {
              const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
              const bytes = new Uint8Array(8);
              if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
              else for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
              const raw = Array.from(bytes, b => chars[b % chars.length]).join('');
              return raw.slice(0, 4) + '-' + raw.slice(4);
            };
            p.outOfTownFamilyEnabled = !p.outOfTownFamilyEnabled;
            if (p.outOfTownFamilyEnabled && (!p.familyStatusCode || String(p.familyStatusCode).replace(/[^A-Z0-9]/gi, '').length < 8)) {
              p.familyStatusCode = genCode();
            }
            saveProfile();
            const syncMsg = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'Saved on device \u00b7 Will sync \u2713' : 'Saved \u2713';
            showToast(p.outOfTownFamilyEnabled ? `Family code ${p.familyStatusCode} active \u2014 ${syncMsg}` : `Family code paused \u2014 ${syncMsg}`);
          }
        }),
        p.outOfTownFamilyEnabled ? el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Rotate Code',
          onClick: () => {
            const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
            const bytes = new Uint8Array(8);
            if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(bytes);
            else for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
            const raw = Array.from(bytes, b => chars[b % chars.length]).join('');
            p.familyStatusCode = raw.slice(0, 4) + '-' + raw.slice(4);
            saveProfile();
            showToast(`Old code revoked \u00b7 New code ${p.familyStatusCode} \u2713`);
          }
        }) : null
      ].filter(Boolean))
    ])
  ]));

  // v28.7.0 Private MemberDNA Household Overrides (delivery physics & oral/low-data mode)
  const _curChurchDna = getChurchDNA();
  const _curMemberDna = getMemberDNA();
  const _delivSel = el('select', { class: 'select', 'aria-label': 'My household drop-off preference' }, [
    el('option', { value: 'church_default', text: `Match Church Default (${_curChurchDna.settlement.deliveryPrimitives[0] || 'Standard'})` }),
    el('option', { value: 'lobby_concierge', text: 'Building Lobby / Concierge Desk' }),
    el('option', { value: 'apt_buzzer', text: 'Apartment Callbox / Buzzer' }),
    el('option', { value: 'curbside', text: '5-Minute Curbside Handoff' }),
    el('option', { value: 'porch_cooler', text: 'Front Door / Porch Cooler (No Knock)' }),
    el('option', { value: 'landmark_pluscode', text: 'Gate Code / Local Landmark / Plus Code' }),
    el('option', { value: 'digital_voucher', text: 'Digital Grocery / Meal Voucher Preferred' })
  ]);
  _delivSel.value = _curMemberDna.deliveryPreference;
  _delivSel.addEventListener('change', () => {
    updateMemberDNA({ deliveryPreference: _delivSel.value });
    showToast('Saved your private household delivery style ✓');
  });
  const _voiceToggle = el('button', {
    type: 'button',
    class: _curMemberDna.voiceFirst ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
    text: _curMemberDna.voiceFirst ? 'Voice-First / Read-Aloud Hints: ON ✓' : 'Voice-First / Read-Aloud Hints: OFF',
    onClick: () => {
      updateMemberDNA({ voiceFirst: !_curMemberDna.voiceFirst });
      showToast(!_curMemberDna.voiceFirst ? 'Voice-first & read-aloud hints enabled ✓' : 'Standard text mode restored.');
    }
  });
  container.appendChild(el('div', { class: 'card block-gap-sm', dataset: { entryId: 'member-dna-drawer' } }, [
    el('h2', { text: 'Delivery & Accessibility Preferences' }),
    el('p', { class: 'muted', text: 'Privately tailor how neighbors drop off help or communicate with your home.' }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'field' }, [el('label', { text: 'Preferred Arrival / Drop-Off Style' }), _delivSel]),
      el('div', { class: 'stack-row' }, [_voiceToggle])
    ])
  ]));

  container.appendChild(myHouseExtrasBody);
}

export function setLayer1SubView(tab, sub, { silent = false, forceNotify = false } = {}) {
  let changed = false;
  if (tab === 'serve' && sub && l1Local.serveSub !== sub) { l1Local.serveSub = sub; changed = true; }
  if (tab === 'gather' && sub && l1Local.gatherSub !== sub) { l1Local.gatherSub = sub; changed = true; }
  if (tab === 'mycare' && sub && l1Local.mycareSub !== sub) { l1Local.mycareSub = sub; changed = true; }
  if (!silent && (changed || forceNotify)) notify();
}

export function renderLayer1(container, tabId) {
  const tenant = getTenant();
  applyAccessPhysicsPrefs();
  recordSpaceVisitForReduction();
  const stopBarEl = typeof document !== 'undefined' && typeof document.getElementById === 'function' ? document.getElementById('activeStopBar') : null;
  if (stopBarEl && tabId !== 'home') stopBarEl.classList.remove('v3050-dedup-hidden');
  if (tabId === 'home') {
    renderHome(container, tenant);
    (() => {
      const pendingVisit = typeof window !== 'undefined' ? window._v3061PendingVisit : '';
      if (pendingVisit === 'friend-offer' && typeof container.querySelector === 'function' && !container.querySelector('#v3061-friend-offer-sheet')) {
        const wrap = el('div', { class: 'card card-spaced' });
        renderFriendOfferAcceptanceSheet(wrap, { onDone: () => { if (typeof window !== 'undefined') window._v3061PendingVisit = ''; wrap.remove(); } });
        if (container.firstChild && typeof container.insertBefore === 'function') container.insertBefore(wrap, container.firstChild);
        else if (typeof container.appendChild === 'function') container.appendChild(wrap);
      } else if (pendingVisit === 'connect' && typeof container.querySelector === 'function' && !container.querySelector('#v3050-connect-sheet')) {
        const wrap = el('div', { class: 'card card-spaced' });
        renderPewConnectCardSheet(wrap, { onDone: () => { if (typeof window !== 'undefined') window._v3061PendingVisit = ''; wrap.remove(); } });
        if (container.firstChild && typeof container.insertBefore === 'function') container.insertBefore(wrap, container.firstChild);
        else if (typeof container.appendChild === 'function') container.appendChild(wrap);
      }
      if (typeof container.querySelector === 'function' && !container.querySelector('#v3061-porch-unpack-strip')) {
        const qInput = container.querySelector('textarea, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"])');
        const uStrip = el('div', { class: 'v3061-porch-unpack-strip', id: 'v3061-porch-unpack-strip' });
        if (qInput) {
          qInput.addEventListener('input', () => {
            const cards = unpackMultiNeedLocally(qInput.value);
            clear(uStrip);
            if (cards.length >= 2) {
              uStrip.append(el('strong', { text: '✨ On-Device Multi-Need Match: ' }), el('span', { class: 'muted', text: cards.map(c => c.lane).join(' · ') }));
            }
          });
          if (qInput.parentNode && typeof qInput.parentNode.appendChild === 'function') qInput.parentNode.appendChild(uStrip);
          else container.appendChild(uStrip);
        } else if (typeof container.appendChild === 'function') {
          container.appendChild(uStrip);
        }
      }
    })();
    renderPorchSealAndCircadianStrip(container, {
      onOpenConnect: () => openMountedComponentSheet({ title: '30-Second Pew Connect Card', skipAutoTabs: true, hideDefaultDone: true, renderFn: b => renderPewConnectCardSheet(b, { onDone: () => closeShell() }) }),
      onOpenSunday: () => { l1Local.gatherSub = 'sunday'; setSpace('together'); }
    });
    renderPorchGrowthDoor(container, {
      onOpenHub: (opts = {}) => openMountedComponentSheet({
        title: getConfig().terminologyOverrides?.growthDoor || 'Next Steps & Growth',
        wideView: true,
        skipAutoTabs: true,
        hideDefaultDone: true,
        renderFn: b => renderNextStepsGrowthHub(b, {
          initialView: opts.view || null,
          initialBranch: opts.branch || null,
          onOpenSayThanks: () => openSayThanksSheet(),
          onOpenWalkingPartner: () => { l1Local.gatherSub = 'circles'; setSpace('together'); },
          onOpenPastorTalk: () => openCoreDoor('pastor')
        })
      })
    });
    if (typeof window !== 'undefined' && !window.__spliceHiringLeadWired) {
      window.__spliceHiringLeadWired = true;
      const openHiringPool = () => openSingleHouseholdDeckMicroSheet('business_hiring_leadership');
      window.addEventListener('splice:open-hiring-lead', openHiringPool);
      const checkHiringDeepLink = () => {
        try {
          const sp = new URLSearchParams(window.location.search || '');
          if (window.location.hash === '#hiring-lead' || sp.get('open') === 'hiring-lead') {
            setTimeout(openHiringPool, 180);
          }
        } catch {}
      };
      checkHiringDeepLink();
      window.addEventListener('hashchange', checkHiringDeepLink);
    }
    renderPorchMyHouseNudgeRibbon(container, { onOpenMyHouse: () => setTab('mycare') });
  }
  else if (tabId === 'serve') renderServe(container);
  else if (tabId === 'gather') renderGather(container);
  else renderMyCare(container);
}

export { COMMUNITY_BRIDGE_OPTIONS } from './l1-my-care.js';