/**
 * Splice™ v19.8 — 7-Deck Single-Open Zero-Bounce My Care & Serve Card (Chunk 1C / 2B / 3A)
 * Preserves all v1–v19.7 fields and exports losslessly while adding:
 *  - Transparent Sync Banner & iOS Safari 7-day storage warning
 *  - 3-Stage Warm Readiness Meter
 *  - Single-open zero-bounce 7-deck progressive flow with "Save & Next Deck →"
 *  - Compact inline follow-ups in the active deck (Short-Notice Backup Helper,
 *    Rotating Shifts, Everyday Eyes & Ears Gate Observers, Language Levels,
 *    explicit 3-choice Hard Roads buttons)
 *  - "+ Add Something Else I Can Offer" custom gifts (locked pastors_only, regulated check, 5-tag cap)
 *  - 3-category FCC Nov 25, 2026 TCPA opt-out switches & "Sign Out All My Devices"
 */

import { el, clear, showToast } from '../core/dom.js';
import {
  state, getTenant, getConfig, saveProfile, toggleQuietWeek,
  toggleResponderQr, isIosNonStandalone, notify
} from '../core/state.js';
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
  { value: 'everyday', label: '1. Everyday Welcome (Porch Drops / Shared Tables)' },
  { value: 'fluent', label: '2. Fluent Care Helper (Visits / Request Facility Interpreter)' },
  { value: 'written', label: '3. Written Translation (Flyers / QR Cards / ATA)' },
  { value: 'formal_med', label: '4a. Formal Medical Interpreter (CCHI / NBCMI / MDH Roster)' },
  { value: 'formal_legal', label: '4b. Formal Court / Legal Interpreter (State Roster / NCSC)' },
  { value: 'formal_asl', label: '4c. Formal Certified ASL (RID / NIC / CDI / BEI / EIPA)' }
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
  'Local St. Michael / Albertville / Hanover',
  'I-94 East Corridor (Rogers / Maple Grove / Twin Cities)',
  'I-94 West Corridor (Monticello / St. Cloud)',
  'Hwy 101 / Elk River / Otsego',
  'Hwy 55 / Buffalo / Rockford',
  'Remote / Work From Home (Flexible Daytime)'
];

export const MY_CARE_DECKS = [
  {
    id: 'rhythm_comfort',
    icon: '🗓️',
    title: 'Deck 1 · Rhythm, Comfort & Availability',
    payback: 'Sets your pace, Sabbath, rotating shifts & short-notice comfort so leaders never over-ask.',
    detailBtnLabel: '+ Cap, Sabbath, Blockouts & Porch Notes',
    defaultOpen: true,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🏠 Porch-Drop / Behind-the-Scenes Only', '🤝 Face-to-Face Visits Welcome',
      '📞 Phone / Prayer From Home', '👨‍👩‍👧 Kid-Friendly (Bring Kids)',
      '🌙 Evening / Weekend Sandwich-Gen', '🪶 Light / Seated Tasks',
      '💪 Heavy Lifting / Outdoor', '⏸️ Not Yet — Ask Me Later'
    ]
  },
  {
    id: 'trades_licenses',
    icon: '🛠️',
    title: 'Deck 2 · Trades, Skills, Creative/Tech & Credentials',
    payback: 'Powers Ask-a-Pro 20-min second opinions (30-Day No-Pitch protected).',
    detailBtnLabel: '+ Serve Packs, Certs & +1 Ride-Along',
    defaultOpen: false,
    defaultPrivacy: 'double_blind',
    chips: [
      '🍲 Batch Cooking & Baking', '🔨 Carpentry & Grab-Bars', '🚗 Auto & Battery Jump',
      '🩺 RN / EMT / Medical', '📊 CPA / Budget Triage', '💻 Wi-Fi & Senior Tech Help',
      '📚 Tutoring & IEP Advocacy', '⚖️ Legal 2nd Opinion', '🏠 Real Estate / Tenant Rights',
      '📸 Photos / Flyers / Sound', '📋 Organizing / Admin / Cards'
    ]
  },
  {
    id: 'garage_gear',
    icon: '🧰',
    title: 'Deck 3 · Garage, Vehicles & The Shed',
    payback: 'Stays in your garage · Care Team asks privately before matching a loan.',
    detailBtnLabel: '+ Standby Shed & Gear List',
    defaultOpen: false,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🚚 Pickup Truck', '🚐 Minivan / 3-Row SUV', '🛷 Utility / Enclosed Trailer',
      '❄️ Snowblower', '⚡ Portable Generator', '💧 Sump Pump / Wet-Dry Vac',
      '🪜 Extension Ladder', '♿ Portable Ramp / Walker', '⛺ Pop-Up Canopy & Tables'
    ]
  },
  {
    id: 'business_lodging',
    icon: '🏢',
    title: 'Deck 4 · Business, Community Roles & Safe Lodging',
    payback: 'Strictly Pastors & Care Leads · Fair-Chance hiring, everyday community observers & safe lodging.',
    detailBtnLabel: '+ Business Details, Fair-Chance & Lodging',
    defaultOpen: false,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🏢 Business / Trade Owner', '🤝 Fair-Chance / 2nd-Chance Hiring',
      '💼 Resume & Interview Coaching', '🎁 Donated / Discounted Relief',
      '🏨 Commercial Motel / Lodging', '🛏️ ≤72h Outage Warm Room',
      '🏡 Accredited Foster / Host Interest'
    ]
  },
  {
    id: 'languages_doors',
    icon: '🌍',
    title: 'Deck 5 · Languages, ASL & Cultural Bridges',
    payback: 'Helps welcome Deaf, multilingual & newcomer neighbors warmly.',
    detailBtnLabel: '+ All Languages & Cultural Bridges',
    defaultOpen: false,
    defaultPrivacy: 'double_blind',
    chips: [
      '🤟 ASL / Deaf Bridge', '🇲🇽 Spanish Hospitality', '🇱🇦 Hmong Bridge',
      '🇸🇴 Somali Bridge', '🇵🇭 Tagalog / Filipino', '🇻🇳 Vietnamese Bridge',
      '🇸🇦 Arabic Hospitality', '🇷🇺 Russian / Ukrainian'
    ]
  },
  {
    id: 'heart_hospitality',
    icon: '💛',
    title: 'Deck 6 · Heart, People & Hospitality',
    payback: 'Matches you to the people & welcome moments you naturally notice.',
    detailBtnLabel: '+ Contact Preference & Group Fit',
    defaultOpen: false,
    defaultPrivacy: 'church_directory',
    chips: [
      '🍽️ Shared Table Host', '👋 Walk In With Me Greeter', '🌟 Sunday Buddy (In-Sightline)',
      '👵 Bonus Grandparent / Aunt-Uncle', '👴 Seniors & Homebound', '👶 New & Expecting Parents',
      '🎖️ Veterans & First Responders', '🎉 Newcomers & Young Adults'
    ]
  },
  {
    id: 'hard_roads',
    icon: '🕯️',
    title: 'Deck 7 · Hard Roads Walked & Growth',
    payback: 'Strictly Pastors Only — leaders always ask you privately before making an intro.',
    detailBtnLabel: '+ Full Life Roads Catalog & Learning Path',
    defaultOpen: false,
    defaultPrivacy: 'pastors_only',
    chips: [
      '🕊️ Grief & Loss', '👶 Miscarriage / Infant Loss', '🎗️ Illness / Hospital Stay',
      '🎖️ Military / First Responder', '🧭 Job Shift / Layoff', '⚓ Sobriety & Freedom',
      '👴 Aging / Dementia Care', '💛 Marriage & Family', '🌱 Re-Entry / Fresh Start'
    ]
  }
];

const PRIVACY_LEVELS = [
  { value: 'pastors_only', label: '🔒 Pastors & Care Leads Only' },
  { value: 'double_blind', label: '🤝 Ask Me First (Private Intro)' },
  { value: 'church_directory', label: '🏘️ Church Care Directory' }
];

const CHIP_TO_LANGUAGE_NAME = {
  '🤟 ASL / Deaf Bridge': ASL_LANGUAGE_LABEL,
  '🇲🇽 Spanish Hospitality': 'Español',
  '🇱🇦 Hmong Bridge': 'Hmoob',
  '🇸🇴 Somali Bridge': 'Soomaali',
  '🇵🇭 Tagalog / Filipino': 'Tagalog',
  '🇻🇳 Vietnamese Bridge': 'Tiếng Việt',
  '🇸🇦 Arabic Hospitality': 'العربية',
  '🇷🇺 Russian / Ukrainian': 'Русский'
};

// Module-scoped single-open accordion cursor (prevents jump/bounce on mobile)
let activeDeckId = 'rhythm_comfort';

function saveProfileKeepScroll() {
  const y = window.scrollY;
  saveProfile();
  requestAnimationFrame(() => window.scrollTo(0, y));
}

function normalizeLegacyChipLabel(label) {
  if (label === LEGACY_TABLE_HOST_CHIP) return '🍽️ Shared Table Host';
  return label;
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
        c => ![LEGACY_TABLE_HOST_CHIP, '🍽️ Shared Table Host', '🎓 College / 18–25 Host', '👵 Bonus Grandparent', '👋 Sunday Greeter / Walk-In', '🛏️ ≤72h Outage Warm Room'].includes(c)
      )
    ),
    heart_hospitality: norm([
      ...(srcChips.heart_hospitality || []),
      ...(srcChips.languages_doors || []).filter(
        c => [LEGACY_TABLE_HOST_CHIP, '🍽️ Shared Table Host', '🎓 College / 18–25 Host', '👵 Bonus Grandparent', '👋 Sunday Greeter / Walk-In'].includes(c)
      ),
      ...(srcChips.wildcard || []).filter(
        c => ['🐕 Dog Walking / Pet Sitting', '✂️ Haircuts at Home', '📸 Family / Milestone Photos', '✉️ Handwritten Encouragement'].includes(c)
      )
    ]),
    hard_roads: norm(srcChips.hard_roads)
  };

  if ((srcChips.languages_doors || []).some(c => c.includes('≤72h Outage Warm Room'))) {
    if (!mergedChips.business_lodging.includes('🛏️ ≤72h Outage Warm Room')) {
      mergedChips.business_lodging.push('🛏️ ≤72h Outage Warm Room');
    }
  }

  return {
    selectedChips: mergedChips,
    privacyByDeck: {
      rhythm_comfort: srcPriv.rhythm_comfort || 'pastors_only',
      trades_licenses: srcPriv.trades_licenses || 'double_blind',
      garage_gear: srcPriv.garage_gear || 'pastors_only',
      business_lodging: srcPriv.business_lodging || 'pastors_only',
      languages_doors: srcPriv.languages_doors || 'double_blind',
      heart_hospitality: srcPriv.heart_hospitality || srcPriv.wildcard || 'church_directory',
      hard_roads: srcPriv.hard_roads || 'pastors_only'
    },
    roadStatusByChip: raw.roadStatusByChip && typeof raw.roadStatusByChip === 'object' ? { ...raw.roadStatusByChip } : {},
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
  const hasWarmRoom = biz.some(c => c.includes('≤72h Outage Warm Room')) || Boolean(p.shortTermHospitalityRoom);
  const hasHostHome = biz.some(c => c.includes('Host Interest')) || Boolean(p.accreditedHostHomeInterest);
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
  const ds = getDeckState();
  const totalChips = Object.values(ds.selectedChips || {}).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);
  const customCount = Array.isArray(state.profile.customGifts) ? state.profile.customGifts.length : 0;
  return Boolean(state.profile.workCorridor) || totalChips > 0 || customCount > 0;
}

function computeReadinessStage(ds) {
  const p = state.profile;
  const activeDecks = MY_CARE_DECKS.filter(d => (ds.selectedChips?.[d.id] || []).length > 0).length;
  const totalChips = Object.values(ds.selectedChips || {}).reduce((s, a) => s + (Array.isArray(a) ? a.length : 0), 0);
  const customCount = Array.isArray(p.customGifts) ? p.customGifts.length : 0;
  const hasArea = Boolean(p.workCorridor);

  if (hasArea && (activeDecks >= 3 || totalChips + customCount >= 5)) {
    return {
      stage: 3,
      fillCls: 'meter-fill-100',
      badgeCls: 'badge badge-emerald',
      label: 'Stage 3 of 3 · Connected & Protected ✓',
      hint: 'Your gifts, pace, and privacy locks are ready to match real neighbor care.'
    };
  }
  if (hasArea || totalChips + customCount > 0) {
    return {
      stage: 2,
      fillCls: 'meter-fill-67',
      badgeCls: 'badge badge-amber',
      label: `Stage 2 of 3 · Core Ready (${totalChips + customCount} Selected)`,
      hint: 'Pick your area and 1–2 more decks anytime so leaders match your exact strengths.'
    };
  }
  return {
    stage: 1,
    fillCls: 'meter-fill-17',
    badgeCls: 'badge badge-harbor',
    label: 'Stage 1 of 3 · Getting Started',
    hint: 'Choose your neighborhood area or tap 1 chip below — takes under 60 seconds.'
  };
}

// ===== INTEGRATED PER-DECK DEEP DETAILS DRAWER (LOSSLESS — ZERO DUPLICATE SCREEN) =====
export function openDeckDeepDetailsSheet(deckId) {
  const p = state.profile;
  const cfg = getConfig();

  if (deckId === 'rhythm_comfort') {
    p.openDays = Array.isArray(p.openDays) ? p.openDays : ['Sat'];
    const capSel = el('select', { class: 'select', 'aria-label': 'Monthly cap' }, [
      el('option', { value: '1', text: '1 Favor / Month (Light Season)', selected: p.monthlyCap === 1 }),
      el('option', { value: '2', text: '2 Favors / Month (Steady)', selected: (p.monthlyCap || 2) === 2 }),
      el('option', { value: '4', text: '4 Favors / Month (Open Capacity)', selected: p.monthlyCap === 4 })
    ]);
    capSel.addEventListener('change', () => { p.monthlyCap = Number(capSel.value); });

    const sabSel = el('select', { class: 'select', 'aria-label': 'Protected Sabbath' },
      ['Sunday', 'Saturday', 'Friday', 'Monday', 'Wednesday'].map(d => el('option', { value: d, text: d, selected: p.sabbathDay === d }))
    );
    sabSel.addEventListener('change', () => { p.sabbathDay = sabSel.value; });

    const rhythmSel = el('select', { class: 'select', 'aria-label': 'Personal attendance & check-in rhythm' }, [
      el('option', { value: 'weekly', text: 'Weekly / Steady Routine', selected: (p.rhythmBaseline || 'weekly') === 'weekly' }),
      el('option', { value: 'biweekly_custody', text: 'Every Other Week / Shared Custody', selected: p.rhythmBaseline === 'biweekly_custody' }),
      el('option', { value: 'rotating_shift', text: 'Rotating Shift Work (Healthcare / First Responder / Plant)', selected: p.rhythmBaseline === 'rotating_shift' || Boolean(p.rotatingShifts) }),
      el('option', { value: 'homebound_online', text: 'Homebound / Primarily Online or Audio', selected: p.rhythmBaseline === 'homebound_online' })
    ]);
    rhythmSel.addEventListener('change', () => {
      p.rhythmBaseline = rhythmSel.value;
      p.rotatingShifts = rhythmSel.value === 'rotating_shift';
    });

    const syncSel = el('select', { class: 'select', 'aria-label': 'Household serve sync' }, [
      el('option', { value: 'Serve Together', text: 'Serve Together (Pair Household on Same Shift)', selected: (p.householdSyncMode || 'Serve Together') === 'Serve Together' }),
      el('option', { value: 'Alternate Shifts', text: 'Alternate Shifts (Keep 1 Parent Home With Kids)', selected: p.householdSyncMode === 'Alternate Shifts' }),
      el('option', { value: 'Individual Rhythm', text: 'Individual Rhythm Only', selected: p.householdSyncMode === 'Individual Rhythm' })
    ]);
    syncSel.addEventListener('change', () => { p.householdSyncMode = syncSel.value; });

    const blockoutIn = el('input', {
      class: 'input',
      value: p.blockoutDates || '',
      placeholder: 'e.g., Dec 22–Jan 2 (Travel) — mutes serve pings & drift check-ins'
    });
    blockoutIn.addEventListener('input', () => { p.blockoutDates = blockoutIn.value; });

    const currentRolesIn = el('input', {
      class: 'input',
      value: p.currentChurchRoles || '',
      placeholder: 'e.g., Kids check-in once a month, choir — helps leaders avoid overloading you'
    });
    currentRolesIn.addEventListener('input', () => { p.currentChurchRoles = currentRolesIn.value; });

    const porchIn = el('input', {
      class: 'input',
      value: p.porchNotes || '',
      placeholder: 'Cooler spot, gate code, food allergies, or quiet hours for your own home…'
    });
    porchIn.addEventListener('input', () => { p.porchNotes = porchIn.value; });

    const dayHost = el('div', { class: 'chip-row' });
    const drawDays = () => {
      clear(dayHost);
      for (const d of DAY_NAMES) {
        const active = p.openDays.includes(d);
        dayHost.appendChild(el('button', {
          type: 'button', class: 'chip-btn', 'aria-pressed': String(active), text: active ? `${d} ✓` : d,
          onClick: () => { p.openDays = active ? p.openDays.filter(x => x !== d) : [...p.openDays, d]; drawDays(); }
        }));
      }
    };
    drawDays();

    openSheet({
      title: 'Serving Rhythm, Sabbath, Blockouts & Current Load',
      subtitle: 'Prevents volunteer burnout and stops false drift check-ins during travel or shared custody',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'My Normal Week / Attendance Rhythm' }), rhythmSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Monthly Serving Cap' }), capSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Protected Sabbath Day (No Pings)' }), sabSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Household Serve Sync' }), syncSel]),
          el('div', { class: 'field' }, [el('label', { text: 'Travel / Vacation Blockout Dates' }), blockoutIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Current Church Roles (Optional — Balances Load)' }), currentRolesIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Typical Open Days to Serve' }), dayHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Porch & Household Notes (For Receiving Care)' }), porchIn])
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Rhythm & Comfort ✓',
        onClick: () => {
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Serving rhythm, Sabbath & blockout dates saved.');
        }
      })]
    });
    return;
  }

  if (deckId === 'garage_gear') {
    p.shedItems = Array.isArray(p.shedItems) ? p.shedItems : [];
    const shedCatalog = [
      'Pickup Truck', 'Utility / Enclosed Trailer', 'Portable Generator',
      'Sump Pump / Wet-Dry Vac', 'Snowblower', 'Carpet Cleaner / Pressure Washer',
      'Pop-Up Canopy / Folding Tables', 'Hand Truck / Appliance Dolly', 'Walker / Ramp / Recovery Gear'
    ];
    const host = el('div', { class: 'chip-row' });
    const draw = () => {
      clear(host);
      for (const item of shedCatalog) {
        const active = p.shedItems.includes(item);
        host.appendChild(el('button', {
          type: 'button', class: 'chip-btn', 'aria-pressed': String(active), text: active ? `${item} ✓` : item,
          onClick: () => {
            p.shedItems = active ? p.shedItems.filter(x => x !== item) : [...p.shedItems, item];
            draw();
          }
        }));
      }
    };
    draw();

    openSheet({
      title: 'Standby Tool & Gear Shed — What I’d Lend in a Crunch',
      subtitle: 'Stays in your garage · Care Team asks you privately before matching a loan',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Your equipment is never posted publicly with your address. Care Team checks with you privately first.' }),
          host
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Shed Gear ✓',
        onClick: () => {
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Standby Shed gear saved and synced to neighborhood readiness.');
        }
      })]
    });
    return;
  }

  if (deckId === 'trades_licenses') {
    p.skills = Array.isArray(p.skills) ? p.skills : [];
    p.certifications = Array.isArray(p.certifications) ? p.certifications : [];
    p.missionPacks = p.missionPacks && typeof p.missionPacks === 'object' ? p.missionPacks : { meals: true, yard: true, hospitality: false, rides: false };

    const skillCatalog = [
      'Meals & Baking', 'Carpentry / Handy', 'Auto / Mechanical', 'Nursing / Medical',
      'Accounting / Budget', 'IT / Tech Setup', 'Tutoring / Teaching',
      'Snow & Lawn Crew', 'Hospitality / Hosting', 'Photography / Flyers / AV',
      'Organizing / Admin / Cards', MAP_STEWARD_SKILL
    ];
    const certCatalog = [
      'CPR / First Aid',
      ASL_INTERPRETER_CERT,
      MED_INTERPRETER_CERT,
      LEGAL_INTERPRETER_CERT,
      'CDL / Trailer Hauling',
      'Licensed Nurse / EMT',
      'Licensed Trade (20-Min Second Opinion Only)',
      'Certified Counselor (Referral Only)'
    ];

    const indIn = el('input', { class: 'input', value: p.industry || '', placeholder: 'e.g., Healthcare, Trades, Education, Logistics, Public Safety' });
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
            type: 'button', class: 'chip-btn', 'aria-pressed': String(active), text: active ? `${item} ✓` : item,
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
        { key: 'rides', label: cfg.hnoaVerified ? 'Vetted Church Driver' : 'Vetted Rides (Needs Insurance Check)', enabled: cfg.modules.rides && cfg.hnoaVerified },
        { key: 'yard', label: 'Snow, Yard & Handy', enabled: cfg.modules.yard },
        { key: 'hospitality', label: 'Shared Table Host', enabled: cfg.modules.tables }
      ];
      for (const pk of packs) {
        packsHost.appendChild(el('button', {
          type: 'button', class: 'chip-btn', disabled: !pk.enabled,
          'aria-pressed': String(Boolean(p.missionPacks[pk.key] && pk.enabled)),
          text: `${pk.label} ${p.missionPacks[pk.key] && pk.enabled ? '✓' : '+'}`,
          onClick: () => { p.missionPacks[pk.key] = !p.missionPacks[pk.key]; drawPacks(); }
        }));
      }
    };
    drawPacks();

    openSheet({
      title: 'Serve Packs, Practical & Creative Skills, Certs & +1 Ride-Along',
      subtitle: 'Non-licensed practical care & 20-minute second opinions only — never a solicitation directory',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Industry / Vocation (Optional)' }), indIn]),
          el('div', { class: 'field' }, [el('label', { text: 'Core Serve Packs' }), packsHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Practical, Creative, Tech & Admin Gifts' }), makeChipGroup(skillCatalog, 'skills')]),
          el('div', { class: 'field' }, [el('label', { text: 'Certifications & Interpreter Credentials' }), makeChipGroup(certCatalog, 'certifications')]),
          el('label', { class: 'check-tile' }, [mentorCb, el('span', { text: 'Ride-Along Buddy (+1): Happy to open a "+1 Ride-Along Spot" when I claim a favor so a newer member can learn alongside me.' })])
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Skills & Credentials ✓',
        onClick: () => {
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Serve packs, skills, credentials & Ride-Along saved.');
        }
      })]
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
      placeholder: 'Optional trade/business focus (e.g., HVAC, bakery, auto shop, accounting)'
    });
    bizNoteIn.addEventListener('input', () => { p.businessNotes = bizNoteIn.value; });

    openSheet({
      title: 'Business Owners, Fair-Chance Hiring & Safe Lodging',
      subtitle: 'Strictly Pastors & Care Leads · Zero public solicitation · Dual-leader stewardship',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Fair & Safe Guardrail: Splice never stores criminal records or prior pay. Any hiring intro, resume check, or direct-to-business voucher is handled privately with clear boundaries.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Business / Trade Focus (Optional)' }), bizNoteIn]),
          el('label', { class: 'check-tile' }, [ownerCb, el('span', { text: 'I am a business owner, hiring manager, or trade lead.' })]),
          el('label', { class: 'check-tile' }, [fairCb, el('span', { text: 'Fair-Chance / Second-Chance Interviews: Open to interviewing candidates rebuilding after a work gap, recovery, or record via pastoral intro.' })]),
          el('label', { class: 'check-tile' }, [coachCb, el('span', { text: 'Career & Job Transition Coaching: Open to 30-min resume review, job-search advice, or mock interviews.' })]),
          el('label', { class: 'check-tile' }, [donateCb, el('span', { text: 'Donated / Discounted Crisis Relief: Open to donating goods, repairs, or vouchers when Care Leads verify a real need.' })]),
          el('label', { class: 'check-tile' }, [motelCb, el('span', { text: 'Commercial Motel / Lodging Partner: Available for direct-to-vendor Care Fund crisis lodging vouchers.' })]),
          el('div', { class: 'notice-bar notice-amber', text: 'Safety Boundary: Informal private host homes are never used for domestic safety or acute crisis. Short-term outage rooms are capped at 72 hours for known/vetted low-risk needs.' }),
          el('label', { class: 'check-tile' }, [shortRoomCb, el('span', { text: 'Short-Term Outage Warm Room (≤ 72 Hours Max): For known/vetted furnace or power outages only (zero rent, written end date, never for domestic safety).' })]),
          el('label', { class: 'check-tile' }, [partnerHostCb, el('span', { text: 'Accredited Foster / Host-Home Ministry Interest: Connect me with vetted, insured partner programs.' })])
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Business & Lodging ✓',
        onClick: () => {
          p.businessOwner = ownerCb.checked;
          p.motelOwner = motelCb.checked;
          p.donatedCrisisRelief = donateCb.checked;
          p.fairChanceHiring = fairCb.checked;
          p.careerCoaching = coachCb.checked;
          p.shortTermHospitalityRoom = shortRoomCb.checked;
          p.accreditedHostHomeInterest = partnerHostCb.checked;
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Business, Fair-Chance & Lodging settings saved.');
        }
      })]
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
        levelsHost.appendChild(el('p', { class: 'muted', text: 'Select any additional language or ASL above to set your informal vs. certified interpreter level.' }));
        return;
      }
      for (const langName of selectedNonDefault) {
        if (!p.languageLevels[langName]) p.languageLevels[langName] = 'everyday';
        const sel = el('select', { class: 'select', 'aria-label': `Skill level for ${langName}` },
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
          type: 'button', class: 'chip-btn', 'aria-pressed': String(active), text: active ? `${cleanName} ✓` : cleanName,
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
          type: 'button', class: 'chip-btn', 'aria-pressed': String(active), text: active ? `${comm} ✓` : comm,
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
      title: 'Languages, Interpreter Levels & Cultural Bridges',
      subtitle: 'Helps pastors & care teams welcome neighbors warmly and get qualified help when needed',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Languages & ASL Spoken Comfortably' }), langHost]),
          el('div', { class: 'field' }, [el('label', { text: 'Proficiency & Interpreter Level per Language' }), levelsHost]),
          el('div', { class: 'notice-bar notice-amber', text: 'Important Boundary: Informal helpers (and children/youth) should never interpret medical diagnoses, legal/court matters, or pastoral crisis talks — use your language comfort to connect neighbors with qualified interpreters.' }),
          el('div', { class: 'field' }, [el('label', { text: 'Cultural Advisor / Community Bridge (Optional)' }), bridgeHost])
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Languages & Bridges ✓',
        onClick: () => {
          p.conversationalAsl = p.spokenLanguages.includes(ASL_LANGUAGE_LABEL);
          p.canTranslate = p.spokenLanguages.length > 1;
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Languages & Cultural Bridges saved.');
        }
      })]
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
      title: 'Contact Preference & Hospitality Fit',
      subtitle: 'Shape how neighbors and leaders connect with you around meals, tables & prayer',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'field' }, [el('label', { text: 'Best Way to Reach Me for Care & Serving' }), contactSel]),
          el('label', { class: 'check-tile' }, [crossGenCb, el('span', { text: 'Cross-Generation & New-to-Faith Table: Happy to sit with newcomers, young adults, or across generations.' })]),
          el('label', { class: 'check-tile' }, [prayerWatchCb, el('span', { text: '24-Hour Prayer Watch: Include me in confidential/anonymous prayer watch prompts when urgent needs arise.' })])
        ])
      ],
      footerNodes: [el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Save Hospitality Fit ✓',
        onClick: () => {
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
          closeShell(true);
          showToast('Contact & hospitality preferences saved.');
        }
      })]
    });
    return;
  }

  // Deck 7: Hard Roads Walked & Growth (Explicit 3-choice buttons)
  p.valleys = p.valleys && typeof p.valleys === 'object' ? p.valleys : {};
  p.learningTracks = Array.isArray(p.learningTracks) ? p.learningTracks : [];
  const valleys = getValleysCatalog();
  const tracks = getLearningTracks();

  const styleSel = el('select', { class: 'select', 'aria-label': 'Preferred way to learn' }, [
    el('option', { value: 'Shadow a mentor on a real shift', text: 'Ride along with a buddy on a real shift (+1 Ride-Along)', selected: p.learningStyle === 'Shadow a mentor on a real shift' }),
    el('option', { value: 'Saturday hands-on workshop', text: 'Hands-on workshop', selected: p.learningStyle === 'Saturday hands-on workshop' }),
    el('option', { value: '1-on-1 coffee mentoring', text: '1-on-1 coffee mentoring', selected: p.learningStyle === '1-on-1 coffee mentoring' }),
    el('option', { value: '5-minute mobile drills', text: 'Short 5-minute practice scenarios', selected: p.learningStyle === '5-minute mobile drills' })
  ]);
  styleSel.addEventListener('change', () => { p.learningStyle = styleSel.value; });

  const bodyHost = el('div', { class: 'data-list' });
  const drawRoadsAndGrowth = () => {
    const panelBody = bodyHost.closest('.shell-body');
    const savedTop = panelBody ? panelBody.scrollTop : 0;
    clear(bodyHost);

    bodyHost.appendChild(el('div', {
      class: 'notice-bar',
      text: 'Strictly Pastors & Care Leads Only (never unlocked by Break-Glass): Choose "Ready to Walk With Someone" only if you are steady, or "Still Healing" so nobody matches you prematurely.'
    }));

    const vGroups = [...new Set(valleys.map(v => v.group || 'Life Roads'))];
    for (const vg of vGroups) {
      bodyHost.appendChild(el('strong', { class: 'block-gap-sm', text: vg }));
      for (const v of valleys.filter(x => (x.group || 'Life Roads') === vg)) {
        const cur = p.valleys[v.id] || 'none';
        bodyHost.appendChild(el('div', { class: 'data-row' }, [
          el('strong', { text: `${v.icon} ${v.label}` }),
          el('div', { class: 'seg-toggle', role: 'group', 'aria-label': `Status for ${v.label}` }, [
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
              onClick: () => { p.valleys[v.id] = 'healing'; drawRoadsAndGrowth(); }
            }),
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(cur === 'ready'),
              text: 'Ready to Walk ✓',
              onClick: () => { p.valleys[v.id] = 'ready'; drawRoadsAndGrowth(); }
            })
          ])
        ]));
      }
    }

    bodyHost.appendChild(el('strong', { class: 'block-gap-md', text: 'How I Prefer to Learn' }));
    bodyHost.appendChild(styleSel);

    bodyHost.appendChild(el('strong', { class: 'block-gap-md', text: 'Where I Want to Learn & Grow' }));
    const tGroups = [...new Set(tracks.map(tr => tr.group || 'Learning'))];
    for (const tg of tGroups) {
      bodyHost.appendChild(el('p', { class: 'muted block-gap-sm', text: tg }));
      bodyHost.appendChild(el('div', { class: 'chip-row' }, tracks.filter(tr => (tr.group || 'Learning') === tg).map(tr => {
        const active = p.learningTracks.includes(tr.id);
        return el('button', {
          type: 'button', class: 'chip-btn', 'aria-pressed': String(active),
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
    title: `Hard Roads Walked (${valleys.length} Roads) & Learning Path`,
    subtitle: 'Consent-Before-Intro Rule: Leaders always ask you privately before introducing anyone',
    bodyNodes: [bodyHost],
    footerNodes: [el('button', {
      type: 'button',
      class: 'btn btn-amber',
      text: 'Save Roads & Growth ✓',
      onClick: () => {
        saveProfileKeepScroll();
        closeShell(true);
        showToast('Life roads & learning preferences saved.');
      }
    })]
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
    { kw: ['car', 'auto', 'mechanic', 'jump'], deckId: 'trades_licenses', chip: '🚗 Auto & Battery Jump' },
    { kw: ['nurse', 'medical', 'emt', 'doctor'], deckId: 'trades_licenses', chip: '🩺 RN / EMT / Medical' },
    { kw: ['budget', 'tax', 'cpa', 'accounting'], deckId: 'trades_licenses', chip: '📊 CPA / Budget Triage' },
    { kw: ['computer', 'tech', 'wi-fi', 'wifi'], deckId: 'trades_licenses', chip: '💻 Wi-Fi & Senior Tech Help' },
    { kw: ['tutor', 'teach', 'school'], deckId: 'trades_licenses', chip: '📚 Tutoring & IEP Advocacy' },
    { kw: ['business', 'owner', 'company'], deckId: 'business_lodging', chip: '🏢 Business / Trade Owner' },
    { kw: ['grief', 'widow', 'loss'], deckId: 'hard_roads', chip: '🕊️ Grief & Loss' },
    { kw: ['cancer', 'hospital', 'surgery'], deckId: 'hard_roads', chip: '🎗️ Illness / Hospital Stay' },
    { kw: ['veteran', 'marine', 'army', 'navy', 'air force', 'first responder', 'police', 'fire'], deckId: 'hard_roads', chip: '🎖️ Military / First Responder' },
    { kw: ['spanish'], deckId: 'languages_doors', chip: '🇲🇽 Spanish Hospitality' },
    { kw: ['hmong'], deckId: 'languages_doors', chip: '🇱🇦 Hmong Bridge' },
    { kw: ['somali'], deckId: 'languages_doors', chip: '🇸🇴 Somali Bridge' },
    { kw: ['asl', 'sign language'], deckId: 'languages_doors', chip: '🤟 ASL / Deaf Bridge' },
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

// ===== VOUCH-A-FRIEND =====
export function openVouchAFriendSheet() {
  const friendIn = el('input', { class: 'input', placeholder: 'Neighbor or friend’s name (e.g., Mark D.)' });
  const skillSel = el('select', { class: 'select', 'aria-label': 'Strength to vouch for' }, [
    el('option', { value: '🔨 Carpentry & Grab-Bars', text: '🔨 Great with handy fixes & home repairs' }),
    el('option', { value: '🍲 Batch Cooking & Baking', text: '🍲 Amazing cook & meal-drop host' }),
    el('option', { value: '🚚 Pickup Truck', text: '🚚 Has a truck/trailer & loves helping move' }),
    el('option', { value: '👋 Walk In With Me Greeter', text: '👋 Warm, steady presence for newcomers' }),
    el('option', { value: '💻 Wi-Fi & Senior Tech Help', text: '💻 Patient tech & phone helper for seniors' })
  ]);
  const noteIn = el('input', { class: 'input', maxlength: '120', placeholder: 'Optional 1-line note (e.g., "Helped us move our fridge in 20 minutes!")' });

  openSheet({
    title: 'Vouch-a-Friend (Quiet Strength Nomination)',
    subtitle: 'Humble people rarely list their own gifts — nominate a friend privately.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', {
          class: 'notice-bar',
          text: 'Consent-First Safeguard: Nothing appears on their card unless they tap "Accept" first. Limited to 3 vouches per week, and Private Mode safety rules are enforced automatically.'
        }),
        el('div', { class: 'field' }, [el('label', { text: 'Who Are You Vouching For?' }), friendIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Gift or Strength You’ve Seen in Action' }), skillSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Short Note (Optional)' }), noteIn])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Send Private Vouch ✓',
        onClick: () => {
          const target = friendIn.value.trim();
          if (!target) { showToast('Please enter your friend’s name.'); return; }
          const me = state.memberHash || 'member_local';
          if (isSafetySeparated(me, target) || !assertPairSafe(me, target)) {
            closeShell(true);
            showToast('Unable to send a vouch to that recipient right now.');
            return;
          }
          const weekAgo = Date.now() - 7 * 86400000;
          const sentLog = idbGet(VOUCH_SENT_LOG_KEY, []).filter(ts => ts >= weekAgo);
          if (sentLog.length >= 3) {
            showToast('Weekly limit reached (3 vouches per 7 days) to keep nominations thoughtful.');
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
          showToast(`Private vouch sent to ${target} — nothing shows until they accept.`);
          notify();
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
    privacyPromise: 'Zero data sales, zero behavioral advertising, zero GPS location tracking.',
    servicesThatProcessYourData: [
      { processor: 'Cloudflare Pages, Workers & Database', purpose: 'Core app hosting, sign-in protection, and care coordination' },
      { processor: cfg.smsProviderName || 'Church-Designated Text Carrier (Only If Opted In)', purpose: 'Optional care & severe weather text alerts' },
      { processor: 'Third-Party Ad Networks or Data Brokers', purpose: 'NONE — Strictly prohibited' }
    ],
    profile: {
      monthlyCap: state.profile.monthlyCap,
      sabbathDay: state.profile.sabbathDay,
      rhythmBaseline: state.profile.rhythmBaseline,
      rotatingShifts: Boolean(state.profile.rotatingShifts),
      pinchHitterOptIn: Boolean(state.profile.pinchHitterOptIn),
      openDays: state.profile.openDays,
      workCorridor: state.profile.workCorridor,
      alertDiet: state.profile.alertDiet,
      personalQuietWindow: state.profile.personalQuietWindow,
      smsOptOuts: state.profile.smsOptOuts,
      smsConsentCategories: state.profile.smsConsentCategories,
      spokenLanguages: state.profile.spokenLanguages,
      languageLevels: state.profile.languageLevels,
      communityBridges: state.profile.communityBridges,
      gateObserverRoles: state.profile.gateObserverRoles,
      customGifts: state.profile.customGifts,
      skills: state.profile.skills,
      certifications: state.profile.certifications,
      shedItems: state.profile.shedItems,
      hasLocalKeyHolder: Boolean(state.profile.hasLocalKeyHolder)
    },
    myCareDecks: ds.selectedChips,
    privacyLocksByDeck: ds.privacyByDeck
  };
}

function downloadMyInfoJson() {
  const payload = buildPortableDataSnapshot();
  const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `splice-my-info-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  const receipts = idbGet(DSAR_AUDIT_KEY, []);
  receipts.unshift({
    requestHash: `dsar_export_${Date.now()}`,
    actionType: 'PORTABILITY_EXPORT',
    fulfilledAt: new Date().toISOString(),
    retainUntil: new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10)
  });
  idbSet(DSAR_AUDIT_KEY, receipts.slice(0, 100));
  showToast('Downloaded your complete Splice info + service processor list.');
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
  state.profile.skills = [];
  state.profile.certifications = [];
  state.profile.shedItems = [];
  state.profile.customGifts = [];
  state.profile.gateObserverRoles = [];
  state.profile.consentHealthSave = false;
  state.profile.consentHealthShare = false;
  state.profile.hasLocalKeyHolder = false;
  saveProfile();
  emitBus('sign_out', { reason: 'leave_cleanly' });
  showToast('Personal profile & local tokens wiped cleanly. Text opt-out & safety locks stay active.');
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

// ===== SUB-VIEW 1: 7-DECK SINGLE-OPEN ZERO-BOUNCE MY CARE & SERVE CARD =====
export function renderMyCareCardView(container) {
  const p = state.profile;
  p.customGifts = Array.isArray(p.customGifts) ? p.customGifts : [];
  p.gateObserverRoles = Array.isArray(p.gateObserverRoles) ? p.gateObserverRoles : [];

  // Transparent Sync Banner + iOS Safari 7-Day Warning
  const iosWarning = isIosNonStandalone();
  container.appendChild(el('div', {
    class: iosWarning ? 'notice-bar notice-amber card-spaced' : 'notice-bar card-spaced',
    role: 'status'
  }, [
    el('strong', { text: iosWarning ? 'Saved in Safari Only: ' : 'Local-First Private Storage: ' }),
    el('span', {
      text: iosWarning
        ? 'Apple clears Safari browser data after 7 quiet days. Sign in or tap Share → Add to Home Screen to keep your Care Card permanently.'
        : 'Your choices save instantly on this device and stay locked to your chosen visibility level.'
    })
  ]));

  const dsInit = getDeckState();
  const inbox = idbGet(VOUCH_INBOX_KEY, []).filter(v => v.status === 'pending' && !(dsInit.mutedVouchers || []).includes(v.fromName));
  if (inbox.length) {
    const v = inbox[0];
    container.appendChild(el('div', { class: 'card card-amber card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('strong', { text: `💛 Someone Vouched for You: ${v.skill}` }),
        el('span', { class: 'badge badge-amber', text: 'Private Until You Accept' })
      ]),
      v.note ? el('p', { class: 'muted', text: `"${v.note}"` }) : null,
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Accept onto My Card ✓',
          onClick: () => {
            v.status = 'accepted';
            idbSet(VOUCH_INBOX_KEY, idbGet(VOUCH_INBOX_KEY, []).map(item => item.id === v.id ? v : item));
            const cur = getDeckState();
            const list = cur.selectedChips.heart_hospitality || [];
            if (!list.includes(v.skill)) cur.selectedChips.heart_hospitality = [...list, v.skill];
            saveDeckState(cur);
            showToast('Added to your My Care card!');
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'No Thanks',
          onClick: () => {
            v.status = 'declined';
            idbSet(VOUCH_INBOX_KEY, idbGet(VOUCH_INBOX_KEY, []).map(item => item.id === v.id ? v : item));
            notify();
          }
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: 'Mute Sender',
          onClick: () => {
            const cur = getDeckState();
            cur.mutedVouchers = [...new Set([...(cur.mutedVouchers || []), v.fromName])];
            saveDeckState(cur);
            showToast('Muted silently.');
            notify();
          }
        })
      ])
    ].filter(Boolean)));
  }

  // Readiness Meter Host (updates in-place without full page re-render)
  const meterHost = el('div', { class: 'block-gap-sm' });
  const drawReadinessMeter = () => {
    clear(meterHost);
    const r = computeReadinessStage(getDeckState());
    meterHost.appendChild(el('div', { class: 'stack-row' }, [
      el('span', { class: r.badgeCls, text: r.label }),
      el('span', { class: 'muted', text: r.hint })
    ]));
    meterHost.appendChild(el('div', { class: 'meter-track', 'aria-hidden': 'true' }, [
      el('div', { class: `meter-fill ${r.fillCls}` })
    ]));
  };

  const corridorSel = el('select', { class: 'select', 'aria-label': 'Home or daily commute corridor' }, [
    el('option', { value: '', text: 'Choose your neighborhood or daily commute area…' }),
    ...COMMUTE_CORRIDORS.map(c => el('option', { value: c, text: c, selected: p.workCorridor === c }))
  ]);
  corridorSel.addEventListener('change', () => {
    p.workCorridor = corridorSel.value;
    saveProfileKeepScroll();
    drawReadinessMeter();
    showToast('Area saved — matches nearby errands & weather check-ins.');
  });

  const SpeechRec = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const canDictate = Boolean(SpeechRec) && (typeof navigator === 'undefined' || navigator.onLine);
  const voiceControls = el('div', { class: 'stack-row block-gap-sm' });

  const decksHost = el('div', { class: 'data-list' });

  if (canDictate) {
    const micBtn = el('button', {
      type: 'button',
      class: 'btn btn-harbor btn-sm',
      text: '🎙️ Speak to Light Up Chips (18+)',
      onClick: () => {
        try {
          const rec = new SpeechRec();
          rec.lang = state.lang || 'en';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          if ('processLocally' in rec) rec.processLocally = true;
          micBtn.disabled = true;
          micBtn.textContent = 'Listening… say tools, skills, or languages';
          rec.onresult = evt => {
            const transcript = evt.results?.[0]?.[0]?.transcript || '';
            const matches = matchSpokenTextToChips(transcript);
            if (!matches.length) {
              showToast(`Heard "${transcript}" — tap any matching chip below.`);
              return;
            }
            const cur = getDeckState();
            for (const m of matches) {
              const prev = cur.selectedChips[m.deckId] || [];
              if (!prev.includes(m.chip)) cur.selectedChips[m.deckId] = [...prev, m.chip];
            }
            saveDeckState(cur);
            drawReadinessMeter();
            drawDecks();
            showToast(`Lit up ${matches.length} chip${matches.length === 1 ? '' : 's'} from your voice!`);
          };
          rec.onerror = () => showToast('Dictation paused — tap any chip directly below.');
          rec.onend = () => {
            micBtn.disabled = false;
            micBtn.textContent = '🎙️ Speak to Light Up Chips (18+)';
          };
          rec.start();
        } catch {
          showToast('Voice dictation unavailable on this device — tap chips directly.');
        }
      }
    });
    voiceControls.appendChild(micBtn);
  }

  voiceControls.appendChild(el('button', {
    type: 'button',
    class: 'btn btn-neutral btn-sm',
    text: '💛 Vouch-a-Friend',
    onClick: openVouchAFriendSheet
  }));

  const clearanceBadge = formatChurchVerifiedBadge(p.clearances);

  container.appendChild(el('div', { class: 'card card-emerald card-spaced' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'My Care & Serve Card (7 Focused Decks)' }),
        el('p', { class: 'muted', text: 'Open one deck at a time, tap chips that fit your season, and tap "Save & Next Deck →" with zero scrolling jumps.' })
      ]),
      el('span', { class: clearanceBadge.active ? 'badge badge-emerald' : 'badge', text: clearanceBadge.label })
    ]),
    meterHost,
    el('div', { class: 'field block-gap-sm' }, [
      el('label', { text: 'My Neighborhood or Daily Commute Area' }),
      corridorSel
    ]),
    voiceControls
  ]));

  // Build compact inline follow-ups ONLY for the currently active deck
  function buildInlineDeckFollowups(deck, ds) {
    const selected = ds.selectedChips[deck.id] || [];
    const wrap = el('div', { class: 'data-list block-gap-sm' });

    if (deck.id === 'rhythm_comfort') {
      const backupCb = el('input', { type: 'checkbox', checked: Boolean(p.pinchHitterOptIn) });
      backupCb.addEventListener('change', () => {
        p.pinchHitterOptIn = backupCb.checked;
        saveProfileKeepScroll();
        showToast(backupCb.checked
          ? 'Opted in as a Short-Notice Backup Helper (sensitive roles still require active church clearance).'
          : 'Short-Notice Backup Helper turned off.');
      });

      const shiftCb = el('input', { type: 'checkbox', checked: Boolean(p.rotatingShifts) });
      shiftCb.addEventListener('change', () => {
        p.rotatingShifts = shiftCb.checked;
        if (shiftCb.checked) p.rhythmBaseline = 'rotating_shift';
        saveProfileKeepScroll();
        saveDeckState(getDeckState());
        showToast(shiftCb.checked ? 'Rotating / Sunday shift rhythm saved — midweek options prioritized.' : 'Standard weekly rhythm restored.');
      });

      wrap.appendChild(el('label', { class: 'check-tile' }, [
        backupCb,
        el('span', { text: 'Call me in a short-notice backup moment (Sunday kids, greeting, or tech — youth/kids roles notify cleared volunteers only).' })
      ]));
      wrap.appendChild(el('label', { class: 'check-tile' }, [
        shiftCb,
        el('span', { text: 'I work rotating or Sunday shifts (Healthcare, Trades, Public Safety, Logistics) — highlight weekday tables & care rhythms.' })
      ]));
    }

    if (deck.id === 'business_lodging') {
      const obsHost = el('div', { class: 'chip-row' });
      const drawObservers = () => {
        clear(obsHost);
        for (const role of GATE_OBSERVER_OPTIONS) {
          const on = p.gateObserverRoles.includes(role);
          obsHost.appendChild(el('button', {
            type: 'button',
            class: 'chip-btn',
            'aria-pressed': String(on),
            text: on ? `${role} ✓` : role,
            onClick: () => {
              p.gateObserverRoles = on
                ? p.gateObserverRoles.filter(r => r !== role)
                : [...p.gateObserverRoles, role];
              drawObservers();
              saveProfileKeepScroll();
            }
          }));
        }
      };
      drawObservers();

      wrap.appendChild(el('div', { class: 'brief-box' }, [
        el('strong', { text: 'Everyday Eyes & Ears (Community Roles — Optional)' }),
        el('p', { class: 'muted block-gap-sm', text: 'Roles that spot new or hurting neighbors early. Strict privacy wall: zero student, patient, or customer names ever enter Splice.' }),
        obsHost
      ]));
    }

    if (deck.id === 'languages_doors' && selected.length > 0) {
      p.languageLevels = p.languageLevels && typeof p.languageLevels === 'object' ? p.languageLevels : {};
      for (const chip of selected.slice(0, 4)) {
        const langName = CHIP_TO_LANGUAGE_NAME[chip] || chip;
        if (!p.languageLevels[langName]) p.languageLevels[langName] = 'everyday';
        const lvlSel = el('select', { class: 'select', 'aria-label': `Comfort level for ${langName}` },
          LANGUAGE_LEVEL_OPTIONS.map(opt =>
            el('option', { value: opt.value, text: opt.label, selected: p.languageLevels[langName] === opt.value })
          )
        );
        lvlSel.addEventListener('change', () => {
          p.languageLevels[langName] = lvlSel.value;
          saveProfileKeepScroll();
          saveDeckState(getDeckState());
        });
        wrap.appendChild(el('div', { class: 'lang-level-row' }, [
          el('strong', { text: `${langName} Level` }),
          lvlSel
        ]));
      }
    }

    if (deck.id === 'hard_roads' && selected.length > 0) {
      const roadMap = ds.roadStatusByChip || {};
      wrap.appendChild(el('p', { class: 'muted', text: 'For each road selected above, choose your exact readiness (Pastors Only):' }));
      for (const chip of selected) {
        const current = roadMap[chip] || 'healing';
        wrap.appendChild(el('div', { class: 'data-row' }, [
          el('strong', { text: chip }),
          el('div', { class: 'seg-toggle', role: 'group', 'aria-label': `Readiness for ${chip}` }, [
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(current === 'healing'),
              text: 'Still Healing',
              onClick: () => {
                const cur = getDeckState();
                cur.roadStatusByChip = { ...(cur.roadStatusByChip || {}), [chip]: 'healing' };
                saveDeckState(cur);
                drawDecks();
              }
            }),
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': String(current === 'ready'),
              text: 'Ready to Walk ✓',
              onClick: () => {
                const cur = getDeckState();
                cur.roadStatusByChip = { ...(cur.roadStatusByChip || {}), [chip]: 'ready' };
                saveDeckState(cur);
                drawDecks();
              }
            }),
            el('button', {
              type: 'button',
              class: 'seg-btn',
              'aria-pressed': 'false',
              text: 'Remove',
              onClick: () => {
                const cur = getDeckState();
                cur.selectedChips.hard_roads = (cur.selectedChips.hard_roads || []).filter(c => c !== chip);
                delete cur.roadStatusByChip[chip];
                saveDeckState(cur);
                drawReadinessMeter();
                drawDecks();
              }
            })
          ])
        ]));
      }
    }

    return wrap.childNodes.length ? wrap : null;
  }

  function buildDeckSummaries() {
    const readyRoadsCount = Object.values(p.valleys || {}).filter(v => v === 'ready').length;
    const bizCount = [p.businessOwner, p.motelOwner, p.donatedCrisisRelief, p.fairChanceHiring, p.careerCoaching, p.shortTermHospitalityRoom, p.accreditedHostHomeInterest].filter(Boolean).length;
    return {
      rhythm_comfort: `${p.monthlyCap || 2}/mo · Sabbath: ${p.sabbathDay || 'Sunday'}${p.rotatingShifts ? ' · Rotating Shifts' : ''}`,
      trades_licenses: `${(p.skills || []).length} skill(s) · ${(p.certifications || []).length} cert(s)${p.mentorShadowOpen ? ' · +1 Ride-Along' : ''}`,
      garage_gear: (p.shedItems || []).length ? `${p.shedItems.length} standby Shed item(s)` : 'Standby garage items',
      business_lodging: `${bizCount} business/lodging · ${(p.gateObserverRoles || []).length} community role(s)`,
      languages_doors: `${(p.spokenLanguages || ['English']).length} language(s) · ${(p.communityBridges || []).length} bridge(s)`,
      heart_hospitality: `Contact: ${p.preferredContact || 'text'} · Shared Tables & Welcome`,
      hard_roads: readyRoadsCount ? `${readyRoadsCount} Ready road(s)` : 'Private life roads & growth'
    };
  }

  function drawDecks(scrollToDeckId = '') {
    clear(decksHost);
    const ds = getDeckState();
    const deckSummaries = buildDeckSummaries();

    MY_CARE_DECKS.forEach((deck, idx) => {
      const selected = ds.selectedChips[deck.id] || [];
      const privacyVal = ds.privacyByDeck?.[deck.id] || deck.defaultPrivacy;
      const isOpen = activeDeckId === deck.id;
      const nextDeck = MY_CARE_DECKS[idx + 1] || null;

      const privSel = el('select', { class: 'select', 'aria-label': `Privacy lock for ${deck.title}` },
        PRIVACY_LEVELS.map(pl => el('option', { value: pl.value, text: pl.label, selected: privacyVal === pl.value }))
      );
      privSel.addEventListener('change', () => {
        const cur = getDeckState();
        cur.privacyByDeck = { ...(cur.privacyByDeck || {}), [deck.id]: privSel.value };
        saveDeckState(cur);
        showToast(`Privacy updated for ${deck.title}.`);
      });

      const chipGrid = el('div', { class: 'chip-row block-gap-sm' }, deck.chips.map(chip => {
        const active = selected.includes(chip);
        return el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': String(active),
          text: active ? `${chip} ✓` : chip,
          onClick: () => {
            const cur = getDeckState();
            const prev = cur.selectedChips[deck.id] || [];
            cur.selectedChips[deck.id] = active ? prev.filter(x => x !== chip) : [...prev, chip];
            saveDeckState(cur);
            drawReadinessMeter();
            drawDecks();
          }
        });
      }));

      const inlineFollowups = isOpen ? buildInlineDeckFollowups(deck, ds) : null;

      const deckCard = el('section', {
        id: `deck_${deck.id}`,
        class: 'deck-accordion'
      }, [
        el('button', {
          type: 'button',
          class: 'deck-summary',
          'aria-expanded': String(isOpen),
          onClick: () => {
            activeDeckId = isOpen ? '' : deck.id;
            drawDecks();
          }
        }, [
          el('div', {}, [
            el('strong', { text: `${deck.icon} ${deck.title}` }),
            el('p', { class: 'muted', text: `${selected.length ? `${selected.length} selected · ` : ''}${deckSummaries[deck.id] || deck.payback}` })
          ]),
          el('span', { class: selected.length ? 'badge badge-emerald' : 'badge', text: isOpen ? 'Open ▾' : (selected.length ? `${selected.length} Active` : 'Open ▸') })
        ]),
        isOpen
          ? el('div', { class: 'deck-body' }, [
              el('div', { class: 'card-head block-gap-sm' }, [
                el('p', { class: 'muted', text: deck.payback }),
                el('div', { class: 'stack-row' }, [
                  el('button', {
                    type: 'button',
                    class: 'btn btn-neutral btn-sm',
                    text: deck.detailBtnLabel,
                    onClick: () => openDeckDeepDetailsSheet(deck.id)
                  }),
                  privSel
                ])
              ]),
              chipGrid,
              inlineFollowups,
              el('div', { class: 'stack-row block-gap-md' }, [
                el('button', {
                  type: 'button',
                  class: 'btn btn-amber btn-sm',
                  text: nextDeck ? `Save & Next Deck (${idx + 2}/7) →` : 'Save All 7 Decks ✓',
                  onClick: () => {
                    saveProfileKeepScroll();
                    saveDeckState(getDeckState());
                    if (nextDeck) {
                      activeDeckId = nextDeck.id;
                      drawReadinessMeter();
                      drawDecks(nextDeck.id);
                    } else {
                      activeDeckId = '';
                      drawReadinessMeter();
                      drawDecks();
                      showToast('My Care & Serve Card saved!');
                    }
                  }
                })
              ])
            ].filter(Boolean))
          : null
      ]);

      decksHost.appendChild(deckCard);
    });

    if (scrollToDeckId) {
      requestAnimationFrame(() => {
        const node = document.getElementById(`deck_${scrollToDeckId}`);
        if (node) node.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  }

  drawReadinessMeter();
  drawDecks();
  container.appendChild(decksHost);

  // "+ Add Something Else I Can Offer" Custom Gifts (Locked pastors_only, regulated check, max 5 tags)
  const customHost = el('div', { class: 'card block-gap-md' });
  const drawCustomGifts = () => {
    clear(customHost);
    const gifts = Array.isArray(p.customGifts) ? p.customGifts : [];
    const customIn = el('input', {
      class: 'input',
      maxlength: '40',
      placeholder: 'e.g., Sewing/mending, guitar for seniors, hauling brush (max 40 chars)'
    });
    const warnEl = el('div', { class: 'notice-bar notice-amber block-gap-sm', hidden: true });

    customHost.appendChild(el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: '+ Add Something Else I Can Offer' }),
        el('p', { class: 'muted', text: `Strictly Pastors & Care Leads Only (never posted publicly). Up to 5 custom gifts (${gifts.length}/5).` })
      ]),
      el('span', { class: 'badge badge-harbor', text: '🔒 Pastors Only' })
    ]));

    if (gifts.length) {
      customHost.appendChild(el('div', { class: 'chip-row block-gap-sm' }, gifts.map(tag =>
        el('button', {
          type: 'button',
          class: 'chip-btn',
          'aria-pressed': 'true',
          text: `${tag} ✕`,
          title: 'Tap to remove custom gift',
          onClick: () => {
            p.customGifts = p.customGifts.filter(g => g !== tag);
            saveProfileKeepScroll();
            drawReadinessMeter();
            drawCustomGifts();
          }
        })
      )));
    }

    customHost.appendChild(el('div', { class: 'stack-row block-gap-sm' }, [
      customIn,
      el('button', {
        type: 'button',
        class: 'btn btn-amber btn-sm',
        disabled: gifts.length >= 5,
        text: gifts.length >= 5 ? '5/5 Limit Reached' : 'Add Privately',
        onClick: () => {
          const check = sanitizeCustomGiftTag(customIn.value);
          if (!check.ok) {
            warnEl.textContent = check.warning;
            warnEl.hidden = false;
            return;
          }
          warnEl.hidden = true;
          if (p.customGifts.includes(check.tag)) {
            showToast('Already on your card.');
            return;
          }
          p.customGifts = [...p.customGifts, check.tag].slice(0, 5);
          saveProfileKeepScroll();
          drawReadinessMeter();
          drawCustomGifts();
          showToast(`Added "${check.tag}" privately for Pastors & Care Leads.`);
        }
      })
    ]));
    customHost.appendChild(warnEl);
  };
  drawCustomGifts();
  container.appendChild(customHost);
}

// ===== SUB-VIEW 2: ALERTS & BOUNDARIES =====
export function renderAlertsAndBoundariesView(container) {
  const p = state.profile;
  const pq = p.personalQuietWindow || { enabled: false, startHour: 20, endHour: 9 };
  p.smsConsentCategories = p.smsConsentCategories || {
    events_tables: true,
    serving_shifts: true,
    weather_urgent: true
  };

  const dietSel = el('select', { class: 'select', 'aria-label': 'Alert Diet' }, [
    el('option', { value: 'critical', text: '1. Critical Only (Severe Weather Check-In & Immediate Crisis)', selected: p.alertDiet === 'critical' }),
    el('option', { value: 'weekly', text: '2. Weekly Summary + Matched Favors (Recommended)', selected: (p.alertDiet || 'weekly') === 'weekly' }),
    el('option', { value: 'browse', text: '3. Browse Only — Zero Pings (I’ll check in when ready)', selected: p.alertDiet === 'browse' })
  ]);
  dietSel.addEventListener('change', () => {
    p.alertDiet = dietSel.value;
    saveProfileKeepScroll();
    showToast('Alert Diet saved.');
  });

  const shiftQuietCb = el('input', { type: 'checkbox', checked: Boolean(pq.enabled) });
  const startSel = el('select', { class: 'select', 'aria-label': 'Quiet window start hour' },
    Array.from({ length: 24 }, (_, h) => el('option', {
      value: String(h),
      text: `${h === 0 ? 12 : (h > 12 ? h - 12 : h)}:00 ${h >= 12 ? 'PM' : 'AM'}`,
      selected: Number(pq.startHour) === h
    }))
  );
  const endSel = el('select', { class: 'select', 'aria-label': 'Quiet window end hour' },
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
    saveProfileKeepScroll();
    showToast(shiftQuietCb.checked ? 'Personal shift/nap quiet window active.' : 'Personal quiet window turned off.');
  };
  shiftQuietCb.addEventListener('change', saveQuietWindow);
  startSel.addEventListener('change', saveQuietWindow);
  endSel.addEventListener('change', saveQuietWindow);

  const tcpaCategories = [
    { key: 'events_tables', label: 'Events, Calendar Reminders & Shared Tables' },
    { key: 'serving_shifts', label: 'Serving Needs & Short-Notice Backup Requests' },
    { key: 'weather_urgent', label: 'Severe Weather Roll Call & Urgent Care Alerts' }
  ];

  const seasonDateIn = el('input', {
    type: 'date',
    class: 'input',
    value: p.seasonOffUntil || '',
    'aria-label': 'Take a season off until date'
  });
  seasonDateIn.addEventListener('change', () => {
    p.seasonOffUntil = seasonDateIn.value;
    saveProfileKeepScroll();
    showToast(seasonDateIn.value ? `Season Off active until ${seasonDateIn.value} — rest well.` : 'Season Off cleared.');
  });

  container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
    el('h2', { text: 'Alert Diet, Quiet Hours & Text Categories' }),
    el('p', { class: 'muted', text: `Routine texts are held between 8:00 PM and 9:00 AM (${p.timezone || 'America/Chicago'}), capped at 2 routine nudges/week, and never used for fundraising. Turning off one category never blocks storm alerts.` }),
    el('div', { class: 'data-list block-gap-sm' }, [
      el('div', { class: 'field' }, [el('label', { text: 'My Alert Diet' }), dietSel]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Independent Text Alert Categories (Opt Out Anytime)' }),
        el('div', { class: 'check-grid' }, tcpaCategories.map(cat => {
          const cb = el('input', { type: 'checkbox', checked: p.smsConsentCategories[cat.key] !== false });
          cb.addEventListener('change', () => {
            p.smsConsentCategories[cat.key] = cb.checked;
            saveProfileKeepScroll();
            showToast(`${cat.label}: ${cb.checked ? 'ON' : 'Opted Out'}.`);
          });
          return el('label', { class: 'check-tile' }, [cb, el('span', { text: cat.label })]);
        }))
      ]),
      el('label', { class: 'check-tile' }, [
        shiftQuietCb,
        el('span', { text: 'Personal Shift-Worker / Nap Quiet Window (e.g., Night-Shift Nurse 8:00 AM – 4:00 PM)' })
      ]),
      el('div', { class: 'stack-row' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Quiet From' }), startSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Until' }), endSel])
      ])
    ])
  ]));

  container.appendChild(el('div', { class: 'card card-spaced' }, [
    el('h2', { text: 'Rest, Sabbath & Season Off' }),
    el('p', { class: 'muted', text: 'Zero guilt, zero explanation needed. Taking a break keeps serving joyful.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: state.quietWeek ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: state.quietWeek ? 'Quiet Week: ON ✓' : 'Take a Quiet Week (7 Days)',
        onClick: () => { toggleQuietWeek(); showToast(state.quietWeek ? 'Quiet Week active.' : 'Quiet Week ended.'); }
      }),
      el('button', {
        type: 'button',
        class: state.responderQr ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
        text: state.responderQr ? 'Field ID: Pinned ✓' : 'Show Field Responder ID',
        onClick: () => { toggleResponderQr(); showToast(state.responderQr ? 'Field ID pinned.' : 'Field ID hidden.'); }
      })
    ]),
    el('div', { class: 'field block-gap-md' }, [
      el('label', { text: 'Take a Season Off Until (New Baby, Travel, Exam Season, Recovery)' }),
      seasonDateIn
    ])
  ]));

  container.appendChild(el('div', { class: 'card' }, [
    el('h2', { text: 'Device Safety, Download My Info & Leave Cleanly' }),
    el('p', { class: 'muted', text: 'Each adult should use their own login — never share one account across spouses. Export a full copy, sign out of shared devices, or wipe your profile cleanly.' }),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-harbor btn-sm',
        text: '📥 Download My Info',
        onClick: downloadMyInfoJson
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Sign Out All My Devices',
        onClick: () => openSafetyGate({
          title: 'Sign Out of All Devices?',
          warning: 'This immediately invalidates active sessions on shared tablets, phones, or computers so nobody else can access your Care Card.',
          confirmLabel: 'Sign Out All Devices',
          onConfirm: executeSignOutAllDevices
        })
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-rose-outline btn-sm',
        text: 'Leave Cleanly & Delete Profile',
        onClick: () => openSafetyGate({
          title: 'Leave Cleanly & Delete Personal Data?',
          warning: 'This permanently wipes your My Care card, preferences, and local storage on this device (backups clear within 45 days). Your text opt-out lock, private safety locks, and 7-year IRS benevolence records remain legally protected.',
          confirmLabel: 'Confirm Clean Exit',
          onConfirm: executeLeaveCleanly
        })
      })
    ])
  ]));
}