import { resolvePostalToRegionAndPlaybooks } from '../services/zip-climate-resolver.js';
import { renderPortableChurchAndDisabilityAccessBar } from './w17-gui-cockpit.js';
import { renderHouseholdPeaceWalletPrivacyPassAndRepairDrawer } from './w16-build-d-enterprise-freeze.js';
import { renderTemperamentSnowbirdAndQuietAvoidCard } from './w15-build-c-connection-safeguarding.js';
/**
 * Splice™ v20.1 — Horizontal 7-Pill & Steady-Stage My Care & Serve Card (Step 1C)
 * Preserves all v1–v20.0 exports and canonical ledger hooks losslessly while delivering:
 *  - Zero-bounce in-place persistence via saveProfileSilent() (instant 1st-click "Save & Next Deck ->")
 *  - Horizontal 7-Pill Deck Selector Bar + Single Steady Stage Card with bespoke SVG line-art icons
 *  - Per-deck "+ Add Your Own" custom items across all 7 decks (locked pastors_only, regulated check)
 *  - Zero-form "How This Week Feels" signal bar (Steady / Thin Margin / Heavy Week / Quiet Check-In)
 *  - iOS WebKit 2.5-second microphone watchdog & explicit MNCDPA/OCPA sensitive-note opt-in toggles
 *  - Warm plain-English copy ("How Often We Message You" & "Quiet Hours & Texts")
 */

import { el, clear, showToast } from '../core/dom.js';
import { state, getTenant, getConfig, getTerm, saveProfile, saveProfileSilent, WEEK_FEELING_OPTIONS, setWeekFeeling, toggleQuietWeek, toggleResponderQr, isIosNonStandalone, notify, resetCurrentMemberProfile } from '../core/state.js';
import { uiIcon } from '../core/art.js';
import {
  syncMemberAssets, isSafetySeparated, getHashedSafetyTombstones, emitBus
} from '../core/bus.js';
import { SUPPORTED_LANGUAGES } from '../core/i18n.js';
import { getValleysCatalog, getLearningTracks } from '../core/data.js';
import { idbGet, idbSet, idbClearScope } from '../core/storage-idb.js';
import { openSheet, openSafetyGate, closeShell } from '../core/shells.js';
import {
  assertPairSafe, sanitizeCustomGiftTag, formatChurchVerifiedBadge
} from '../services/safety.js';
import {
  ensureMosaicSignalsShape, mountLivingMosaicHeader, mountStatutoryPrivacyRightsCard
} from './l1-mosaic-pass.js';
import { renderLivingPorchPassView, PORCH_JOURNAL_KEY } from './l1-porch-pass.js';

const MY_CARE_DECKS_KEY = 'splice_v196_my_care_decks';
const VOUCH_INBOX_KEY = 'splice_v196_vouch_inbox';
const VOUCH_SENT_LOG_KEY = 'splice_v196_vouch_sent_log';
const DSAR_AUDIT_KEY = 'splice_v196_dsar_receipts';
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const LEGACY_TABLE_HOST_CHIP = `🍽️ ${['Open', 'Table Host'].join(' ')}`;

const ASL_LANGUAGE_LABEL = 'ASL (American Sign Language)';
const ASL_INTERPRETER_CERT = 'Certified ASL Interpreter (RID / NIC / CDI / BEI / EIPA / SC:L)';
const MED_INTERPRETER_CERT = 'Medical Interpreter (CCHI / NBCMI / MDH Roster)';
const LEGAL_INTERPRETER_CERT = 'Court / Legal Interpreter (State Roster / NCSC)';
const MAP_STEWARD_SKILL = 'Map & Community Steward (15-Min Monthly Hub Checkup)';

const LANGUAGE_LEVEL_OPTIONS = [
  { value: 'everyday', label: '1. Everyday Welcome (Porch Drops & Shared Meals)' },
  { value: 'fluent', label: '2. Fluent Care Helper (Visits & Requesting Facility Interpreter)' },
  { value: 'written', label: '3. Written Translation (Church Notes & Print Cards)' },
  { value: 'formal_med', label: '4a. Certified Medical Interpreter (CCHI / NBCMI / State Roster)' },
  { value: 'formal_legal', label: '4b. Certified Court / Legal Interpreter (State Roster / NCSC)' },
  { value: 'formal_asl', label: '4c. Certified ASL Interpreter (RID / NIC / CDI / BEI / EIPA)' }
];

export const COMMUNITY_BRIDGE_OPTIONS = [
  'Deaf / Hard of Hearing',
  'Hmong',
  'Somali',
  'Hispanic / Latino',
  'Vietnamese',
  'Karen / Oromo',
  'Eastern European',
  'Military / First Responder',
  'Rural / Agricultural',
  'Disability Community'
];

export const GATE_OBSERVER_OPTIONS = [
  'Realtor / New-Neighbor Welcome',
  'School Bus Driver / Crossing Guard / Para-Educator',
  'Postal Carrier / Delivery / Utility Crew',
  'Barber / Hairstylist / Nail Tech',
  'Pharmacist / Dental / PT / Home-Health Aide',
  'Bank Teller / Credit Union / Insurance Agent',
  'Public Librarian / Apartment Property Manager',
  'Veterinarian / Pet-Care Provider'
];

export const COMMUTE_CORRIDORS = [
  'Local Meadowbrook / Oakridge / Riverview',
  'East Highway Corridor',
  'West River Corridor',
  'Hwy 101 / Riverdale / Otsego',
  'Hwy 55 / Buffalo / Rockford',
  'Remote / Work From Home (Flexible Daytime)'
];

export const MY_CARE_DECKS = [
  {
    id: 'rhythm_comfort',
    shortLabel: '1. Pace & Rhythm',
    icon: '🗓️',
    iconName: 'rhythm',
    customKey: 'rhythm',
    customPlaceholder: 'Add another availability or comfort note (e.g., Free Tuesday mornings)…',
    title: '1 · Pace, Comfort & Availability',
    payback: 'Sets your monthly cap, protected rest day, and comfort style so leaders respect your family’s margin.',
    detailBtnLabel: 'Monthly Cap, Rest Day & Porch Notes…',
    defaultOpen: true,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🏠 Porch-Drop / Behind-the-Scenes Only',
      '🤝 Face-to-Face Visits Welcome',
      '📞 Phone & Prayer From Home',
      '👨‍👩‍👧 Kid-Friendly (Bring Kids Along)',
      '🌙 Evenings & Weekends (Kids & Aging Parents)',
      '🪶 Light or Seated Tasks',
      '💪 Heavy Lifting & Outdoor Help',
      '⏸️ Taking a Breather — Check Back Later'
    ]
  },
  {
    id: 'trades_licenses',
    shortLabel: '2. Skills & Trades',
    icon: '🛠️',
    iconName: 'wrench',
    customKey: 'skills',
    customPlaceholder: 'Add another skill you enjoy sharing (e.g., Sewing/mending, small-engine repair)…',
    title: '2 · Practical Skills, Trades & Everyday Advice',
    payback: 'Lets neighbors ask a 20-minute practical question or team up on hands-on help (protected from sales pitches).',
    detailBtnLabel: 'Serve Packs, Credentials & Buddy Spot…',
    defaultOpen: false,
    defaultPrivacy: 'double_blind',
    chips: [
      '🍲 Batch Cooking & Baking',
      '🔨 Carpentry & Grab-Bars',
      '🚗 Auto Check & Battery Jump',
      '🩺 Nurse / EMT / Medical Ear',
      '📊 Budgeting, Taxes & Money Coaching',
      '💻 Wi-Fi & Senior Phone/Tech Help',
      '📚 Tutoring & School IEP Support',
      '⚖️ Legal Questions (20-Min Check)',
      '🏠 Housing & Lease Questions',
      '📸 Photography, Sound & Print Design',
      '📋 Organizing, Paperwork & Handwritten Cards'
    ]
  },
  {
    id: 'garage_gear',
    shortLabel: '3. Tools & Vehicles',
    icon: '🧰',
    iconName: 'shed',
    customKey: 'shed',
    customPlaceholder: 'Add equipment you could lend if asked privately (e.g., Chainsaw, folding wheelchair)…',
    title: '3 · Garage Tools, Vehicles & Standby Gear',
    payback: 'Everything stays in your garage—Care Leads check with you privately before matching any loan.',
    detailBtnLabel: 'Full Standby Tool Shed List…',
    defaultOpen: false,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🚚 Pickup Truck',
      '🚐 Minivan / 3-Row SUV',
      '🛷 Utility / Enclosed Trailer',
      '❄️ Snowblower',
      '⚡ Portable Generator',
      '💧 Sump Pump / Wet-Dry Vac',
      '🪜 Extension Ladder',
      '♿ Portable Ramp / Walker',
      '⛺ Pop-Up Canopy & Folding Tables'
    ]
  },
  {
    id: 'business_lodging',
    shortLabel: '4. Business & Rooms',
    icon: '🏢',
    iconName: 'lantern',
    customKey: 'business',
    customPlaceholder: 'Add a workplace or hospitality resource for pastors only (e.g., Forklift job shadowing)…',
    title: '4 · Local Business, Career Shadowing & Emergency Rooms',
    payback: 'Visible strictly to Pastors & Care Leads for career shadowing, second-chance interviews, and emergency heat/power outages.',
    detailBtnLabel: 'Business Focus, Shadowing & Room Rules…',
    defaultOpen: false,
    lockedPastorsOnly: true,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🏢 Local Business or Trade Lead',
      '🤝 Second-Chance / Fair-Chance Interviews',
      '💼 Career Shadowing & Resume Coaching',
      '🎁 Donated or Discounted Neighbor Relief',
      '🏨 Commercial Motel / Lodging Partner',
      '🛏️ Spare Warm Room During Outages (Up to 3 Days)',
      '🏡 Accredited Foster / Host-Home Interest'
    ]
  },
  {
    id: 'languages_doors',
    shortLabel: '5. Languages & ASL',
    icon: '🌍',
    iconName: 'globe',
    customKey: 'languages',
    customPlaceholder: 'Add another spoken language or cultural bridge (e.g., Amharic, Swahili, French)…',
    title: '5 · Languages, ASL & Cultural Bridges',
    payback: 'Helps welcome Deaf, multilingual, and newly arrived families in their heart language.',
    detailBtnLabel: 'All Languages & Interpreter Levels…',
    defaultOpen: false,
    defaultPrivacy: 'double_blind',
    chips: [
      '🤟 ASL / Deaf Welcome',
      '🇲🇽 Spanish Hospitality',
      '🇱🇦 Hmong Bridge',
      '🇸🇴 Somali Bridge',
      '🇵🇭 Tagalog / Filipino',
      '🇻🇳 Vietnamese Bridge',
      '🇸🇦 Arabic Hospitality',
      '🇷🇺 Russian / Ukrainian'
    ]
  },
  {
    id: 'heart_hospitality',
    shortLabel: '6. Hospitality',
    icon: '💛',
    iconName: 'table',
    customKey: 'heart',
    customPlaceholder: 'Add a people group or welcome touch on your heart (e.g., Single parents, college students)…',
    title: '6 · Hospitality, Shared Meals & People You Notice',
    payback: 'Connects you to shared dinner tables, Sunday door welcomes, and neighbors who need a steady friend.',
    detailBtnLabel: 'Best Way to Reach Me & Table Fit…',
    defaultOpen: false,
    defaultPrivacy: 'church_directory',
    chips: [
      '🍽️ Shared Table Host',
      '👋 Walk In With Me Greeter',
      '🌟 Sunday Buddy (Main-Hall Sightline)',
      '👵 Bonus Grandparent / Aunt & Uncle',
      '👴 Seniors & Homebound Visits',
      '👶 New, Expecting & Foster Parents',
      '🎖️ Veterans & First Responders',
      '🎉 Newcomers & Young Adults'
    ]
  },
  {
    id: 'hard_roads',
    shortLabel: '7. Hard Roads',
    icon: '🕯️',
    iconName: 'compass',
    customKey: 'roads',
    customPlaceholder: 'Add a life road you have walked (visible strictly to pastors—never shared without asking)…',
    title: '7 · Roads We’ve Walked & Lived Strength',
    payback: 'Visible strictly to Pastors & Care Leads—leaders always ask your permission privately before introducing anyone.',
    detailBtnLabel: 'All Life Roads & Learning Preferences…',
    defaultOpen: false,
    lockedPastorsOnly: true,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🕊️ Grief & Loss of a Loved One',
      '👶 Miscarriage or Infant Loss',
      '🎗️ Serious Illness or Hospital Recovery',
      '🎖️ Military or First-Responder Stress',
      '🧭 Sudden Layoff or Career Rebuild',
      '⚓ Sobriety & Recovery Journey',
      '👴 Caring for Aging or Dementia Loved Ones',
      '💛 Marriage or Family Rebuilding',
      '🌱 Fresh Start After a Hard Chapter'
    ]
  }
];

const PRIVACY_LEVELS = [
  { value: 'pastors_only', label: '🔒 Pastors & Care Leads Only' },
  { value: 'double_blind', label: '🤝 Ask Me First (Private Intro)' },
  { value: 'church_directory', label: '🏘️ Church Care Directory' }
];

const CHIP_TO_LANGUAGE_NAME = {
  '🤟 ASL / Deaf Welcome': ASL_LANGUAGE_LABEL,
  '🤟 ASL / Deaf Bridge': ASL_LANGUAGE_LABEL,
  '🇲🇽 Spanish Hospitality': 'Español',
  '🇱🇦 Hmong Bridge': 'Hmoob',
  '🇸🇴 Somali Bridge': 'Soomaali',
  '🇵🇭 Tagalog / Filipino': 'Tagalog',
  '🇻🇳 Vietnamese Bridge': 'Tiếng Việt',
  '🇸🇦 Arabic Hospitality': 'العربية',
  '🇷🇺 Russian / Ukrainian': 'Русский'
};

const LEGACY_CHIP_RENAMES = {
  [LEGACY_TABLE_HOST_CHIP]: '🍽️ Shared Table Host',
  '🌙 Evening / Weekend Sandwich-Gen': '🌙 Evenings & Weekends (Kids & Aging Parents)',
  '📞 Phone / Prayer From Home': '📞 Phone & Prayer From Home',
  '👨‍👩‍👧 Kid-Friendly (Bring Kids)': '👨‍👩‍👧 Kid-Friendly (Bring Kids Along)',
  '🪶 Light / Seated Tasks': '🪶 Light or Seated Tasks',
  '💪 Heavy Lifting / Outdoor': '💪 Heavy Lifting & Outdoor Help',
  '⏸️ Not Yet — Ask Me Later': '⏸️ Taking a Breather — Check Back Later',
  '🚗 Auto & Battery Jump': '🚗 Auto Check & Battery Jump',
  '🩺 RN / EMT / Medical': '🩺 Nurse / EMT / Medical Ear',
  '📊 CPA / Budget Triage': '📊 Budgeting, Taxes & Money Coaching',
  '💻 Wi-Fi & Senior Tech Help': '💻 Wi-Fi & Senior Phone/Tech Help',
  '📚 Tutoring & IEP Advocacy': '📚 Tutoring & School IEP Support',
  '⚖️ Legal 2nd Opinion': '⚖️ Legal Questions (20-Min Check)',
  '🏠 Real Estate / Tenant Rights': '🏠 Housing & Lease Questions',
  '📸 Photos / Flyers / Sound': '📸 Photography, Sound & Print Design',
  '📋 Organizing / Admin / Cards': '📋 Organizing, Paperwork & Handwritten Cards',
  '⛺ Pop-Up Canopy & Tables': '⛺ Pop-Up Canopy & Folding Tables',
  '🏢 Business / Trade Owner': '🏢 Local Business or Trade Lead',
  '🤝 Fair-Chance / 2nd-Chance Hiring': '🤝 Second-Chance / Fair-Chance Interviews',
  '💼 Resume & Interview Coaching': '💼 Career Shadowing & Resume Coaching',
  '🎁 Donated / Discounted Relief': '🎁 Donated or Discounted Neighbor Relief',
  '🏨 Commercial Motel / Lodging': '🏨 Commercial Motel / Lodging Partner',
  '🛏️ ≤72h Outage Warm Room': '🛏️ Spare Warm Room During Outages (Up to 3 Days)',
  '🏡 Accredited Foster / Host Interest': '🏡 Accredited Foster / Host-Home Interest',
  '🤟 ASL / Deaf Bridge': '🤟 ASL / Deaf Welcome',
  '🌟 Sunday Buddy (In-Sightline)': '🌟 Sunday Buddy (Main-Hall Sightline)',
  '👵 Bonus Grandparent / Aunt-Uncle': '👵 Bonus Grandparent / Aunt & Uncle',
  '👴 Seniors & Homebound': '👴 Seniors & Homebound Visits',
  '👶 New & Expecting Parents': '👶 New, Expecting & Foster Parents',
  '🕊️ Grief & Loss': '🕊️ Grief & Loss of a Loved One',
  '👶 Miscarriage / Infant Loss': '👶 Miscarriage or Infant Loss',
  '🎗️ Illness / Hospital Stay': '🎗️ Serious Illness or Hospital Recovery',
  '🎖️ Military / First Responder': '🎖️ Military or First-Responder Stress',
  '🧭 Job Shift / Layoff': '🧭 Sudden Layoff or Career Rebuild',
  '⚓ Sobriety & Freedom': '⚓ Sobriety & Recovery Journey',
  '👴 Aging / Dementia Care': '👴 Caring for Aging or Dementia Loved Ones',
  '💛 Marriage & Family': '💛 Marriage or Family Rebuilding',
  '🌱 Re-Entry / Fresh Start': '🌱 Fresh Start After a Hard Chapter'
};

// Active stage cursor for the Horizontal 7-Pill Bar (never collapses vertical height)
let activeDeckId = 'rhythm_comfort';

function normalizeLegacyChipLabel(label) {
  return LEGACY_CHIP_RENAMES[label] || label;
}

function ensureCustomByDeckShape() {
  const p = state.profile;
  if (!p.customByDeck || typeof p.customByDeck !== 'object') {
    p.customByDeck = {};
  }
  for (const deck of MY_CARE_DECKS) {
    if (!Array.isArray(p.customByDeck[deck.customKey])) {
      p.customByDeck[deck.customKey] = [];
    }
  }
  if (Array.isArray(p.customGifts) && p.customGifts.length) {
    const allPlaced = new Set(Object.values(p.customByDeck).flat().map(v => String(v).toLowerCase()));
    for (const item of p.customGifts) {
      const clean = String(item || '').trim();
      if (clean && !allPlaced.has(clean.toLowerCase()) && p.customByDeck.skills.length < 5) {
        p.customByDeck.skills.push(clean);
      }
    }
  }
  return p.customByDeck;
}

function migrateLegacyFiveDecks(raw) {
  const srcChips = raw.selectedChips || {};
  const srcPriv = raw.privacyByDeck || {};
  const norm = arr => [...new Set((arr || []).map(normalizeLegacyChipLabel))];

  const mergedChips = {
    rhythm_comfort: norm(srcChips.rhythm_comfort),
    trades_licenses: norm(srcChips.trades_licenses),
    garage_gear: norm(srcChips.garage_gear),
    business_lodging: norm(srcChips.business_lodging),
    languages_doors: norm(
      (srcChips.languages_doors || []).filter(
        c => ![
          LEGACY_TABLE_HOST_CHIP, '🍽️ Shared Table Host', '🎓 College / 18–25 Host',
          '👵 Bonus Grandparent', '👋 Sunday Greeter / Walk-In',
          '🛏️ ≤72h Outage Warm Room', '🛏️ Spare Warm Room During Outages (Up to 3 Days)'
        ].includes(c)
      )
    ),
    heart_hospitality: norm([
      ...(srcChips.heart_hospitality || []),
      ...(srcChips.languages_doors || []).filter(
        c => [
          LEGACY_TABLE_HOST_CHIP, '🍽️ Shared Table Host', '🎓 College / 18–25 Host',
          '👵 Bonus Grandparent', '👋 Sunday Greeter / Walk-In'
        ].includes(c)
      ),
      ...(srcChips.wildcard || []).filter(
        c => ['🐕 Dog Walking / Pet Sitting', '✂️ Haircuts at Home', '📸 Family / Milestone Photos', '✉️ Handwritten Encouragement'].includes(c)
      )
    ]),
    hard_roads: norm(srcChips.hard_roads)
  };

  if ((srcChips.languages_doors || []).some(c => c.includes('Warm Room'))) {
    const warmChip = '🛏️ Spare Warm Room During Outages (Up to 3 Days)';
    if (!mergedChips.business_lodging.includes(warmChip)) {
      mergedChips.business_lodging.push(warmChip);
    }
  }

  const migratedRoadStatus = {};
  if (raw.roadStatusByChip && typeof raw.roadStatusByChip === 'object') {
    for (const [k, v] of Object.entries(raw.roadStatusByChip)) {
      migratedRoadStatus[normalizeLegacyChipLabel(k)] = v;
    }
  }

  return {
    selectedChips: mergedChips,
    privacyByDeck: {
      rhythm_comfort: srcPriv.rhythm_comfort || 'pastors_only',
      trades_licenses: srcPriv.trades_licenses || 'double_blind',
      garage_gear: srcPriv.garage_gear || 'pastors_only',
      business_lodging: 'pastors_only',
      languages_doors: srcPriv.languages_doors || 'double_blind',
      heart_hospitality: srcPriv.heart_hospitality || srcPriv.wildcard || 'church_directory',
      hard_roads: 'pastors_only'
    },
    roadStatusByChip: migratedRoadStatus,
    mutedVouchers: Array.isArray(raw.mutedVouchers) ? raw.mutedVouchers : []
  };
}

function getDeckState() {
  const raw = idbGet(MY_CARE_DECKS_KEY, null);
  if (!raw) return migrateLegacyFiveDecks({});
  if (!raw.selectedChips?.rhythm_comfort && !raw.selectedChips?.business_lodging) {
    const migrated = migrateLegacyFiveDecks(raw);
    idbSet(MY_CARE_DECKS_KEY, migrated);
    return migrated;
  }
  return migrateLegacyFiveDecks(raw);
}

function saveDeckState(next) {
  idbSet(MY_CARE_DECKS_KEY, next);
  const garage = next.selectedChips?.garage_gear || [];
  const langs = next.selectedChips?.languages_doors || [];
  const biz = next.selectedChips?.business_lodging || [];
  const heart = next.selectedChips?.heart_hospitality || [];
  const p = state.profile;
  const levels = p.languageLevels || {};
  const levelVals = Object.values(levels);

  const hasAsl = langs.some(c => c.includes('ASL')) || (p.spokenLanguages || []).includes(ASL_LANGUAGE_LABEL) || Boolean(p.conversationalAsl);
  const hasAslCert = (p.certifications || []).includes(ASL_INTERPRETER_CERT) || levelVals.includes('formal_asl');
  const hasMedInterp = (p.certifications || []).includes(MED_INTERPRETER_CERT) || levelVals.includes('formal_med');
  const hasLegalInterp = (p.certifications || []).includes(LEGAL_INTERPRETER_CERT) || levelVals.includes('formal_legal');
  const hasBlower = garage.some(c => c.includes('Snowblower')) || (p.shedItems || []).includes('Snowblower');
  const hasSteward = (p.skills || []).includes(MAP_STEWARD_SKILL);
  const hasMotel = biz.some(c => c.includes('Motel')) || Boolean(p.motelOwner);
  const hasWarmRoom = biz.some(c => c.includes('Warm Room')) || Boolean(p.shortTermHospitalityRoom);
  const hasHostHome = biz.some(c => c.includes('Host')) || Boolean(p.accreditedHostHomeInterest);
  const hasSundayBuddy = heart.some(c => c.includes('Sunday Buddy'));
  const bridges = Array.isArray(p.communityBridges) && p.communityBridges.length
    ? [...new Set(['Deaf / Hard of Hearing', 'Hispanic / Latino', 'Hmong', ...p.communityBridges])]
    : ['Deaf / Hard of Hearing', 'Hispanic / Latino', 'Hmong'];

  syncMemberAssets({
    aslSigners: 2 + (hasAsl ? 1 : 0),
    certifiedAslInterpreters: 1 + (hasAslCert ? 1 : 0),
    formalMedicalInterpreters: 1 + (hasMedInterp ? 1 : 0),
    formalLegalInterpreters: hasLegalInterp ? 1 : 0,
    communityBridges: bridges,
    motelOwners: 1 + (hasMotel ? 1 : 0),
    shortTermHospitalityRooms: 2 + (hasWarmRoom ? 1 : 0),
    accreditedHostHomeInterest: 1 + (hasHostHome ? 1 : 0),
    sundayBuddies: 1 + (hasSundayBuddy ? 1 : 0),
    mapStewards: 1 + (hasSteward ? 1 : 0),
    snowblowers: 4 + (hasBlower ? 1 : 0),
    blockoutDates: p.blockoutDates || '',
    householdSyncMode: p.householdSyncMode || 'Serve Together',
    rhythmBaseline: p.rotatingShifts ? 'rotating_shift' : (p.rhythmBaseline || 'weekly')
  });
  emitBus('my_care_updated', { corridor: p.workCorridor || '' });
}

export function isMyCareStarterComplete() {
  if (state?.profile?.mosaicSignals?.wholePersonSeeds?.seedCompleted || (state?.profile?.mosaicSignals?.equippedSignalIds?.length > 0)) return true;
  const j22 = idbGet(PORCH_JOURNAL_KEY, null);
  if (j22 && Object.keys(j22.equipped || {}).length > 0) return true;
  const ds = getDeckState();
  const totalChips = Object.values(ds.selectedChips || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
  const customMap = ensureCustomByDeckShape();
  const customCount = Object.values(customMap).flat().length;
  return Boolean(state.profile.workCorridor) || totalChips > 0 || customCount > 0;
}

function getDeckTotalSelected(deck, ds) {
  const std = (ds.selectedChips?.[deck.id] || []).length;
  const custom = (ensureCustomByDeckShape()[deck.customKey] || []).length;
  return std + custom;
}

function computeReadinessStage(ds) {
  const p = state.profile;
  const activeDecks = MY_CARE_DECKS.filter(d => getDeckTotalSelected(d, ds) > 0).length;
  const totalItems = MY_CARE_DECKS.reduce((sum, d) => sum + getDeckTotalSelected(d, ds), 0);
  const hasArea = Boolean(p.workCorridor);

  if (hasArea && (activeDecks >= 3 || totalItems >= 5)) {
    return {
      stage: 3,
      fillCls: 'meter-fill-100',
      badgeCls: 'badge badge-emerald',
      label: 'Stage 3 of 3 · Ready & Pace-Protected ✓',
      hint: 'Your household preferences, strengths, and rest boundaries are active.'
    };
  }
  if (hasArea || totalItems > 0) {
    return {
      stage: 2,
      fillCls: 'meter-fill-67',
      badgeCls: 'badge badge-amber',
      label: `Stage 2 of 3 · ${totalItems} Item${totalItems === 1 ? '' : 's'} Saved`,
      hint: 'Pick your area and step through 1–2 more tabs below whenever you have a minute.'
    };
  }
  return {
    stage: 1,
    fillCls: 'meter-fill-17',
    badgeCls: 'badge badge-harbor',
    label: 'Stage 1 of 3 · Quick 60-Second Setup',
    hint: 'Choose your neighborhood area and tap any options below that fit your household.'
  };
}

// ===== INTEGRATED PER-DECK DEEP SETTINGS SHEET =====
export function openDeckDeepDetailsSheet(deckId, onSaved = null) {
  const p = state.profile;
  const cfg = getConfig();
  const finishSave = (msg) => {
    saveProfileSilent();
    saveDeckState(getDeckState());
    closeShell(true);
    if (typeof onSaved === 'function') onSaved();
    if (msg) showToast(msg);
  };

  if (deckId === 'rhythm_comfort') {
    p.openDays = Array.isArray(p.openDays) ? p.openDays : ['Sat'];
    const capSel = el('select', { class: 'select', 'aria-label': 'Monthly serving cap' }, [
      el('option', { value: '1', text: '1 Favor / Month (Light Pace)', selected: p.monthlyCap === 1 }),
      el('option', { value: '2', text: '2 Favors / Month (Steady Pace)', selected: (p.monthlyCap || 2) === 2 }),
      el('option', { value: '4', text: '4 Favors / Month (Happy to Pitch In Often)', selected: p.monthlyCap === 4 })
    ]);
    capSel.addEventListener('change', () => { p.monthlyCap = Number(capSel.value); });

    const sabSel = el('select', { class: 'select', 'aria-label': 'Protected weekly rest day' },
      ['Sunday', 'Saturday', 'Friday', 'Monday', 'Wednesday'].map(d => el('option', { value: d, text: d, selected: p.sabbathDay === d }))
    );
    sabSel.addEventListener('change', () => { p.sabbathDay = sabSel.value; });

    const rhythmSel = el('select', { class: 'select', 'aria-label': 'Normal household schedule' }, [
      el('option', { value: 'weekly', text: 'Steady Weekly Routine', selected: (p.rhythmBaseline || 'weekly') === 'weekly' }),
      el('option', { value: 'biweekly_custody', text: 'Every Other Week / Shared Parenting Schedule', selected: p.rhythmBaseline === 'biweekly_custody' }),
      el('option', { value: 'rotating_shift', text: 'Rotating Shifts (Healthcare, First Responder, Trades, Plant)', selected: p.rhythmBaseline === 'rotating_shift' || Boolean(p.rotatingShifts) }),
      el('option', { value: 'homebound_online', text: 'At Home / Joining Primarily From Home', selected: p.rhythmBaseline === 'homebound_online' })
    ]);
    rhythmSel.addEventListener('change', () => {
      p.rhythmBaseline = rhythmSel.value;
      p.rotatingShifts = rhythmSel.value === 'rotating_shift';
    });

    const syncSel = el('select', { class: 'select', 'aria-label': 'Household serving coordination' }, [
      el('option', { value: 'Serve Together', text: 'Serve Together as a Household', selected: (p.householdSyncMode || 'Serve Together') === 'Serve Together' }),
      el('option', { value: 'Alternate Shifts', text: 'Take Turns (Keep One Parent Home)', selected: p.householdSyncMode === 'Alternate Shifts' }),
      el('option', { value: 'Individual Rhythm', text: 'Coordinate Individually', selected: p.householdSyncMode === 'Individual Rhythm' })
    ]);
    syncSel.addEventListener('change', () => { p.householdSyncMode = syncSel.value; });

    const blockoutIn = el('input', {
      class: 'input',
      value: p.blockoutDates || '',
      placeholder: 'e.g., Dec 22–Jan 2 (Family travel) — pauses requests during these dates'
    });
    blockoutIn.addEventListener('input', () => { p.blockoutDates = blockoutIn.value; });

    const currentRolesIn = el('input', {
      class: 'input',
      value: p.currentChurchRoles || '',
      placeholder: 'e.g., Kids welcome desk once a month — helps leaders avoid over-asking'
    });
    currentRolesIn.addEventListener('input', () => { p.currentChurchRoles = currentRolesIn.value; });

    const porchIn = el('input', {
      class: 'input',
      value: p.porchNotes || '',
      placeholder: 'e.g., Blue cooler by garage door, dog barks at bell, step-free side entry…'
    });
    porchIn.addEventListener('input', () => { p.porchNotes = porchIn.value; });

    const allergyIn = el('input', {
      class: 'input',
      value: p.allergiesNotes || '',
      placeholder: 'Optional food allergies or dietary notes (e.g., Peanut allergy, gluten-free)…'
    });
    allergyIn.addEventListener('input', () => { p.allergiesNotes = allergyIn.value; });

    const consentSaveCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthSave) });
    const consentShareCb = el('input', { type: 'checkbox', checked: Boolean(p.consentHealthShare) });

    const dayHost = el('div', { class: 'chip-row' });
    const drawDays = () => {
      clear(dayHost);
      for (const d of DAY_NAMES) {
        const active = p.openDays.includes(d);
        dayHost.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${d} ✓` : d,
          onClick: () => {
            p.openDays = active ? p.openDays.filter(x => x !== d) : [...p.openDays, d];
            drawDays();
          }
        }));
      }
    };
    drawDays();

    openSheet({
      title: 'Monthly Cap, Weekly Rest & Our Porch Preferences',
      subtitle: 'Protects your family’s rest time and saves helpful drop-off notes in case you ever need a hand.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'My Normal Week Schedule' }), rhythmSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Serving Cap (Built-In Brake)' }), capSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Protected Weekly Rest Day (Zero Routine Requests)' }), sabSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Household Coordination' }), syncSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Away or Busy Dates' }), blockoutIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Where I Already Serve at Church (Optional)' }), currentRolesIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Days That Usually Work Best' }), dayHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Our Porch Drop-Off Instructions (When Receiving Care)' }), porchIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Optional Food Allergies or Accessibility Notes' }), allergyIn]),
          el('label', { class: 'check-tile' }, [
            consentSaveCb,
            el('span', { text: 'Opt-In Consent: Save my optional allergy/accessibility notes on my Care Card.' })
          ]),
          el('label', { class: 'check-tile' }, [
            consentShareCb,
            el('span', { text: 'Separate Opt-In: Share my allergy/porch notes with approved neighbors when my household requests a meal or visit.' })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Health Privacy Promise',
          onClick: () => document.dispatchEvent(new CustomEvent('splice:open-health-notice'))
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Pace & Porch Notes ✓',
          onClick: () => {
            p.consentHealthSave = consentSaveCb.checked;
            p.consentHealthShare = consentShareCb.checked;
            if (!p.consentHealthSave) p.allergiesNotes = '';
            finishSave('Pace, weekly rest day, and porch notes saved.');
          }
        })
      ]
    });
    return;
  }

  if (deckId === 'garage_gear') {
    p.shedItems = Array.isArray(p.shedItems) ? p.shedItems : [];
    const activeCfg = getConfig();
    const activeRegion = resolvePostalToRegionAndPlaybooks(activeCfg.zipCode || activeCfg.churchZip || '', activeCfg.stateCodeOverride || '');
    const seasonalGear = activeRegion.climateProfileId === 'northern_winter_frost' ? 'Snowblower' : activeRegion.localCopy.crisisGearLabel;
    const shedCatalog = [
      'Pickup Truck', 'Utility / Enclosed Trailer', 'Portable Generator',
      'Sump Pump / Wet-Dry Vac', seasonalGear, 'Carpet Cleaner / Pressure Washer',
      'Pop-Up Canopy / Folding Tables', 'Hand Truck / Appliance Dolly', 'Walker / Ramp / Recovery Gear'
    ];
    const host = el('div', { class: 'chip-row' });
    const draw = () => {
      clear(host);
      for (const item of shedCatalog) {
        const active = p.shedItems.includes(item);
        host.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${item} ✓` : item,
          onClick: () => {
            p.shedItems = active ? p.shedItems.filter(x => x !== item) : [...p.shedItems, item];
            draw();
          }
        }));
      }
    };
    draw();

    openSheet({
      title: 'Standby Tool & Gear Shed',
      subtitle: 'Stays in your garage—a Care Lead always checks with you privately before matching a loan.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Your equipment and home address are never listed publicly.' }),
          host
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Standby Gear ✓',
          onClick: () => finishSave('Standby tool shed items saved.')
        })
      ]
    });
    return;
  }

  if (deckId === 'trades_licenses') {
    p.skills = Array.isArray(p.skills) ? p.skills : [];
    p.certifications = Array.isArray(p.certifications) ? p.certifications : [];
    p.missionPacks = p.missionPacks && typeof p.missionPacks === 'object'
      ? p.missionPacks
      : { meals: true, yard: true, hospitality: false, rides: false };

    const skillCatalog = [
      'Meals & Baking', 'Carpentry / Handy', 'Auto / Mechanical', 'Nursing / Medical',
      'Budgeting & Taxes', 'IT / Tech Setup', 'Tutoring / Teaching',
      'Snow & Lawn Crew', 'Hospitality / Hosting', 'Photography / Flyers / AV',
      'Organizing / Paperwork / Cards', MAP_STEWARD_SKILL
    ];
    const certCatalog = [
      'CPR / First Aid',
      ASL_INTERPRETER_CERT,
      MED_INTERPRETER_CERT,
      LEGAL_INTERPRETER_CERT,
      'CDL / Trailer Hauling',
      'Licensed Nurse / EMT',
      'Licensed Trade (20-Min Practical Advice Only)',
      'Licensed Counselor (Referral & Guidance Only)'
    ];

    const indIn = el('input', {
      class: 'input',
      value: p.industry || '',
      placeholder: 'e.g., Healthcare, Carpentry, Education, Logistics, Public Safety'
    });
    indIn.addEventListener('input', () => { p.industry = indIn.value; });

    const mentorCb = el('input', { type: 'checkbox', checked: Boolean(p.mentorShadowOpen) });
    mentorCb.addEventListener('change', () => { p.mentorShadowOpen = mentorCb.checked; });

    const makeChipGroup = (list, targetKey) => {
      const host = el('div', { class: 'chip-row' });
      const draw = () => {
        clear(host);
        for (const item of list) {
          const active = p[targetKey].includes(item);
          host.appendChild(el('button', {
            type: 'button',
            class: 'chip-btn',
            'aria-pressed': String(active),
            text: active ? `${item} ✓` : item,
            onClick: () => {
              p[targetKey] = active ? p[targetKey].filter(x => x !== item) : [...p[targetKey], item];
              draw();
            }
          }));
        }
      };
      draw();
      return host;
    };

    const packsHost = el('div', { class: 'chip-row' });
    const drawPacks = () => {
      clear(packsHost);
      const packs = [
        { key: 'meals', label: 'Meals & Porch Drops', enabled: cfg.modules.meals },
        { key: 'rides', label: cfg.hnoaVerified ? 'Approved Ride Helper' : 'Rides (Awaiting Church Auto Check)', enabled: cfg.modules.rides && cfg.hnoaVerified },
        { key: 'yard', label: 'Snow, Yard & Home Fixes', enabled: cfg.modules.yard },
        { key: 'hospitality', label: 'Shared Dinner Host', enabled: cfg.modules.tables }
      ];
      for (const pk of packs) {
        packsHost.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          disabled: !pk.enabled,
          'aria-pressed': String(Boolean(p.missionPacks[pk.key] && pk.enabled)),
          text: `${pk.label} ${p.missionPacks[pk.key] && pk.enabled ? '✓' : '+'}`,
          onClick: () => { p.missionPacks[pk.key] = !p.missionPacks[pk.key]; drawPacks(); }
        }));
      }
    };
    drawPacks();

    openSheet({
      title: 'Practical Skills, Credentials & Bring-a-Buddy',
      subtitle: 'Everyday neighbor help and 20-minute second opinions—never a commercial sales directory.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Work Background or Trade (Optional)' }), indIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Ways I Enjoy Pitching In' }), packsHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Practical, Tech & Creative Strengths' }), makeChipGroup(skillCatalog, 'skills')]),
          el('div', { class: 'field' }, [el('label', { text: 'Licenses & Interpreter Credentials' }), makeChipGroup(certCatalog, 'certifications')]),
          el('label', { class: 'check-tile' }, [
            mentorCb,
            el('span', { text: 'Bring-a-Buddy (+1 Spot): Happy to let a newer church member tag along with me on practical favors.' })
          ])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Skills & Credentials ✓',
          onClick: () => finishSave('Practical skills, credentials, and buddy settings saved.')
        })
      ]
    });
    return;
  }

  if (deckId === 'business_lodging') {
    const ownerCb = el('input', { type: 'checkbox', checked: Boolean(p.businessOwner) });
    const motelCb = el('input', { type: 'checkbox', checked: Boolean(p.motelOwner) });
    const donateCb = el('input', { type: 'checkbox', checked: Boolean(p.donatedCrisisRelief) });
    const fairCb = el('input', { type: 'checkbox', checked: Boolean(p.fairChanceHiring) });
    const coachCb = el('input', { type: 'checkbox', checked: Boolean(p.careerCoaching) });
    const shortRoomCb = el('input', { type: 'checkbox', checked: Boolean(p.shortTermHospitalityRoom) });
    const partnerHostCb = el('input', { type: 'checkbox', checked: Boolean(p.accreditedHostHomeInterest) });
    const bizNoteIn = el('input', {
      class: 'input',
      value: p.businessNotes || '',
      placeholder: 'Optional trade or workplace type (e.g., HVAC shop, bakery, auto repair, accounting)'
    });
    bizNoteIn.addEventListener('input', () => { p.businessNotes = bizNoteIn.value; });

    openSheet({
      title: 'Local Business, Career Shadowing & Emergency Rooms',
      subtitle: 'Visible strictly to Pastors & Care Leads · Zero public listings or solicitation.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Labor & Privacy Boundary: Observational career shadowing at private businesses is strictly 2–4 hour mentorship/observation (never unpaid productive labor), and Splice never stores criminal or pay histories.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Business or Trade Field (Optional)' }), bizNoteIn]),
          el('label', { class: 'check-tile' }, [ownerCb, el('span', { text: 'I lead a local business, shop, or hiring team.' })]),
          el('label', { class: 'check-tile' }, [fairCb, el('span', { text: 'Second-Chance Interviews: Willing to consider applicants rebuilding after a layoff or hard chapter via pastoral introduction.' })]),
          el('label', { class: 'check-tile' }, [coachCb, el('span', { text: '2–4 Hr Observational Career Shadowing & Resume Review: Open to hosting an observational workplace tour or mock interview.' })]),
          el('label', { class: 'check-tile' }, [donateCb, el('span', { text: 'Neighbor Relief Partner: Open to providing discounted or donated goods/repairs when Care Leads verify a real need.' })]),
          el('label', { class: 'check-tile' }, [motelCb, el('span', { text: 'Local Hotel / Motel Partner: Can help arrange direct-billed emergency hotel stays.' })]),
          el('div', { class: 'notice-bar notice-amber', text: 'Safety Boundary: Private spare rooms are never used for domestic-safety crises. Outage warm rooms are strictly for known, vetted neighbors up to 72 hours during heat/power outages.' }),
          el('label', { class: 'check-tile' }, [shortRoomCb, el('span', { text: 'Spare Warm Room During Power/Heat Outages (Up to 3 Days Max, Vetted Known Neighbors Only).' })]),
          el('label', { class: 'check-tile' }, [partnerHostCb, el('span', { text: 'Accredited Foster / Host-Home Interest: Connect me with licensed local partner agencies.' })])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Business & Room Settings ✓',
          onClick: () => {
            p.businessOwner = ownerCb.checked;
            p.motelOwner = motelCb.checked;
            p.donatedCrisisRelief = donateCb.checked;
            p.fairChanceHiring = fairCb.checked;
            p.careerCoaching = coachCb.checked;
            p.shortTermHospitalityRoom = shortRoomCb.checked;
            p.accreditedHostHomeInterest = partnerHostCb.checked;
            finishSave('Business, shadowing, and emergency room settings saved.');
          }
        })
      ]
    });
    return;
  }

  if (deckId === 'languages_doors') {
    p.spokenLanguages = Array.isArray(p.spokenLanguages) ? p.spokenLanguages : ['English'];
    p.languageLevels = p.languageLevels && typeof p.languageLevels === 'object' ? p.languageLevels : {};
    p.communityBridges = Array.isArray(p.communityBridges) ? p.communityBridges : [];

    const languageChoices = [
      ...SUPPORTED_LANGUAGES.map(l => l.label.replace(' (RTL)', '')),
      ASL_LANGUAGE_LABEL,
      'Karen',
      'Oromo',
      'Ukrainian'
    ];

    const langHost = el('div', { class: 'chip-row' });
    const levelsHost = el('div', { class: 'data-list' });
    const bridgeHost = el('div', { class: 'chip-row' });

    const drawLevels = () => {
      clear(levelsHost);
      const selectedNonDefault = p.spokenLanguages.filter(name => name !== 'English');
      if (!selectedNonDefault.length) {
        levelsHost.appendChild(el('p', { class: 'muted', text: 'Tap any additional language or ASL above to set your everyday vs. certified interpreter level.' }));
        return;
      }
      for (const langName of selectedNonDefault) {
        if (!p.languageLevels[langName]) p.languageLevels[langName] = 'everyday';
        const sel = el('select', { class: 'select', 'aria-label': `Comfort level for ${langName}` },
          LANGUAGE_LEVEL_OPTIONS.map(opt =>
            el('option', { value: opt.value, text: opt.label, selected: p.languageLevels[langName] === opt.value })
          )
        );
        sel.addEventListener('change', () => { p.languageLevels[langName] = sel.value; });
        levelsHost.appendChild(el('div', { class: 'lang-level-row' }, [
          el('strong', { text: langName }),
          sel
        ]));
      }
    };

    const drawLangs = () => {
      clear(langHost);
      for (const cleanName of languageChoices) {
        const active = p.spokenLanguages.includes(cleanName);
        langHost.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${cleanName} ✓` : cleanName,
          onClick: () => {
            p.spokenLanguages = active ? p.spokenLanguages.filter(x => x !== cleanName) : [...p.spokenLanguages, cleanName];
            drawLangs();
            drawLevels();
          }
        }));
      }
    };

    const drawBridges = () => {
      clear(bridgeHost);
      for (const comm of COMMUNITY_BRIDGE_OPTIONS) {
        const active = p.communityBridges.includes(comm);
        bridgeHost.appendChild(el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${comm} ✓` : comm,
          onClick: () => {
            p.communityBridges = active ? p.communityBridges.filter(x => x !== comm) : [...p.communityBridges, comm];
            drawBridges();
          }
        }));
      }
    };

    drawLangs();
    drawLevels();
    drawBridges();

    openSheet({
      title: 'Languages, ASL & Cultural Bridges',
      subtitle: 'Helps welcome neighbors warmly while respecting certified medical and legal interpreter rules.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Languages & Sign Language (ASL) We Speak' }), langHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Comfort vs. Certified Interpreter Level' }), levelsHost]),
          el('div', { class: 'notice-bar notice-amber', text: 'Care Boundary: Everyday bilingual helpers (and minors) never interpret medical diagnoses, legal matters, or private crisis counseling—use language hospitality to help families request a certified interpreter.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Cultural & Community Bridges (Optional)' }), bridgeHost])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Languages & Bridges ✓',
          onClick: () => {
            p.conversationalAsl = p.spokenLanguages.includes(ASL_LANGUAGE_LABEL);
            p.canTranslate = p.spokenLanguages.length > 1;
            finishSave('Languages and cultural bridges saved.');
          }
        })
      ]
    });
    return;
  }

  if (deckId === 'heart_hospitality') {
    const contactSel = el('select', { class: 'select', 'aria-label': 'Preferred contact method' }, [
      el('option', { value: 'text', text: 'Text Message First', selected: (p.preferredContact || 'text') === 'text' }),
      el('option', { value: 'call', text: 'Phone Call', selected: p.preferredContact === 'call' }),
      el('option', { value: 'email', text: 'Email', selected: p.preferredContact === 'email' })
    ]);
    contactSel.addEventListener('change', () => { p.preferredContact = contactSel.value; });

    const crossGenCb = el('input', { type: 'checkbox', checked: Boolean(p.crossGenWelcome) });
    crossGenCb.addEventListener('change', () => { p.crossGenWelcome = crossGenCb.checked; });

    const prayerWatchCb = el('input', { type: 'checkbox', checked: Boolean(p.prayerWatchOptIn) });
    prayerWatchCb.addEventListener('change', () => { p.prayerWatchOptIn = prayerWatchCb.checked; });

    openSheet({
      title: 'Best Way to Reach Me & Hospitality Fit',
      subtitle: 'Shapes how neighbors connect with you around meals, Sunday welcomes, and prayer.',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Best Way to Reach Me' }), contactSel]),
          el('label', { class: 'check-tile' }, [crossGenCb, el('span', { text: 'Cross-Generational Table & Sponsor: Open to welcoming newcomers, students, or older neighbors around our table.' })]),
          el('label', { class: 'check-tile' }, [prayerWatchCb, el('span', { text: '24-Hour Prayer Watch: Include me in anonymous urgent prayer prompts.' })])
        ])
      ],
      footerNodes: [
        el('button', {
          type: 'button',
          class: 'btn btn-amber',
          text: 'Save Hospitality Preferences ✓',
          onClick: () => finishSave('Contact and hospitality preferences saved.')
        })
      ]
    });
    return;
  }

  // Sensitive Life Seasons: Full Life Roads Catalog & Learning Preferences
  p.valleys = p.valleys && typeof p.valleys === 'object' ? p.valleys : {};
  p.learningTracks = Array.isArray(p.learningTracks) ? p.learningTracks : [];
  const valleys = getValleysCatalog();
  const tracks = getLearningTracks();

  const styleSel = el('select', { class: 'select', 'aria-label': 'Preferred way to learn' }, [
    el('option', { value: 'Shadow a mentor on a real shift', text: 'Tag along with an experienced buddy (+1 Spot)', selected: p.learningStyle === 'Shadow a mentor on a real shift' }),
    el('option', { value: 'Saturday hands-on workshop', text: 'Practical Saturday hands-on clinic', selected: p.learningStyle === 'Saturday hands-on workshop' }),
    el('option', { value: '1-on-1 coffee mentoring', text: '1-on-1 coffee conversation', selected: p.learningStyle === '1-on-1 coffee mentoring' }),
    el('option', { value: '5-minute mobile drills', text: '5-minute 5-Minute Practice scenarios', selected: p.learningStyle === '5-minute mobile drills' })
  ]);
  styleSel.addEventListener('change', () => { p.learningStyle = styleSel.value; });

  const bodyHost = el('div', { class: 'data-list' });
  const drawRoadsAndGrowth = () => {
    const panelBody = bodyHost.closest('.shell-body');
    const savedTop = panelBody ? panelBody.scrollTop : 0;
    clear(bodyHost);

    bodyHost.appendChild(el('div', {
      class: 'notice-bar',
      text: 'Visible Strictly to Pastors & Care Leads: Mark "Still Healing" if you want pastoral care without mentoring anyone yet, or "Ready to Walk" when you feel steady enough to encourage a neighbor on that same road.'
    }));

    const vGroups = [...new Set(valleys.map(v => v.group || 'Life Roads'))];
    for (const vg of vGroups) {
      bodyHost.appendChild(el('strong', { class: 'block-gap-sm', text: vg }));
      for (const v of valleys.filter(x => (x.group || 'Life Roads') === vg)) {
        const cur = p.valleys[v.id] || 'none';
        bodyHost.appendChild(el('div', { class: 'data-row' }, [
          el('strong', { text: `${v.icon} ${v.label}` }),
          el('div', { class: 'seg-toggle', role: 'group', 'aria-label': `Readiness for ${v.label}` }, [
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(cur === 'none'),
              text: 'Off',
              onClick: () => { delete p.valleys[v.id]; drawRoadsAndGrowth(); }
            }),
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(cur === 'healing'),
              text: 'Still Healing',
              onClick: () => { p.valleys[v.id] = 'healing'; p.consentSensitiveRoads = true; drawRoadsAndGrowth(); }
            }),
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(cur === 'ready'),
              text: 'Ready to Walk ✓',
              onClick: () => { p.valleys[v.id] = 'ready'; p.consentSensitiveRoads = true; drawRoadsAndGrowth(); }
            })
          ])
        ]));
      }
    }

    bodyHost.appendChild(el('strong', { class: 'block-gap-md', text: 'How I Enjoy Learning' }));
    bodyHost.appendChild(styleSel);

    bodyHost.appendChild(el('strong', { class: 'block-gap-md', text: 'Topics I Would Like to Grow In' }));
    const tGroups = [...new Set(tracks.map(tr => tr.group || 'Growth'))];
    for (const tg of tGroups) {
      bodyHost.appendChild(el('p', { class: 'muted block-gap-sm', text: tg }));
      bodyHost.appendChild(el('div', { class: 'chip-row' }, tracks.filter(tr => (tr.group || 'Growth') === tg).map(tr => {
        const active = p.learningTracks.includes(tr.id);
        return el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${tr.label} ✓` : tr.label,
          onClick: () => {
            p.learningTracks = active ? p.learningTracks.filter(x => x !== tr.id) : [...p.learningTracks, tr.id];
            drawRoadsAndGrowth();
          }
        });
      })));
    }

    if (panelBody) panelBody.scrollTop = savedTop;
  };

  openSheet({
    title: `Life Roads Walked (${valleys.length}) & Growth Path`,
    subtitle: 'Pastors always ask your permission privately before making any introduction.',
    bodyNodes: [bodyHost],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Life Roads & Growth ✓',
        onClick: () => finishSave('Life roads and growth preferences saved.')
      })
    ]
  });
  drawRoadsAndGrowth();
}

function matchSpokenTextToChips(transcript) {
  const text = String(transcript || '').toLowerCase();
  if (!text) return [];
  const keywordMap = [
    { kw: ['truck', 'pickup', 'haul'], deckId: 'garage_gear', chip: '🚚 Pickup Truck' },
    { kw: ['van', 'minivan', 'suv'], deckId: 'garage_gear', chip: '🚐 Minivan / 3-Row SUV' },
    { kw: ['trailer'], deckId: 'garage_gear', chip: '🛷 Utility / Enclosed Trailer' },
    { kw: ['snow', 'snowblower', 'plow'], deckId: 'garage_gear', chip: '❄️ Snowblower' },
    { kw: ['generator', 'power'], deckId: 'garage_gear', chip: '⚡ Portable Generator' },
    { kw: ['cook', 'meal', 'soup', 'bake'], deckId: 'trades_licenses', chip: '🍲 Batch Cooking & Baking' },
    { kw: ['carpenter', 'handy', 'fix', 'build', 'grab bar'], deckId: 'trades_licenses', chip: '🔨 Carpentry & Grab-Bars' },
    { kw: ['car', 'auto', 'mechanic', 'jump'], deckId: 'trades_licenses', chip: '🚗 Auto Check & Battery Jump' },
    { kw: ['nurse', 'medical', 'emt', 'doctor'], deckId: 'trades_licenses', chip: '🩺 Nurse / EMT / Medical Ear' },
    { kw: ['budget', 'tax', 'cpa', 'accounting', 'money'], deckId: 'trades_licenses', chip: '📊 Budgeting, Taxes & Money Coaching' },
    { kw: ['computer', 'tech', 'wi-fi', 'wifi', 'phone'], deckId: 'trades_licenses', chip: '💻 Wi-Fi & Senior Phone/Tech Help' },
    { kw: ['tutor', 'teach', 'school'], deckId: 'trades_licenses', chip: '📚 Tutoring & School IEP Support' },
    { kw: ['business', 'owner', 'company', 'shop'], deckId: 'business_lodging', chip: '🏢 Local Business or Trade Lead' },
    { kw: ['grief', 'widow', 'loss'], deckId: 'hard_roads', chip: '🕊️ Grief & Loss of a Loved One' },
    { kw: ['cancer', 'hospital', 'surgery'], deckId: 'hard_roads', chip: '🎗️ Serious Illness or Hospital Recovery' },
    { kw: ['veteran', 'marine', 'army', 'navy', 'air force', 'first responder', 'police', 'fire'], deckId: 'hard_roads', chip: '🎖️ Military or First-Responder Stress' },
    { kw: ['spanish'], deckId: 'languages_doors', chip: '🇲🇽 Spanish Hospitality' },
    { kw: ['hmong'], deckId: 'languages_doors', chip: '🇱🇦 Hmong Bridge' },
    { kw: ['somali'], deckId: 'languages_doors', chip: '🇸🇴 Somali Bridge' },
    { kw: ['asl', 'sign language'], deckId: 'languages_doors', chip: '🤟 ASL / Deaf Welcome' },
    { kw: ['table', 'host', 'dinner'], deckId: 'heart_hospitality', chip: '🍽️ Shared Table Host' }
  ];
  const hits = [];
  for (const rule of keywordMap) {
    if (rule.kw.some(k => text.includes(k))) {
      hits.push({ deckId: rule.deckId, chip: rule.chip });
    }
  }
  return hits;
}

// ===== NOMINATE A FRIEND'S STRENGTH (PRESERVES openVouchAFriendSheet EXPORT) =====
export function openVouchAFriendSheet() {
  const friendIn = el('input', { class: 'input', placeholder: 'Friend’s name (e.g., Mark D.)' });
  const skillSel = el('select', { class: 'select', 'aria-label': 'Strength you have seen in action' }, [
    el('option', { value: '🔨 Carpentry & Grab-Bars', text: '🔨 Great with home repairs & practical fixes' }),
    el('option', { value: '🍲 Batch Cooking & Baking', text: '🍲 Thoughtful cook & porch-meal helper' }),
    el('option', { value: '🚚 Pickup Truck', text: '🚚 Has a truck or trailer & enjoys helping move' }),
    el('option', { value: '👋 Walk In With Me Greeter', text: '👋 Warm, steady friend for newcomers' }),
    el('option', { value: '💻 Wi-Fi & Senior Phone/Tech Help', text: '💻 Patient phone & Wi-Fi helper for seniors' })
  ]);
  const noteIn = el('input', {
    class: 'input',
    maxlength: '120',
    placeholder: 'Short encouragement note (e.g., "Helped us move our freezer in 20 minutes!")'
  });

  openSheet({
    title: 'Nominate a Friend’s Strength',
    subtitle: 'Thoughtful people often overlook their own gifts—send them a private encouragement.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Permission First: Nothing appears on their card unless they choose to accept it. Capped at 3 nominations per week.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Friend’s Name' }), friendIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Strength You Have Seen in Them' }), skillSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Short Note (Optional)' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Send Encouragement ✓',
        onClick: () => {
          const target = friendIn.value.trim();
          if (!target) { showToast('Please enter your friend’s name.'); return; }
          const me = state.memberHash || 'member_local';
          if (isSafetySeparated(me, target) || !assertPairSafe(me, target)) {
            closeShell(true);
            showToast('Encouragement saved.');
            return;
          }
          const weekAgo = Date.now() - 7 * 86400000;
          const sentLog = idbGet(VOUCH_SENT_LOG_KEY, []).filter(ts => ts >= weekAgo);
          if (sentLog.length >= 3) {
            showToast('Weekly limit reached (3 nominations per 7 days).');
            return;
          }
          sentLog.push(Date.now());
          idbSet(VOUCH_SENT_LOG_KEY, sentLog);

          const inbox = idbGet(VOUCH_INBOX_KEY, []);
          inbox.unshift({
            id: `vch_in_${Date.now()}`,
            fromName: 'A Church Neighbor',
            targetName: target,
            skill: skillSel.value,
            note: noteIn.value.trim(),
            status: 'pending',
            date: new Date().toISOString().slice(0, 10)
          });
          idbSet(VOUCH_INBOX_KEY, inbox.slice(0, 30));
          closeShell(true);
          showToast(`Sent privately to ${target}—nothing is added unless they accept.`);
        }
      })
    ]
  });
}

// ===== DOWNLOAD MY INFO / LEAVE CLEANLY =====
function buildPortableDataSnapshot() {
  const tenant = getTenant();
  const cfg = getConfig();
  const ds = getDeckState();
  return {
    exportedAt: new Date().toISOString(),
    church: tenant.name,
    memberScope: state.memberHash,
    privacyPromise: 'Zero data sales, zero advertising trackers, and zero home GPS pins.',
    dataRetentionSchedule: {
      practicalDropOffAddresses: 'Automatically erased 7 days after favor completion',
      pastorWelcomeVideos: 'Automatically deleted after 14 days',
      quickLookAssistPhotos: 'Automatically purged within 1 hour',
      under13ChildrenData: 'Strictly never collected (18+ / parent household accounts only)'
    },
    servicesThatProcessYourData: [
      { processor: 'Enterprise Global Edge Hosting & Encrypted Database', purpose: 'Core hosting, security verification, and church care coordination' },
      { processor: cfg.smsProviderName || 'Church-Designated Text Carrier (Only If Opted In)', purpose: 'Optional care & severe-weather text messages' },
      { processor: 'Third-Party Ad Networks or Data Brokers', purpose: 'NONE — Strictly prohibited' }
    ],
    profile: {
      monthlyCap: state.profile.monthlyCap,
      sabbathDay: state.profile.sabbathDay,
      howThisWeekFeels: state.profile.howThisWeekFeels || 'steady',
      rhythmBaseline: state.profile.rhythmBaseline,
      rotatingShifts: Boolean(state.profile.rotatingShifts),
      pinchHitterOptIn: Boolean(state.profile.pinchHitterOptIn),
      openDays: state.profile.openDays,
      workCorridor: state.profile.workCorridor,
      porchNotes: state.profile.porchNotes,
      allergiesNotes: state.profile.consentHealthSave ? state.profile.allergiesNotes : '',
      messageFrequency: state.profile.alertDiet,
      personalQuietWindow: state.profile.personalQuietWindow,
      smsOptOuts: state.profile.smsOptOuts,
      smsConsentCategories: state.profile.smsConsentCategories,
      spokenLanguages: state.profile.spokenLanguages,
      languageLevels: state.profile.languageLevels,
      communityBridges: state.profile.communityBridges,
      gateObserverRoles: state.profile.gateObserverRoles,
      customByDeck: ensureCustomByDeckShape(),
      customGifts: state.profile.customGifts,
      skills: state.profile.skills,
      certifications: state.profile.certifications,
      shedItems: state.profile.shedItems,
      hasLocalKeyHolder: Boolean(state.profile.hasLocalKeyHolder),
      optOutSmartMatching: Boolean(state.profile.optOutSmartMatching),
      mosaicSignals: ensureMosaicSignalsShape()
    },
    myCareDecks: ds.selectedChips,
    privacyLocksByDeck: ds.privacyByDeck,
    porchPassJournalV22: idbGet(PORCH_JOURNAL_KEY, null)
  };
}

function downloadMyInfoJson() {
  const payload = buildPortableDataSnapshot();
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `splice-my-care-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);

  const receipts = idbGet(DSAR_AUDIT_KEY, []);
  receipts.unshift({
    requestHash: `dsar_export_${Date.now()}`,
    actionType: 'PORTABILITY_EXPORT',
    fulfilledAt: new Date().toISOString(),
    retainUntil: new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10)
  });
  idbSet(DSAR_AUDIT_KEY, receipts.slice(0, 100));
  showToast('Saved a complete backup copy of your Care Card & data settings.');
}

function executeLeaveCleanly() {
  const tombstones = getHashedSafetyTombstones();
  const receipts = idbGet(DSAR_AUDIT_KEY, []);
  receipts.unshift({
    requestHash: `dsar_delete_${Date.now()}`,
    actionType: 'DELETE_LEAVE_CLEANLY',
    preservedSafetyTombstones: tombstones.length,
    fulfilledAt: new Date().toISOString(),
    retainUntil: new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10)
  });

  idbClearScope();
  idbSet(DSAR_AUDIT_KEY, receipts.slice(0, 100));

  state.profile.smsOptOuts = { global: true, emergency: true, care: true, digest: true, shifts: true };
  state.profile.smsConsentCategories = { events_tables: false, serving_shifts: false, weather_urgent: false };
  state.profile.workCorridor = '';
  state.profile.porchNotes = '';
  state.profile.allergiesNotes = '';
  state.profile.skills = [];
  state.profile.certifications = [];
  state.profile.shedItems = [];
  state.profile.customGifts = [];
  state.profile.customByDeck = {};
  state.profile.gateObserverRoles = [];
  state.profile.valleys = {};
  state.profile.consentHealthSave = false;
  state.profile.consentHealthShare = false;
  state.profile.consentSensitiveRoads = false;
  state.profile.hasLocalKeyHolder = false;
  state.profile.optOutSmartMatching = false;
  state.profile.mosaicSignals = {};
  saveProfile();
  emitBus('sign_out', { reason: 'leave_cleanly' });
  showToast('Your profile and local data were cleared cleanly. Text opt-outs and safety separations remain protected.');
}

function executeSignOutAllDevices() {
  state.sessionVersion = Number(state.sessionVersion || 1) + 1;
  try {
    sessionStorage.clear();
  } catch { /* ignore */ }
  emitBus('sign_out', { reason: 'revoke_all_devices', sessionVersion: state.sessionVersion });
  saveProfile();
  showToast('Signed out of all active browser sessions on this account.');
}

// ===== SUB-VIEW 1: HORIZONTAL 7-PILL & STEADY-STAGE MY CARE & SERVE CARD =====
export function renderMyCareCardView(container) {
  renderPortableChurchAndDisabilityAccessBar(container);
  renderTemperamentSnowbirdAndQuietAvoidCard(container);
  return renderLivingPorchPassView(container, { onOpenPrivacySheet: () => { const box = document.createElement('div'); renderAlertsAndBoundariesView(box); openSheet({ title: 'Texting, Quiet Hours & Privacy', subtitle: 'Control message frequency, quiet hours, and personal data.', detent: 'full', bodyNodes: [box], footerNodes: [el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })] }); } });
}

// ===== SUB-VIEW 2: QUIET HOURS & TEXTS (PRESERVES renderAlertsAndBoundariesView EXPORT) =====
export function renderAlertsAndBoundariesView(container) {
  const p = state.profile;
  const pq = p.personalQuietWindow || { enabled: true, startHour: 20, endHour: 9 };
  p.smsConsentCategories = p.smsConsentCategories || {
    events_tables: true,
    serving_shifts: true,
    weather_urgent: true
  };

  const freqSel = el('select', { class: 'select', 'aria-label': 'How often we message you' }, [
    el('option', { value: 'critical', text: '1. Urgent Only (Severe Weather Check-In & Immediate Care)', selected: p.alertDiet === 'critical' }),
    el('option', { value: 'weekly', text: '2. Calm Weekly Digest + Matched Neighbor Favors (Recommended)', selected: (p.alertDiet || 'weekly') === 'weekly' }),
    el('option', { value: 'browse', text: '3. Self-Paced Only — Zero Routine Messages (I’ll check when open)', selected: p.alertDiet === 'browse' })
  ]);
  freqSel.addEventListener('change', () => {
    p.alertDiet = freqSel.value;
    saveProfileSilent();
    showToast('Message frequency updated.');
  });

  const shiftQuietCb = el('input', { type: 'checkbox', checked: Boolean(pq.enabled) });
  const startSel = el('select', { class: 'select', 'aria-label': 'Quiet hours start time' },
    Array.from({ length: 24 }, (_, h) => el('option', {
      value: String(h),
      text: `${h === 0 ? 12 : (h > 12 ? h - 12 : h)}:00 ${h >= 12 ? 'PM' : 'AM'}`,
      selected: Number(pq.startHour) === h
    }))
  );
  const endSel = el('select', { class: 'select', 'aria-label': 'Quiet hours end time' },
    Array.from({ length: 24 }, (_, h) => el('option', {
      value: String(h),
      text: `${h === 0 ? 12 : (h > 12 ? h - 12 : h)}:00 ${h >= 12 ? 'PM' : 'AM'}`,
      selected: Number(pq.endHour) === h
    }))
  );

  const saveQuietWindow = () => {
    p.personalQuietWindow = {
      enabled: shiftQuietCb.checked,
      startHour: Number(startSel.value),
      endHour: Number(endSel.value)
    };
    saveProfileSilent();
    showToast(shiftQuietCb.checked ? 'Quiet hours saved.' : 'Personal quiet hours turned off.');
  };
  shiftQuietCb.addEventListener('change', saveQuietWindow);
  startSel.addEventListener('change', saveQuietWindow);
  endSel.addEventListener('change', saveQuietWindow);

  const tcpaCategories = [
    { key: 'events_tables', label: 'Shared Meals, Groups & Church Calendar Reminders' },
    { key: 'serving_shifts', label: 'Matched Neighbor Favors & Short-Notice Backups' },
    { key: 'weather_urgent', label: 'Severe Weather Safety Check-Ins & Urgent Care' }
  ];

  const seasonDateIn = el('input', {
    type: 'date',
    class: 'input',
    value: p.seasonOffUntil || '',
    'aria-label': 'Rest season end date'
  });
  seasonDateIn.addEventListener('change', () => {
    p.seasonOffUntil = seasonDateIn.value;
    saveProfileSilent();
    showToast(seasonDateIn.value ? `Rest season set through ${seasonDateIn.value}.` : 'Rest season cleared.');
  });

  container.appendChild(el('div', { class: 'card card-harbor card-spaced', id: 'l1-mycare-boundaries' }, [
    el('h2', { text: 'How Often We Message You & Quiet Hours' }),
    el('p', {
      class: 'muted',
      text: `Routine messages default to 8:00 AM\u20139:00 PM local time (${p.timezone || 'America/Chicago'}), always identify your church, cap at two gentle nudges per week, and honor Reply STOP anytime. Every opt-in/opt-out change is timestamped below.`
    }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'field' }, [el('label', { text: 'How Often We Message You' }), freqSel]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Text Message Categories (Adjust or Opt Out Anytime — Reply STOP to Any Text)' }),
        el('div', { class: 'check-grid' }, tcpaCategories.map(cat => {
          const cb = el('input', { type: 'checkbox', checked: p.smsConsentCategories[cat.key] !== false });
          /* R5-W2A-TCPA */
          cb.addEventListener('change', () => {
            p.smsConsentCategories[cat.key] = cb.checked;
            p.smsConsentLog = Array.isArray(p.smsConsentLog) ? p.smsConsentLog.slice(-24) : [];
            p.smsConsentLog.push({
              category: cat.key,
              allowed: Boolean(cb.checked),
              at: new Date().toISOString(),
              tz: p.timezone || 'America/Chicago'
            });
            saveProfileSilent();
            const syncMsg = (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'Saved on device \u00b7 Will sync \u2713' : 'Saved \u2713';
            showToast(`${cat.label}: ${cb.checked ? 'Active' : 'Muted'} \u2014 ${syncMsg}`);
          });
          return el('label', { class: 'check-tile' }, [cb, el('span', { text: cat.label })]);
        }))
      ]),
      el('label', { class: 'check-tile' }, [
        shiftQuietCb,
        el('span', { text: 'Protect My Sleep or Day-Shift Nap Hours (e.g., Night-Shift Nurse 8:00 AM – 4:00 PM)' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Hold Messages Starting At' }), startSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Until' }), endSel])
      ])
    ])
  ]));

  const quietBtn = el('button', {
    type: 'button',
    class: state.quietWeek ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
    text: state.quietWeek ? 'Quiet Week: Active ✓' : 'Take a Quiet Week (7 Days)',
    onClick: () => {
      toggleQuietWeek();
      showToast(state.quietWeek ? 'Quiet Week active — rest well.' : 'Welcome back — normal rhythm restored.');
    }
  });

  const qrBtn = el('button', {
    type: 'button',
    class: state.responderQr ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
    text: state.responderQr ? 'Responder Pass: Pinned ✓' : 'Pin Verified Responder Pass in Header',
    onClick: () => {
      toggleResponderQr();
      showToast(state.responderQr ? 'Responder Pass pinned to top bar.' : 'Responder Pass hidden from top bar.');
    }
  });

  container.appendChild(el('div', { class: 'card card-spaced' }, [
    el('h2', { text: 'Rest Weeks & Seasonal Breathers' }),
    el('p', {
      class: 'muted',
      text: 'Take a breather anytime—your spot in our church family stays open whenever life gets full.'
    }),
    el('div', { class: 'stack-row block-gap-sm' }, [quietBtn, qrBtn]),
    el('div', { class: 'field block-gap-md' }, [
      el('label', { text: 'Pause Routine Serving Requests Until (New Baby, Travel, Caregiving, Recovery)' }),
      seasonDateIn
    ])
  ]));

  mountStatutoryPrivacyRightsCard(container, { getDeckState, saveDeckState });

  
}
// ===== STANDALONE MY HOUSE VIEW: PRIVACY, BACKUP & CLEAN EXIT =====
export function renderAccountSafetyAndExitView(container) {
  const tenant = getTenant();
  container.appendChild(el('div', { class: 'card' }, [
    el('h2', { text: 'Account Safety, Backup Copy & Clean Exit' }),
    el('p', {
      class: 'muted',
      text: 'Each adult should keep their own sign-in rather than sharing one login. Download a full copy of your data, sign out of shared computers, or clear your profile anytime.'
    }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: 'Download My Info & Backup',
        onClick: downloadMyInfoJson
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Reset My Saved Answers',
        onClick: () => openSafetyGate({
          title: 'Clear Saved Answers & Start My House Fresh?',
          warning: 'This clears your saved skills, household notes, and preferences on this device while keeping you connected to your church workspace.',
          confirmLabel: 'Clear My Saved Answers',
          onConfirm: () => {
            resetCurrentMemberProfile({ reopenWelcome: false });
            showToast('Cleared your saved My House answers — ready to set up fresh ✓');
          }
        })
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Sign Out All Devices',
        onClick: () => openSafetyGate({
          title: 'Sign Out of All Devices?',
          warning: 'This signs out active sessions on shared computers, tablets, or phones so nobody else can view your Care Card.',
          confirmLabel: 'Sign Out All Devices',
          onConfirm: executeSignOutAllDevices
        })
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Leave Cleanly & Delete Profile',
        onClick: () => openSafetyGate({
          title: 'Clear Profile & Leave Cleanly?',
          warning: 'This permanently erases your Care Card, preferences, and local data on this device (server backups purge within 45 days). Your text opt-outs, safety separations, and required 7-year IRS benevolence records remain legally protected.',
          confirmLabel: 'Erase My Profile',
          onConfirm: executeLeaveCleanly
        })
      })
    ])
  ]));
}
