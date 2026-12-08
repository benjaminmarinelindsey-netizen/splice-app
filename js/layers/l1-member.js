import { el, clear, showToast, createTrustFooter } from '../core/dom.js';
import { botanicalDivider } from '../core/art.js';
import {
  state, getTenant, getConfig, getAreaLabel, getActiveStateCode, getResponseWindow,
  isPlaceholderPhone, isIosNonStandalone,
  toggleQuietWeek, setHorizonDays,
  saveProfile, pushCareQueueItem, cancelCareQueueItem,
  pushValleyBridgeRequest, notify
} from '../core/state.js';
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
import {
  openIntakeWizard, openSheet, openQuickCard, openConflictRedirect, closeShell,
  createDignityPledgeBanner
} from '../core/shells.js';
import { makeHowLinkBtn } from './l3-field-manual.js';
import { renderAccessibilityAndPorchCard } from './l1-accessibility.js';
import { renderDiscipleshipAndShape } from './l1-discipleship.js';
import { enqueueOfflineAction } from '../core/offline-queue.js';
import {
  renderMyCareCardView, renderAlertsAndBoundariesView, isMyCareStarterComplete
} from './l1-my-care.js';
import { openUnifiedPostHelpSheet } from './l1-post-help.js';
import {
  renderWeekendConnectionCard, renderTableForSixCard,
  renderErrandRadarAndFreeGear, renderLifeStageBridgesCard,
  openShedPoliciesAndBorrowSheet, openNearbyAddOnSheet,
  openSecondOrderRippleSheet
} from './l1-service-sync.js';
import { renderResiliencyAndGrowthSuite } from './l1-resiliency.js';
import { filterSafePairs } from '../services/safety.js';
import { evaluateOutboundNudge } from '../services/notify-governor.js';
import { getDemoChurchCalendarEvents, formatCalendarEventWhen } from '../services/connectors.js';

const PORCH_STORAGE_KEY = 'splice_v18_porch_circle';
const CARE_PAGES_STORAGE_KEY = 'splice_v184_care_pages';
const THANKS_STORAGE_KEY = 'splice_v184_thanks_log';
const TABLES_STORAGE_KEY = 'splice_v19_open_tables';
const MEMBER_SHED_KEY = 'splice_v191_member_shed';
const CAL_REMINDERS_KEY = 'splice_v198_cal_reminders';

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

const SEASONAL_SHED_CALL = [
  { id: 'sc1', season: 'Winter High Demand', item: 'Safe Space Heaters (Tip-Over Auto-Shutoff)', need: '3 loaners ready for furnace outages' },
  { id: 'sc2', season: 'Winter High Demand', item: 'Ice-Melt Spreaders & Roof Rakes', need: '2 neighbor loaners on standby' },
  { id: 'sc3', season: 'Year-Round Recovery', item: 'Portable Wheelchair Ramp (6–8 ft) & Shower Bench', need: '1 extra for hospital discharge week' }
];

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
    neighborhoodLabel: 'Northside · St. Michael',
    allergies: 'Nut-free · Mild spice',
    porchNotes: 'Leave in blue cooler by side garage door. No need to knock—resting 2–4 PM.',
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
    neighborhoodLabel: 'West Corridor',
    allergies: 'Dairy-light preferred',
    porchNotes: 'Front porch bench drop—text when leaving so we can grab it inside.',
    freezerFull: false,
    lowEnergyDay: false,
    slots: [
      { id: 's4', category: 'Meal', title: 'Week 1 · Family Dinner Drop', windowLabel: 'Fri 5:30 PM', status: 'open', claimedBy: null },
      { id: 's5', category: 'Meal', title: 'Week 2 · Breakfast Basket', windowLabel: 'Next Sun 8:30 AM', status: 'open', claimedBy: null }
    ]
  }
];

const DEFAULT_TABLES = [
  { id: 't1', title: 'Friday Porch Chili & Firepit', vibe: 'Porch Meal', when: 'Fri · 6:00 PM', area: 'Northside', seatsTotal: 6, seatsTaken: 3, approvalMode: 'instant', tableAngel: false, coPilot: false, joined: false },
  { id: 't2', title: 'Sunday Post-Service Soup Table', vibe: 'Sunday Lunch', when: 'Sun · 12:15 PM', area: 'West Corridor', seatsTotal: 8, seatsTaken: 3, approvalMode: 'instant', tableAngel: false, coPilot: false, joined: false }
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
    return { cls: 'badge badge-harbor', text: 'Tier 2: Cleared' };
  }
  if (/partner|licensed/i.test(item.tier || '')) {
    return { cls: 'badge badge-amber', text: 'Tier 3: Partner' };
  }
  return { cls: 'badge badge-emerald', text: 'Tier 1: Porch' };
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
  days.push({ key: 'flexible', label: 'Flexible / Anytime' });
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
  openNeeds: [
    { id: 'n1', title: 'Porch Meal Drop — Post-Surgery Family', window_label: 'Thu 5:00–6:00 PM', dayTag: 'thu', quick15: true, fromHome: false, kidFriendly: true, sandwichGen: false, tier: 'Porch Drop (No Entry Needed)', category: 'meals', outdoor: false, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n2', title: 'Snow Shovel — Senior Driveway', window_label: 'Tomorrow Morning', dayTag: 'tomorrow', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: true, tier: 'Outdoor Helper', category: 'yard', outdoor: true, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: true },
    { id: 'n3', title: 'Prepaid Grocery Pickup & Porch Drop', window_label: 'Sat 10:00 AM–12:00 PM', dayTag: 'sat', quick15: true, fromHome: false, kidFriendly: true, sandwichGen: false, tier: 'Porch Drop (No Entry Needed)', category: 'meals', outdoor: false, hazardous: false, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n4', title: 'Ride to Outpatient Follow-Up', window_label: 'Fri 9:30 AM', dayTag: 'fri', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: false, tier: 'Vetted Church Driver', category: 'rides', outdoor: false, hazardous: true, requiresHnoa: true, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n5', title: 'Encouragement Card & Phone Check-In (Homebound)', window_label: 'Today · From Home', dayTag: 'today', quick15: true, fromHome: true, kidFriendly: true, sandwichGen: false, tier: 'From Home / Phone or Card', category: 'pets', outdoor: false, hazardous: false, shadowSpot: false, shadowTaken: false, status: 'open', simulateConflict: false },
    { id: 'n6', title: 'Evening Senior Companionship Visit While Family Attends Game', window_label: 'Fri 6:00–8:30 PM', dayTag: 'fri', quick15: false, fromHome: false, kidFriendly: false, sandwichGen: true, tier: 'Evening / Weekend Swap', category: 'fixes', outdoor: false, hazardous: false, shadowSpot: true, shadowTaken: false, status: 'open', simulateConflict: false }
  ],
  gearItems: [
    { id: 'g1', name: 'Knee Scooter & Crutches Set', status: 'Available', holder: 'Church Care Closet', motorized: false, fairDraw: false },
    { id: 'g2', name: 'Portable Wheelchair Ramp (6 ft)', status: 'Available', holder: 'Care Team Garage', motorized: false, fairDraw: false },
    { id: 'g3', name: 'Inverter Generator (High-Demand Storm Loaner)', status: 'Available', holder: 'Church Shed', motorized: true, fairDraw: true }
  ],
  prayers: [
    { id: 'p1', text: 'Recovering smoothly after knee replacement — grateful for the meal drops.', scope: 'Church Family', count: 6, prayed: false, flagged: false, answered: true, praiseNote: 'Walking without crutches this week — thank you for praying!' },
    { id: 'p2', text: 'Wisdom for an upcoming job interview this Thursday.', scope: 'Church Family', count: 4, prayed: false, flagged: false, answered: false }
  ],
  groups: CUSTOM_CHURCH_GROUPS.map(g => ({ ...g })),
  shelfFilter: 'All'
};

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
function loadTables() { return loadJsonKey(TABLES_STORAGE_KEY, DEFAULT_TABLES.map(tItem => ({ ...tItem }))); }
function saveTables(list) { saveJsonKey(TABLES_STORAGE_KEY, list); }
function loadMemberShed() { return loadJsonKey(MEMBER_SHED_KEY, []); }
function saveMemberShed(list) { saveJsonKey(MEMBER_SHED_KEY, list); }

function getVisibleChurchEvents() {
  const cfg = getConfig();
  if (Array.isArray(cfg.syncedEvents) && cfg.syncedEvents.length) {
    return cfg.syncedEvents;
  }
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
      showToast('Event text reminders are opted out in Alerts & Boundaries — use 📅 .ics to add to your phone calendar instead.');
      return;
    }
  }
  map[ev.id] = !cur;
  saveJsonKey(CAL_REMINDERS_KEY, map);
  showToast(!cur
    ? `24h reminder set for "${ev.title}" (respects 8 PM–9 AM quiet hours).`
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
  utter.rate = 0.96;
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
    'PRODID:-//Splice Church Care//v19.8//EN',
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
  URL.revokeObjectURL(url);
  showToast('Calendar invite (.ics) downloaded.');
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
    showToast('Privacy & safety info loaded.');
    return;
  }
  openSheet({
    title: entry.title,
    subtitle: entry.badge || 'Splice™ Safeguard',
    bodyNodes: [
      el('div', { class: 'data-list' }, (entry.points || []).map(pt =>
        el('div', { class: 'data-row' }, [el('span', { text: pt })])
      ))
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
    title: 'No Signal Detected — Call Directly',
    subtitle: 'Splice will never fake a Crisis or Pastor alert while offline. Use direct calling below:',
    bodyNodes: [
      el('div', { class: 'notice-bar notice-rose', text: 'Your device appears offline. Tap a number below to connect immediately via cellular voice or SMS.' }),
      el('div', { class: 'stack-row block-gap-md' }, dialButtons)
    ]
  });
}

function confirmLaborOrGearSafety(title, onAccept) {
  openSheet({
    title: `Quick Safety Check — ${title}`,
    subtitle: 'Free-first neighborly care · Please acknowledge before proceeding',
    bodyNodes: [
      el('div', { class: 'notice-bar', text: 'Inspect equipment before use, work only within your comfort level, and skip roof, ladder, chainsaw, or licensed electrical/plumbing hazards.' })
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'I Understand — Continue ✓', onClick: () => { closeShell(true); onAccept(); } })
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
        ? 'Urgent Care Watch: Praying for strength, peace, and wisdom for a church household walking through a storm right now.'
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
  const hopeCopy = isSafeHarbor
    ? (cfg.redemptionMessage || '“God is our refuge and strength, an ever-present help in trouble.” (Psalm 46:1, WEB) — You are not alone, you are not to blame, and you do not have to carry this in the dark.')
    : (cfg.crisisHopeMessage || '“Cast all your worries on him, because he cares for you.” (1 Peter 5:7, WEB) — Breathe. Today only asks for one small step at a time, and God holds the center.');

  openSheet({
    title: 'You Are Covered in Prayer Right Now',
    subtitle: `${prayerCount} vetted intercessors from your church are praying right now`,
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
          })
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'One-Day-at-a-Time Anchor' }),
            el('p', { class: 'muted', text: 'You do not have to solve next month tonight. Your Care Lead is handling the next practical step.' })
          ])
        ]),
        el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: 'Life & Faith Shelf — Matching Comfort Guides' }),
            el('p', { class: 'muted', text: 'Curated Scripture promises, lament guides, and independent counselors ready whenever you have energy.' })
          ]),
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Open Shelf →',
            onClick: () => {
              closeShell(true);
              state.tab = 'mycare';
              l1Local.mycareSub = 'growth';
              notify();
            }
          })
        ])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

export function openNeighborBulletinPostSheet() {
  const areaLbl = getAreaLabel();
  const laneSel = el('select', { class: 'select', 'aria-label': 'Directory lane' }, [
    el('option', { value: 'chores', text: 'Lane A · Everyday Chores, Yard, Pets, Cooking & Cleaning' }),
    el('option', { value: 'babysitting', text: 'Lane B · In-Home Babysitting (Private Family Arrangement Only)' })
  ]);
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Leaf Raking & Snow Shoveling, Dog Walking, or Friday Babysitting' });
  const whoIn = el('input', { class: 'input', placeholder: 'Your first name (or Parent/Household Name if posting for a teen)' });
  const areaIn = el('input', { class: 'input', placeholder: `${areaLbl} (e.g., St. Michael / Northside)` });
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
    text: 'Private Family Arrangement Only: Babysitting listings are a community directory—not church-sanctioned, supervised, or insured. Parents are 100% responsible for interviewing and checking references.'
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
    el('span', { text: 'Parent / Guardian Managed: I am the parent/guardian creating this listing and ALL inquiries must go to me first (zero direct messaging to minors under 18).' })
  ]);
  isYouthCb.addEventListener('change', () => {
    parentConfirmRow.hidden = !isYouthCb.checked;
    if (!isYouthCb.checked) parentConfirmCb.checked = false;
  });

  openSheet({
    title: 'Post to Member Services & Favors',
    subtitle: 'Offer chores, pet care, cooking, teen work, or babysitting ahead of time — pause anytime in 1 tap.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Zero commercial solicitation or MLM pitching. Any private pay or trades are settled 100% off-platform between neighbors.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Choose Directory Lane' }), laneSel]),
        babysitNotice,
        el('div', { class: 'field' }, [el('label', { text: 'What Can You Help With?' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Name / Parent Contact Name' }), whoIn]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} / General Area` }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Exchange Style' }), exchangeSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Advance Notice Needed' }), leadSel]),
        certsWrap,
        el('label', { class: 'check-tile' }, [isYouthCb, el('span', { text: 'This listing is for my teen / youth (under 18).' })]),
        parentConfirmRow,
        el('div', { class: 'field' }, [el('label', { text: 'Details & Availability Notes' }), notesIn])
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
          showToast('Added to Member Services & Favors — tap Pause anytime when your schedule fills up.');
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
        el('div', { class: 'notice-bar', text: 'Home-cooked neighbor hospitality — refrigerate promptly and reheat thoroughly.' }),
        el('div', { class: 'dish-label-card' }, [
          el('strong', { text: `Prepared: ${new Date().toLocaleDateString()} · Disposable Container` }),
          el('label', { class: 'check-tile block-gap-sm' }, [singleServeCb, el('span', { text: 'Labeled as Individual / Single-Serve Portions (Great for Seniors & Small Households)' })]),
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
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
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
    title: 'Walk With Someone Who’s Been There (Peer Care Bridge)',
    subtitle: '2-Tap Low-Friction Ask · Zero personal story stored in the app.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'How This Protects Both People: (1) A Pastor or Care Lead checks in briefly first so urgent needs get proper care. (2) A Ready peer receives a nameless preview with silent Pass/Accept. (3) Starts as a simple 1-coffee visit with a 1-tap Warm Hand-Back to a Pastor anytime.' }),
        el('div', { class: 'notice-bar notice-amber', text: 'Supportive Neighbor Boundary: Peer companions are supportive church neighbors—not licensed therapists, lawyers, or privileged counselors.' }),
        el('div', { class: 'field' }, [el('label', { text: '1. Pick the Road You Are Walking' }), valleySelect]),
        el('div', { class: 'field' }, [el('label', { text: '2. Safe Way for a Pastor / Care Lead to Check In' }), safeSel])
      ])
    ],
    footerNodes: [
      el('button', {
        type: 'button',
        class: 'btn btn-neutral',
        text: 'Warm Hand-Back (Existing Match)',
        onClick: () => {
          pushCareQueueItem({
            label: 'Peer Care Warm Hand-Back Requested (Pastor Step-In)',
            tier: 'Ordained Pastor / Care Lead',
            category: 'valley_handback'
          });
          closeShell(true);
          showToast('Warm Hand-Back sent privately — a Pastor will step in gracefully.');
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Request Quiet Pastor Check-In ✓',
        onClick: () => {
          const vObj = valleys.find(v => v.id === selectedValley) || valleys[0];
          triggerIntercessoryPrayerFirst({ mode: 'safe_harbor', isSafeHarbor: true, allowFirstName: false });
          pushValleyBridgeRequest({
            valleyId: vObj.id,
            valleyLabel: vObj.label,
            safeWindow: safeSel.value
          });
          closeShell(true);
          showToast(`Peer Care request received quietly (${vObj.label}) & anonymous prayer watch activated.`);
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
  const noteIn = el('input', { class: 'input', placeholder: 'e.g., First time back in years, coming solo, or want an in-sightline Sunday Buddy' });

  openSheet({
    title: 'Walk In With Me & Sunday Buddy',
    subtitle: 'Nobody should have to walk through church doors alone.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'One warm, vetted neighbor will meet you outside the doors, grab coffee if you’d like, or sit in sightlines with a family member needing extra support.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Which Sunday Service?' }), serviceSel]),
        el('label', { class: 'check-tile' }, [sundayBuddyCb, el('span', { text: 'Sunday Buddy (In-Sightline Companion): Request a screened buddy in an open/windowed space for a child or adult with disability/sensory needs.' })]),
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
          showToast('Matched! A welcoming neighbor will reach out before Sunday.');
        }
      })
    ]
  });
}

export function openLivingProfileTile(tileId) {
  syncProfileToBus(state.profile);
  state.tab = 'mycare';
  l1Local.mycareSub = 'card';
  showToast(`Opened My Care Card for "${tileId}" — expand any deck to edit details.`);
  notify();
}

export function openCarePageByToken(token) {
  l1Local.gatherSub = 'weekend';
  const pages = loadCarePages();
  const match = pages.find(p => p.shareToken === token || p.id === token);
  if (match) openCarePageDetail(match.id);
  else showToast('Care Page link opened — check People & Groups for active Family Care Pages.');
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
          el('strong', { text: `${slot.category}: ${cur.freezerFull && slot.category === 'Meal' && slot.status === 'open' ? 'Local Grocery / E-Gift Voucher (Freezer Full)' : slot.title}` }),
          el('p', { class: 'muted', text: `${slot.windowLabel}${slot.claimedBy ? ` · Covered by ${slot.claimedBy}` : ' · Open slot'}` })
        ]),
        slot.status === 'claimed'
          ? el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: slot.claimedBy === 'You' ? 'Release Slot' : 'Covered ✓',
              disabled: slot.claimedBy !== 'You',
              onClick: () => {
                slot.status = 'open';
                slot.claimedBy = null;
                saveCarePages(freshPages);
                showToast('Slot reopened cleanly for another neighbor.');
                openCarePageDetail(pageId);
                notify();
              }
            })
          : el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: cur.freezerFull ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: 'Send Local Voucher / E-Gift',
                onClick: () => {
                  slot.status = 'claimed';
                  slot.claimedBy = 'You (Local Voucher / E-Gift)';
                  saveCarePages(freshPages);
                  showToast(`Local voucher pledged for ${slot.title}.`);
                  openCarePageDetail(pageId);
                  notify();
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: 'Claim Slot',
                onClick: () => {
                  slot.status = 'claimed';
                  slot.claimedBy = 'You';
                  saveCarePages(freshPages);
                  showToast(`Thank you! Claimed: ${slot.title} (${slot.windowLabel}).`);
                  openCarePageDetail(pageId);
                  notify();
                }
              })
            ])
      ])
    ));

    const newSlotIn = el('input', { class: 'input', placeholder: 'Add a slot (e.g., Week 3 Dinner Drop · 5:30 PM)' });

    return [
      el('div', { class: 'notice-bar', text: `Address Shield Active: Public links show "${cur.neighborhoodLabel}" only—never a street address until a neighbor claims a slot.` }),
      el('div', { class: 'card block-gap-sm block-gap-end' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: cur.seasonType }),
          el('span', { class: 'badge badge-harbor', text: cur.neighborhoodLabel }),
          cur.allergies ? el('span', { class: 'badge badge-rose', text: `Allergies: ${cur.allergies}` }) : null,
          cur.freezerFull ? el('span', { class: 'badge badge-amber', text: 'Freezer Full -> Local Vouchers' }) : null,
          cur.lowEnergyDay ? el('span', { class: 'badge badge-harbor', text: 'Low-Energy Day (No Knock)' }) : null
        ]),
        el('p', { class: 'muted block-gap-sm', text: `Porch Instructions: ${cur.porchNotes}` }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: cur.freezerFull ? 'Freezer Full: ON ✓' : 'Freezer Is Full',
            onClick: () => { cur.freezerFull = !cur.freezerFull; saveCarePages(freshPages); openCarePageDetail(pageId); notify(); }
          }),
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: cur.lowEnergyDay ? 'Low-Energy Day: ON ✓' : 'Low-Energy Day',
            onClick: () => { cur.lowEnergyDay = !cur.lowEnergyDay; saveCarePages(freshPages); openCarePageDetail(pageId); notify(); }
          }),
          el('button', {
            type: 'button', class: 'btn btn-harbor btn-sm', text: 'Printable Dish Safety Label',
            onClick: () => openDishSafetyLabel(cur.title)
          })
        ])
      ]),
      el('strong', { text: 'Care Calendar Slots' }),
      slotRows,
      el('div', { class: 'stack-row block-gap-md' }, [
        newSlotIn,
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: '+ Add Slot',
          onClick: () => {
            const val = newSlotIn.value.trim();
            if (!val) return;
            cur.slots.push({ id: `s${Date.now()}`, category: 'Care', title: val, windowLabel: 'Flexible Window', status: 'open', claimedBy: null });
            saveCarePages(freshPages);
            showToast('Slot added to Care Page.');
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
        text: 'Copy Privacy-Safe Link',
        onClick: () => {
          navigator.clipboard?.writeText(shareUrl).catch(() => {});
          showToast('Privacy-safe share link copied (street address withheld).');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Done', onClick: () => closeShell(true) })
    ]
  });
}

function openCreateCarePageSheet() {
  const areaLbl = getAreaLabel();
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Davis Household or Northside Senior Care' });
  const seasonSel = el('select', { class: 'select', 'aria-label': 'Care season' }, [
    el('option', { value: 'Medical Recovery', text: 'Medical Recovery' }),
    el('option', { value: 'Newborn', text: 'Newborn Welcome' }),
    el('option', { value: 'Bereavement / Second-Wave Kit', text: 'Bereavement & Funeral (Weeks 2–4)' }),
    el('option', { value: '6-Month Wrap-Around Team', text: '6-Month Wrap-Around Team (Foster / Kinship / Single Parent)' }),
    el('option', { value: 'Senior Aging-in-Place Circle', text: '5-Role Senior Aging-in-Place Circle' }),
    el('option', { value: 'Deployment / Shift-Work Home Shield', text: 'Deployment / Extended Shift-Work Home Shield' })
  ]);
  const hoodIn = el('input', { class: 'input', placeholder: `${areaLbl} label only (no street address)` });
  const allergyIn = el('input', { class: 'input', placeholder: 'Allergies or food notes (e.g., Gluten-free, nut-free)' });
  const porchIn = el('textarea', { class: 'textarea', placeholder: 'Porch cooler location, quiet hours, or knock preferences…' });

  openSheet({
    title: 'Start a Family Care Page',
    subtitle: 'Builds steady weekly or multi-month support without overwhelming one person.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'field' }, [el('label', { text: 'Page Title' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Care Setup Type' }), seasonSel]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} Label (Publicly Safe)` }), hoodIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Allergies & Dietary Notes' }), allergyIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Porch Drop Instructions' }), porchIn])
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
          const slots = st === '6-Month Wrap-Around Team'
            ? [
                { id: `s_${Date.now()}_1`, category: 'Meal Lead', title: 'Monthly Meal & Pantry Rhythm', windowLabel: 'Weekly / Bi-Weekly', status: 'open', claimedBy: null },
                { id: `s_${Date.now()}_2`, category: 'Home & Yard Lead', title: 'Monthly Home, Yard & Car Check', windowLabel: 'Monthly', status: 'open', claimedBy: null },
                { id: `s_${Date.now()}_3`, category: 'Respite & Kids Lead', title: 'Scheduled Parent / Caregiver Breather', windowLabel: 'Twice Monthly', status: 'open', claimedBy: null },
                { id: `s_${Date.now()}_4`, category: 'Prayer Lead', title: 'Steady Weekly Prayer & Encouragement', windowLabel: 'Weekly', status: 'open', claimedBy: null }
              ]
            : st === 'Senior Aging-in-Place Circle'
              ? [
                  { id: `s_${Date.now()}_1`, category: 'Caller', title: 'Weekly Warm Phone Check-In', windowLabel: 'Weekly', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_2`, category: 'Single-Serve Meals', title: 'Twice-Weekly Single-Serve Portion Drop', windowLabel: '2x / Week', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_3`, category: 'Medical & Errands', title: 'Pharmacy, Groceries & Appointment Rides', windowLabel: 'As Needed', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_4`, category: 'Visit & Prayer', title: 'Unhurried Visit, Hymns & Prayer', windowLabel: 'Bi-Weekly', status: 'open', claimedBy: null }
                ]
              : [
                  { id: `s_${Date.now()}_1`, category: 'Week 1', title: 'Warm Dinner or Practical Drop', windowLabel: 'This Week', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_2`, category: 'Week 2', title: 'Follow-Up Meal or Yard/Snow Check', windowLabel: 'Next Week', status: 'open', claimedBy: null },
                  { id: `s_${Date.now()}_3`, category: 'Weeks 3–4', title: 'Ongoing Check-In or Local Voucher', windowLabel: 'Weeks 3–4', status: 'open', claimedBy: null }
                ];

          pages.unshift({
            id: `cp_${Date.now()}`,
            shareToken: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32),
            title,
            seasonType: st,
            neighborhoodLabel: hoodIn.value.trim() || areaLbl,
            allergies: allergyIn.value.trim() || 'None noted',
            porchNotes: porchIn.value.trim() || 'Porch drop preferred — no need to knock.',
            freezerFull: false,
            lowEnergyDay: false,
            slots
          });
          saveCarePages(pages);
          closeShell(true);
          showToast(`Care Page created: ${title}`);
          notify();
        }
      })
    ]
  });
}

function openHostTableSheet() {
  const areaLbl = getAreaLabel();
  const titleIn = el('input', { class: 'input', placeholder: 'e.g., Saturday Backyard Soup & Firepit' });
  const vibeSel = el('select', { class: 'select', 'aria-label': 'Table vibe' }, [
    el('option', { value: 'Porch Meal', text: 'Porch / Backyard Meal' }),
    el('option', { value: 'Sunday Lunch', text: 'Sunday Post-Service Lunch' }),
    el('option', { value: 'Phone-Free Family Night', text: 'Phone-Free Family Night (1 Photo Lead)' }),
    el('option', { value: 'Coffee & Walk', text: 'Coffee, Dessert & Walk' })
  ]);
  const whenIn = el('input', { class: 'input', placeholder: 'e.g., Saturday 5:30 PM' });
  const areaIn = el('input', { class: 'input', placeholder: `${areaLbl} label only (street address stays hidden)` });
  const seatsSel = el('select', { class: 'select', 'aria-label': 'Open seats' }, [
    el('option', { value: '2', text: '2 open seats' }),
    el('option', { value: '4', text: '4 open seats' }),
    el('option', { value: '6', text: '6 open seats' }),
    el('option', { value: '8', text: '8 open seats' })
  ]);
  const approvalSel = el('select', { class: 'select', 'aria-label': 'RSVP style' }, [
    el('option', { value: 'instant', text: 'Instant RSVP (Church Members)' }),
    el('option', { value: 'confirm', text: 'Quick Host Confirm (I approve seats first)' })
  ]);
  const coPilotCb = el('input', { type: 'checkbox' });
  const angelCb = el('input', { type: 'checkbox' });

  openSheet({
    title: 'Host a Shared Table',
    subtitle: 'Set 2–8 extra chairs for newcomers, singles, couples, and families — Address Shield active.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-emerald', text: 'Address Shield Active' }),
          makeHowLinkBtn('fm_open_table', 'First-Time Host Tips')
        ]),
        el('div', { class: 'field' }, [el('label', { text: 'Table Name' }), titleIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Gathering Style' }), vibeSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Day & Time' }), whenIn]),
        el('div', { class: 'field' }, [el('label', { text: `${areaLbl} Label` }), areaIn]),
        el('div', { class: 'field' }, [el('label', { text: 'Open Seats Available' }), seatsSel]),
        el('div', { class: 'field' }, [el('label', { text: 'Seat Confirmation' }), approvalSel]),
        el('label', { class: 'check-tile' }, [coPilotCb, el('span', { text: 'First-Time Host Co-Pilot: Pair me with an experienced host or Care Team member for my first table.' })]),
        el('label', { class: 'check-tile' }, [angelCb, el('span', { text: 'Quiet Table Angel Help: Privately let a Care Team leader cover groceries so budget never blocks hospitality.' })]),
        createDignityPledgeBanner()
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-amber',
        text: 'Open My Shared Table ✓',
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
              label: `New Shared Table Support (${angelCb.checked ? 'Table Angel' : 'Co-Pilot'}): ${title}`,
              tier: 'Hospitality / Care Team',
              category: 'tables'
            });
          }
          closeShell(true);
          showToast(`Shared Table live: ${title} (Address Shield active).`);
          notify();
        }
      })
    ]
  });
}

function openSayThanksSheet() {
  const presets = [
    'Thank you for the warm meal — it lifted a huge weight off our shoulders this week.',
    'Grateful for your quiet prayers and steady kindness while we walked through this.',
    'Thank you for showing up on short notice—we felt truly cared for by our church family.',
    'Sending a quiet prayer of gratitude for your generosity (no reply needed).'
  ];

  const recipientIn = el('input', { class: 'input', placeholder: 'Neighbor or team name (e.g., Sarah M. or Meal Helpers)' });
  const noteIn = el('textarea', { class: 'textarea', placeholder: 'Tap a quick note above or write a few words on your own timeline…' });
  const quietPrayerCb = el('input', { type: 'checkbox' });

  const presetBtns = el('div', { class: 'chip-row' }, presets.map((msg, idx) =>
    el('button', { type: 'button', class: 'chip-btn', text: `Quick Note #${idx + 1}`, onClick: () => { noteIn.value = msg; } })
  ));

  openSheet({
    title: t('say_thanks_title', 'Say Thanks (On Your Timeline)'),
    subtitle: 'Strictly recipient-initiated · Splice never sends automated guilt reminders.',
    bodyNodes: [
      el('div', { class: 'data-list' }, [
        el('div', { class: 'notice-bar', text: 'Care is given freely with zero strings attached. Send a note only whenever you have the energy—or simply tap the quiet prayer option.' }),
        el('div', { class: 'field' }, [el('label', { text: 'Who Would You Like to Thank?' }), recipientIn]),
        el('div', { class: 'field' }, [el('label', { text: 'One-Tap Note Starters' }), presetBtns]),
        el('div', { class: 'field' }, [el('label', { text: 'Your Message' }), noteIn]),
        el('label', { class: 'check-tile' }, [quietPrayerCb, el('span', { text: 'Send as a quiet "I prayed a prayer of thanks for you" card (no reply thread opened).' })])
      ])
    ],
    footerNodes: [
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Not Right Now', onClick: () => closeShell(true) }),
      el('button', {
        type: 'button',
        class: 'btn btn-emerald',
        text: 'Send Gratitude Note ✓',
        onClick: () => {
          const who = recipientIn.value.trim() || 'Our Care Helpers';
          const text = noteIn.value.trim() || presets[3];
          const log = loadThanksLog();
          log.unshift({ id: `thx_${Date.now()}`, to: who, text, quietPrayer: quietPrayerCb.checked, sentAt: new Date().toLocaleDateString() });
          saveThanksLog(log.slice(0, 12));
          closeShell(true);
          showToast(quietPrayerCb.checked ? `Quiet prayer of thanks sent to ${who}.` : `Thank-you note shared with ${who}.`);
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
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Stop Audio', onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } })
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
      el('button', { type: 'button', class: 'btn btn-amber', text: 'Request Prayer on This', onClick: () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); closeShell(true); openCoreDoor('prayer'); } })
    ]
  });
}

export async function openCoreDoor(doorType) {
  const tenant = getTenant();
  const cfg = getConfig();
  const crisisSla = getResponseWindow('crisis');
  const pastorSla = getResponseWindow('pastor');
  const helpSla = getResponseWindow('help');

  if (doorType === 'crisis') {
    const checklists = await loadCrisisChecklists();
    const groups = ['All', ...new Set(checklists.map(c => c.group || 'Care'))];
    const stormHopeCopy = cfg.crisisHopeMessage || 'God’s love holds the center when life feels out of control — take one calm step at a time.';

    openIntakeWizard({
      title: t('door_crisis_title', 'Crisis & Care'),
      subtitle: `Calm Mode · On-Call Care Team (${crisisSla}) · Prayer starts first.`,
      calm: true,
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

            const groupChips = el('div', { class: 'chip-row' }, groups.map(g =>
              el('button', {
                type: 'button', class: 'chip-btn', 'aria-pressed': String(form.groupFilter === g), text: g,
                onClick: () => { form.groupFilter = g; rerender(); }
              })
            ));

            const sel = buildGroupedSelect(filtered, form.crisisId, 'Choose situation', val => {
              form.crisisId = val;
              form.selectedSteps = new Set();
              form.logistics = {};
              rerender();
            });

            const proxyToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Who is this for?' }, [
              el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'self'), text: 'This is for me', onClick: () => { form.forWhom = 'self'; rerender(); } }),
              el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'proxy'), text: 'For someone I love', onClick: () => { form.forWhom = 'proxy'; rerender(); } })
            ]);

            const proxyConsentSel = el('select', { class: 'select', 'aria-label': 'Does the person know?' }, [
              el('option', { value: 'yes', text: 'Yes — they asked me to reach out', selected: form.proxyConsent === 'yes' }),
              el('option', { value: 'no', text: 'No — please have a pastor or care leader check in quietly', selected: form.proxyConsent === 'no' })
            ]);
            proxyConsentSel.addEventListener('change', () => { form.proxyConsent = proxyConsentSel.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'notice-bar notice-rose', text: 'Immediate danger? Call 911 or 988 (ASL & Spanish "Ayuda" available). Suspect child or vulnerable-adult abuse? Call 911 or county protection directly—never wait for church approval.' }),
              el('div', { class: 'notice-bar', text: stormHopeCopy }),
              el('div', { class: 'field' }, [el('label', { text: 'Who needs support?' }), proxyToggle]),
              form.forWhom === 'proxy' ? el('div', { class: 'field' }, [el('label', { text: 'Do they know you are reaching out?' }), proxyConsentSel]) : null,
              el('div', { class: 'field' }, [el('label', { text: `Filter by Urgency (${checklists.length} Guides)` }), groupChips]),
              el('div', { class: 'field' }, [el('label', { text: 'Tailored Crisis Guide' }), sel]),
              active?.youthPin ? el('div', { class: 'notice-bar notice-rose', text: 'Youth Crisis Pin: Call/Text 988 or Text HOME to 741741 right now. Stay physically present.' }) : null,
              active?.dvLock ? el('div', { class: 'notice-bar notice-rose', text: 'Domestic Safety Shield: Zero couples counseling. 24/7 DV Hotline: 1-800-799-7233 (Text START to 88788).' }) : null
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

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'stack-row' }, [
                el('strong', { text: `${active.icon ? `${active.icon} ` : ''}${active.label}` }),
                makeHowLinkBtn(active.howGuideId || resolveCrisisHowGuide(active.id), '2-Min How-To Guide')
              ]),
              active.uplGuard ? el('div', { class: 'notice-bar', text: 'Neighborly guidance only — not legal, tax, medical, or financial advice.' }) : null,
              renderLogisticsInputs(active.logisticsFields, form),
              el('p', { class: 'muted', text: 'Tap anything you want your care team to step into:' }),
              list
            ]);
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
              el('option', { value: 'anonymous', text: 'Anonymous to Prayer Team (Recommended)', selected: form.prayerPrivacy === 'anonymous' }),
              el('option', { value: 'first_name', text: 'First Name Only to Vetted Prayer Team', selected: form.prayerPrivacy === 'first_name' }),
              el('option', { value: 'pastors_only', text: 'Pastors & Care Leads Only', selected: form.prayerPrivacy === 'pastors_only' })
            ]);
            prayPrivSel.addEventListener('change', () => { form.prayerPrivacy = prayPrivSel.value; });

            const note = el('textarea', {
              class: 'textarea',
              maxlength: '160',
              placeholder: 'Brief practical note only (max 160 chars — no IDs or medical diagnoses)…'
            });
            note.value = form.note || '';
            note.addEventListener('input', () => { form.note = note.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'field' }, [el('label', { text: 'Safe Contact Preference (Defaults to Do NOT Call/Text)' }), safeSel]),
              el('div', { class: 'field' }, [el('label', { text: 'Prayer Privacy (Starts Right Away)' }), prayPrivSel]),
              el('div', { class: 'field' }, [el('label', { text: 'Brief Practical Note (Optional)' }), note]),
              el('div', {
                class: 'notice-bar',
                text: `Privacy Receipt: Seen only by designated On-Call Care Leads (${crisisSla}). Street addresses auto-delete 7 days after completion, and Quick Exit clears drafts immediately.`
              })
            ]);
          },
          submitLabel: 'Pray & Alert Care Team →'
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
            : (cfg.practiceMode ? '[Practice Mode] Alert & prayer simulated.' : 'Prayer started & on-call care alert sent.'),
          {
            undoLabel: 'Undo — Accidental Tap',
            onUndo: () => { cancelCareQueueItem(qId); showToast('Alert cancelled — marked accidental tap.'); }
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

  if (doorType === 'pastor') {
    const [playbooks] = await Promise.all([loadSafeHarbor(), loadStateComplianceData()]);
    const redemptionCopy = cfg.redemptionMessage || 'God is our Refuge, Defender, and Redeemer (Psalm 46:1) — you are safe to bring the truth into the light with zero shame or pressure.';
    const clergyLaw = getActiveClergyDisclosure();

    openIntakeWizard({
      title: t('door_pastor_title', 'Private Pastor Talk'),
      subtitle: `Ordained Pastors Only (Private) · ${pastorSla} · Dictation disabled.`,
      calm: true,
      steps: [
        {
          render: (form, rerender) => {
            form.topicId = form.topicId || playbooks[0]?.id;
            const active = playbooks.find(p => p.id === form.topicId) || playbooks[0];
            const sel = buildGroupedSelect(playbooks, form.topicId, 'Private Pastor Care topic', val => {
              form.topicId = val;
              rerender();
            });

            const preview = el('div', { class: 'data-list' }, (active.steps || []).slice(0, 5).map(st =>
              el('div', { class: 'data-row' }, [el('span', { text: typeof st === 'string' ? st : (st.label || st.text || '') })])
            ));

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'notice-bar', text: redemptionCopy }),
              el('div', { class: 'notice-bar notice-amber' }, [
                el('strong', { text: `${clergyLaw.stateName} Confidentiality & Mandatory Reporting Notice: ` }),
                el('span', { text: `${clergyLaw.summary} Child Protection: ${clergyLaw.childHotline} · Adult Protection: ${clergyLaw.adultHotline}.` })
              ]),
              el('div', { class: 'field' }, [el('label', { text: `What Are You Walking Through? (${playbooks.length} Confidential Topics)` }), sel]),
              active?.dvLock ? el('div', { class: 'notice-bar notice-rose', text: 'Domestic Safety Protection: Zero couples counseling. Routes privately to an Ordained Pastor plus 24/7 DV Hotline (1-800-799-7233).' }) : null,
              el('strong', { text: 'What walking with your pastor can include:' }),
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

            const winIn = el('input', { class: 'input', maxlength: '160', placeholder: 'e.g., Tomorrow 2–5 PM · phone or coffee (max 160 chars)' });
            winIn.value = form.window || '';
            winIn.addEventListener('input', () => { form.window = winIn.value; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'field' }, [el('label', { text: 'Safe Contact Rule' }), safeSel]),
              el('div', { class: 'field' }, [el('label', { text: `Preferred Time & Channel (${pastorSla})` }), winIn]),
              el('div', {
                class: 'notice-bar',
                text: `Privacy & ${clergyLaw.code} Reporting Receipt: Routes strictly to Ordained Pastors (never unlocked by Break-Glass) and triggers an anonymous prayer watch (zero name, zero area). ${clergyLaw.summary}`
              })
            ]);
          },
          submitLabel: 'Request Private Pastor Call ✓'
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
          ? `[Practice Mode] Private Pastor request & anonymous prayer simulated (${pastorSla}).`
          : `Private Pastor request received (${pastorSla}) — anonymous prayer activated.`);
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
      title: t('door_prayer_title', 'Request Prayer'),
      subtitle: 'Shared with your chosen audience only.',
      steps: [
        {
          render: form => {
            form.scope = form.scope || 'Pastoral Team Only';
            const scopeSel = el('select', { class: 'select', 'aria-label': 'Who can see this prayer?' }, [
              el('option', { value: 'Pastoral Team Only', text: 'Pastoral Team Only (Private)', selected: form.scope === 'Pastoral Team Only' }),
              el('option', { value: '24-Hr Urgent Watch', text: '24-Hour Urgent Prayer Watch (Vetted Prayer Team)', selected: form.scope === '24-Hr Urgent Watch' }),
              el('option', { value: 'Church Family', text: 'Church Family Prayer Wall', selected: form.scope === 'Church Family' }),
              el('option', { value: 'Anonymous Church Wall', text: 'Church Wall (Post Anonymously)', selected: form.scope === 'Anonymous Church Wall' })
            ]);
            const txt = el('textarea', { class: 'textarea', placeholder: 'How can we pray for you this week?' });
            const actionBridgeCb = el('input', { type: 'checkbox' });
            scopeSel.addEventListener('change', () => { form.scope = scopeSel.value; });
            txt.addEventListener('input', () => { form.text = txt.value; });
            actionBridgeCb.addEventListener('change', () => { form.needsPracticalHand = actionBridgeCb.checked; });

            return el('div', { class: 'data-list' }, [
              el('div', { class: 'notice-bar', text: 'Share only your own story — never post another person’s private medical or family news without their permission.' }),
              el('div', { class: 'field' }, [el('label', { text: 'Who Can See This?' }), scopeSel]),
              el('div', { class: 'field' }, [el('label', { text: 'Prayer Request' }), txt]),
              el('label', { class: 'check-tile' }, [
                actionBridgeCb,
                el('span', { text: 'Prayer + Practical Hand: Would meals, rides, or a quiet check-in also help? (Routes privately to Care Team — no need to repeat your story.)' })
              ])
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
            tier: 'Care Team Quiet Follow-Up',
            category: 'care'
          });
        }
        showToast(form.needsPracticalHand
          ? 'Prayer shared & Care Team notified quietly to offer practical help.'
          : (isWall && cfg.prayerModerationMode === 'queue' ? 'Prayer received — queued for quick Care Team review.' : `Prayer shared (${form.scope}).`));
      }
    });
    return;
  }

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
      subtitle: `${tenant.name} currently routes practical requests through local community partners.`,
      bodyNodes: [el('div', { class: 'notice-bar', text: 'Dial 211 anytime for free local food, utility, transit, and housing support, or reach out via Private Pastor Talk.' })]
    });
    return;
  }

  openIntakeWizard({
    title: t('door_help_title', 'Ask for Practical Help'),
    subtitle: `Free-first neighborly care · Church check-in: ${helpSla} · Street address deletes 7 days after completion.`,
    steps: [
      {
        render: (form, rerender) => {
          form.forWhom = form.forWhom || 'self';
          form.proxyConsent = form.proxyConsent || 'yes';
          form.ladderId = form.ladderId || visibleLadders[0]?.id;
          if (!visibleLadders.some(l => l.id === form.ladderId)) form.ladderId = visibleLadders[0].id;
          const active = visibleLadders.find(l => l.id === form.ladderId) || visibleLadders[0];

          const proxyToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Who is this request for?' }, [
            el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'self'), text: 'This is for me', onClick: () => { form.forWhom = 'self'; rerender(); } }),
            el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(form.forWhom === 'proxy'), text: 'For someone I love', onClick: () => { form.forWhom = 'proxy'; rerender(); } })
          ]);

          const consentSel = el('select', { class: 'select', 'aria-label': 'Do they know?' }, [
            el('option', { value: 'yes', text: 'Yes — they know I am asking for them', selected: form.proxyConsent === 'yes' }),
            el('option', { value: 'no', text: 'No — route quietly to a Care Team check-in first', selected: form.proxyConsent === 'no' })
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
            el('div', { class: 'field' }, [el('label', { text: 'Who needs a hand?' }), proxyToggle]),
            form.forWhom === 'proxy' ? el('div', { class: 'field' }, [el('label', { text: 'Do they know you are reaching out?' }), consentSel]) : null,
            el('div', { class: 'field' }, [el('label', { text: `Choose a Practical Need (${visibleLadders.length} Active)` }), sel]),
            ridesBlocked ? el('div', { class: 'notice-bar notice-amber', text: `Church-coordinated rides are paused until Church Driver Insurance is confirmed. ${partnerRedirects.rides || active.partnerFallback || 'Dial 211 for local transit options.'}` }) : null,
            active?.tradeGuard ? el('div', { class: 'notice-bar', text: 'Neighborly non-licensed help & 20-min second opinions only. Any paid or licensed trade work arranged privately off-platform is strictly between you and the provider.' }) : null,
            active?.childcareGuard ? el('div', { class: 'notice-bar', text: 'Church vetting applies only to supervised church-sanctioned care. Private babysitting arranged off-platform is strictly between families.' }) : null,
            disabledLadders.length
              ? el('div', { class: 'card block-gap-sm' }, [
                  el('strong', { text: 'Paused Lanes — Local Community Partners (211)' }),
                  el('div', { class: 'data-list block-gap-sm' }, disabledLadders.map(dl =>
                    el('div', { class: 'data-row' }, [
                      el('div', {}, [
                        el('strong', { text: `${dl.icon ? `${dl.icon} ` : ''}${dl.label}` }),
                        el('p', { class: 'muted', text: partnerRedirects[dl.id] || dl.partnerFallback || 'Dial 211 for vetted local community assistance.' })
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
          const offOptSet = new Set(disabledOptsMap[active.id] || []);
          const availableOptions = (active.options || []).filter((opt, idx) => {
            const optKey = typeof opt === 'string' ? opt : (opt.id || opt.label || `opt_${idx}`);
            return !offOptSet.has(optKey);
          });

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

          const notes = el('textarea', { class: 'textarea', placeholder: 'Timing window, porch drop notes, or food allergies (no IDs or medical diagnoses)…' });
          notes.value = form.details || '';
          notes.addEventListener('input', () => { form.details = notes.value; });

          return el('div', { class: 'data-list' }, [
            el('div', { class: 'stack-row' }, [
              el('strong', { text: `${active.icon ? `${active.icon} ` : ''}${active.label} — Details & Options` }),
              makeHowLinkBtn(active.howGuideId || resolveHelpHowGuide(active.id), 'How?')
            ]),
            renderLogisticsInputs(active.logisticsFields, form),
            el('p', { class: 'muted', text: 'Check any specifics that fit:' }),
            tiles,
            el('div', { class: 'field' }, [el('label', { text: 'Extra Porch or Timing Notes (Optional)' }), notes])
          ]);
        }
      },
      {
        render: form => {
          form.valve = form.valve || 'deacon_first';
          const valveSel = el('select', { class: 'select', 'aria-label': 'Who can see this?' }, [
            el('option', { value: 'deacon_first', text: 'Care Team Review First (Recommended — private until matched)', selected: form.valve === 'deacon_first' }),
            el('option', { value: 'church_board', text: 'Share on Church Serve Board (First name only)', selected: form.valve === 'church_board' })
          ]);
          valveSel.addEventListener('change', () => { form.valve = valveSel.value; });

          return el('div', { class: 'data-list' }, [
            el('div', { class: 'notice-bar', text: 'Privacy Receipt: Your street address is revealed only to the single matched helper and automatically deletes 7 days after completion. Never sold or used for ads.' }),
            el('div', { class: 'field' }, [el('label', { text: 'Who Can See This?' }), valveSel])
          ]);
        },
        submitLabel: 'Share Request ✓'
      }
    ],
    onComplete: form => {
      const active = visibleLadders.find(l => l.id === form.ladderId) || visibleLadders[0];
      const unconsentedProxy = form.forWhom === 'proxy' && form.proxyConsent === 'no';
      const detailSummary = Object.values(form.logistics || {}).filter(Boolean).slice(0, 2).join(' · ');
      pushCareQueueItem({
        label: unconsentedProxy
          ? `Quiet Check-In: ${active.label}`
          : `Help Request: ${active.label}${detailSummary ? ` (${detailSummary})` : ''}`,
        tier: unconsentedProxy ? 'Care Team Warm Check-In' : active.tier,
        category: active.id,
        isProxy: form.forWhom === 'proxy',
        proxyConsented: !unconsentedProxy
      });
      showToast(unconsentedProxy
        ? 'Routed quietly to a Care Team leader for a warm check-in.'
        : `Help request shared (${active.label}).`);
    }
  });
}

// ===== HOME: ALWAYS-VISIBLE WELCOME BANNER + 4 CORE DOORS + UNIFIED THIS WEEK & NEXT 7-14 DAYS =====
function renderHome(container, tenant) {
  const cfg = getConfig();
  const pastorSla = getResponseWindow('pastor');
  const crisisSla = getResponseWindow('crisis');

  container.appendChild(botanicalDivider());

  const quoteText = el('p', { text: cfg.welcomeLine || 'Carry each other’s burdens, and in this way you will fulfill the law of Christ.' });
  const quoteRef = el('span', { class: 'welcome-ref', text: tenant.name });
  container.appendChild(el('div', { class: 'welcome-strip' }, [quoteText, quoteRef]));

  loadQuotes().then(list => {
    if (!quoteText.isConnected || !list.length) return;
    const dayIdx = Math.floor(Date.now() / 86400000) % list.length;
    const q = list[dayIdx];
    quoteText.textContent = q.text || q.quote || cfg.welcomeLine;
    quoteRef.textContent = `${q.ref || q.source || tenant.name} · ${tenant.name}`;
  });

  const doors = [
    { id: 'help', cls: 'door-card door-amber', icon: '🤝', title: t('door_help_title', 'Ask for Practical Help'), sub: t('door_help_sub', 'Meals, moving, groceries, rides, yard/snow, minor fixes, or a utility bridge.'), trust: `Address deletes in 7d · ${getResponseWindow('help')}` },
    { id: 'prayer', cls: 'door-card door-emerald', icon: '🕊', title: t('door_prayer_title', 'Request Prayer'), sub: t('door_prayer_sub', 'Share privately with pastors, start a 24-Hr Prayer Watch, or post to the church wall.'), trust: cfg.prayerModerationMode === 'queue' ? 'Private or Reviewed Wall' : 'Private or Church Wall' },
    { id: 'pastor', cls: 'door-card door-harbor', icon: '🛡', title: t('door_pastor_title', 'Private Pastor Talk'), sub: t('door_pastor_sub', 'Confidential pastoral topics for grief, marriage, integrity, gambling, doubt, or safety.'), trust: `Ordained Pastors Only · ${pastorSla}` },
    { id: 'crisis', cls: 'door-card door-rose', icon: '✚', title: t('door_crisis_title', 'Crisis & Care'), sub: t('door_crisis_sub', '34 step-by-step guides for hospital, storm, loss, job crisis, or safety — Calm Mode active.'), trust: `Calm Mode · 911 / 988 · ${crisisSla}` }
  ];

  container.appendChild(el('section', { class: 'hero-doors', 'aria-label': 'The 4 Core Doors' }, doors.map(d =>
    el('button', { type: 'button', class: d.cls, onClick: () => openCoreDoor(d.id) }, [
      el('div', { class: 'door-head' }, [
        el('span', { class: 'door-title', text: d.title }),
        el('span', { class: 'door-icon', 'aria-hidden': 'true', text: d.icon })
      ]),
      el('p', { class: 'door-sub', text: d.sub }),
      el('span', { class: 'door-trust', text: d.trust })
    ])
  )));

  if (!isMyCareStarterComplete() && !l1Local.starterDismissed) {
    container.appendChild(el('div', { class: 'card card-harbor card-spaced block-gap-md' }, [
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('strong', { text: '💛 Tell Us What’s in Your Corner (60 Seconds)' }),
          el('p', { class: 'muted', text: 'Pick your area or tap 1 gift chip so we only ping you when it truly fits.' })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-amber btn-sm',
            text: 'Build My Care Card →',
            onClick: () => {
              state.tab = 'mycare';
              l1Local.mycareSub = 'card';
              notify();
            }
          }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Later',
            onClick: () => { l1Local.starterDismissed = true; notify(); }
          })
        ])
      ])
    ]));
  }

  const activeUpcoming = state.myUpcoming.filter(u => u.status === 'active' && u.daysOut <= state.horizonDays);
  const churchEvents = getVisibleChurchEvents().slice(0, 3);
  const remindersMap = loadJsonKey(CAL_REMINDERS_KEY, {});

  const horizonToggle = el('div', { class: 'seg-toggle', role: 'group', 'aria-label': 'Upcoming horizon' }, [
    el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(state.horizonDays === 7), text: '7d', onClick: () => setHorizonDays(7) }),
    el('button', { type: 'button', class: 'seg-btn', 'aria-pressed': String(state.horizonDays === 14), text: '14d', onClick: () => setHorizonDays(14) })
  ]);

  const upcomingRows = el('div', { class: 'data-list' },
    activeUpcoming.length
      ? activeUpcoming.map(u => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: u.title }),
            el('p', { class: 'muted', text: u.when })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button', class: 'btn btn-neutral btn-sm', title: 'Add to phone calendar (.ics)', text: '📅 .ics',
              onClick: () => downloadIcsFile(u.title, u.when, u.daysOut)
            }),
            u.type === 'serve'
              ? el('button', {
                  type: 'button', class: 'btn btn-emerald btn-sm', text: 'Done ✓',
                  onClick: () => openPostHelpPulse('helper', u.title)
                })
              : null,
            u.type === 'serve'
              ? el('button', {
                  type: 'button', class: 'btn btn-neutral btn-sm', text: t('handoff_btn', 'Hand Off Shift'),
                  onClick: () => {
                    u.status = 'handed_off';
                    showToast('Shift reopened cleanly — backup helper & Care Team notified. No explanation needed.');
                    notify();
                  }
                })
              : el('span', { class: 'badge badge-emerald', text: 'RSVP ✓' })
          ].filter(Boolean))
        ]))
      : [el('p', { class: 'muted', text: `Your next ${state.horizonDays} days are clear — ${l1Local.openNeeds.filter(n => n.status === 'open').length} open neighbor needs in Serve & Share.` })]
  );

  const churchCalRows = churchEvents.length
    ? el('div', { class: 'data-list block-gap-md' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: `Coming Up at ${tenant.name}` }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Full Calendar →',
            onClick: () => {
              state.tab = 'gather';
              l1Local.gatherSub = 'weekend';
              notify();
            }
          })
        ]),
        ...churchEvents.map(ev => {
          const whenStr = formatCalendarEventWhen(ev.startsAt, ev.allDay);
          const reminded = Boolean(remindersMap[ev.id]);
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: ev.title }),
              el('p', { class: 'muted', text: `${whenStr}${ev.locationLabel ? ` · ${ev.locationLabel}` : ''}` })
            ]),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: reminded ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: reminded ? 'Reminder Set ✓' : 'Remind 24h',
                onClick: () => toggleCalendarEventReminder(ev)
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: '📅 .ics',
                onClick: () => downloadIcsFile(ev.title, whenStr, 2, ev.startsAt)
              })
            ])
          ]);
        })
      ])
    : null;

  container.appendChild(el('div', { class: 'card' }, [
    el('div', { class: 'card-head' }, [
      el('div', { class: 'stack-row' }, [
        el('h2', { text: t('upcoming_title', `This Week & Your Next ${state.horizonDays} Days`, { days: state.horizonDays }) }),
        state.quietWeek ? el('span', { class: 'badge badge-emerald', text: 'Quiet Week Active' }) : null
      ]),
      el('div', { class: 'stack-row' }, [
        makeInfoPinBtn('door_help', 'How Splice protects your privacy'),
        horizonToggle
      ])
    ]),
    upcomingRows,
    churchCalRows,
    churchEvents.length
      ? createTrustFooter({
          source: cfg.calendarIcsUrl ? 'Synced from Church Calendar' : `${tenant.name} Schedule`,
          freshness: cfg.calendarLastSyncedAt ? `Updated ${cfg.calendarLastSyncedAt.slice(0, 10)}` : 'Live'
        })
      : null
  ].filter(Boolean)));
}

// ===== SERVE & SHARE TAB =====
function renderServe(container) {
  const cfg = getConfig();
  const areaLbl = getAreaLabel();
  const disabledSet = new Set(cfg.playbookCapabilities?.disabledLadders || []);
  const activeServeSub = l1Local.serveSub === 'bulletin' ? 'services' : (l1Local.serveSub === 'shed' ? 'gear' : l1Local.serveSub);

  container.appendChild(buildSubBar([
    { key: 'needs', label: '🤝 Needs & Favors' },
    { key: 'gear', label: '🧰 Tools & Free Gear' },
    { key: 'services', label: '📌 Services & Ask-a-Pro' }
  ], activeServeSub, k => { l1Local.serveSub = k; notify(); }));

  if (activeServeSub === 'services') {
    const safeListings = filterSafePairs(state.memberHash || 'member_local', getNeighborBulletin(), { idField: 'offeredBy' });
    const visible = l1Local.bulletinLane === 'all'
      ? safeListings
      : safeListings.filter(item => item.lane === l1Local.bulletinLane);
    const benches = getAskAProBenches();

    container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
      el('div', { class: 'card-head' }, [
        el('div', {}, [
          el('h2', { text: 'Member Services & Favors (Plan Ahead)' }),
          el('p', { class: 'muted', text: 'Connect ahead of time for yard work, dog walking, cooking, teen jobs, or private babysitting.' })
        ]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '+ Offer Help / Post Listing', onClick: openNeighborBulletinPostSheet })
      ]),
      el('div', { class: 'bulletin-lane-bar block-gap-sm' }, [
        el('div', { class: 'stage-tabs' }, [
          { k: 'all', lbl: `All (${safeListings.length})` },
          { k: 'chores', lbl: 'Chores, Pets & Household' },
          { k: 'babysitting', lbl: 'In-Home Babysitting (Private)' }
        ].map(opt => el('button', {
          type: 'button',
          class: l1Local.bulletinLane === opt.k ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
          text: opt.lbl,
          onClick: () => { l1Local.bulletinLane = opt.k; notify(); }
        })))
      ]),
      l1Local.bulletinLane !== 'chores'
        ? el('div', { class: 'notice-bar notice-amber block-gap-end', text: 'Private Family Arrangement Only: Babysitting listings are a community directory—not church-sanctioned, supervised, or insured. Parents are 100% responsible for interviewing and checking references.' })
        : null,
      el('div', { class: 'data-list' },
        visible.length
          ? visible.map(item => el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: item.title }),
                el('div', { class: 'row-meta-pills' }, [
                  el('span', { class: item.lane === 'babysitting' ? 'badge badge-amber' : 'badge badge-emerald', text: item.lane === 'babysitting' ? 'Private Babysitting' : 'Chores & Household' }),
                  el('span', { class: 'badge', text: item.exchange }),
                  item.paused ? el('span', { class: 'badge badge-rose', text: 'Full / Paused' }) : el('span', { class: 'badge badge-harbor', text: item.leadTime })
                ]),
                el('p', { class: 'muted block-gap-sm', text: `${item.offeredBy} · ${item.area}${item.certs ? ` · ${item.certs}` : ''}` }),
                item.notes ? el('p', { class: 'muted', text: item.notes }) : null
              ].filter(Boolean)),
              el('div', { class: 'stack-row' }, [
                el('button', {
                  type: 'button',
                  class: 'btn btn-neutral btn-sm',
                  text: item.paused ? 'Resume' : 'Pause',
                  onClick: () => {
                    toggleNeighborBulletinPause(item.id);
                    showToast(item.paused ? 'Listing resumed cleanly.' : 'Listing marked Full / Paused.');
                    notify();
                  }
                }),
                el('button', {
                  type: 'button',
                  class: 'btn btn-amber btn-sm',
                  disabled: item.paused,
                  text: item.parentManaged ? 'Message Parent' : 'Plan Ahead',
                  onClick: () => showToast(item.parentManaged
                    ? `Inquiry routed strictly to parent/guardian for ${item.offeredBy} (zero under-18 direct messaging).`
                    : `Plan-ahead note sent to ${item.offeredBy} (${item.leadTime}).`)
                })
              ])
            ]))
          : [el('p', { class: 'muted', text: 'No listings in this lane yet — tap "+ Offer Help / Post Listing" to add the first one.' })]
      )
    ]));

    container.appendChild(el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: `Ask-a-Pro (${benches.length} Neighbor Benches)` }),
        el('span', { class: 'badge badge-harbor', text: '30-Day No-Pitch' })
      ]),
      el('p', { class: 'muted', text: 'Free 20-minute neighbor second opinions before signing bids, fixing cars, or sorting hospital bills.' }),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: '🛡️ Before-You-Sign Scam-Shield & Voice Check',
          onClick: () => openQuickCard({
            title: 'Before-You-Sign Scam-Shield & Voice Check',
            subtitle: 'Free second pair of eyes before paying, signing, or responding to urgent calls.',
            items: [
              { label: 'AI Voice-Clone / Grandparent Call Check', detail: 'If a caller claims an emergency or bail request, use your family safe word, hang up, and call their saved number directly.' },
              benches[0],
              benches[2]
            ]
          })
        }),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: `Browse All ${benches.length} Benches`,
          onClick: () => openQuickCard({
            title: `All ${benches.length} Ask-a-Pro Neighbor Benches`,
            subtitle: '30-Day No-Pitch Promise · Any paid or licensed work arranged later off-platform is strictly private.',
            items: benches
          })
        })
      ])
    ]));
    return;
  }

  if (activeServeSub === 'gear') {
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
              text: g.fairDraw ? 'Enter 24-Hr Draw' : 'Borrow & Policies',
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

    const seasonalList = el('div', { class: 'data-list block-gap-sm' }, SEASONAL_SHED_CALL.map(sc =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: sc.item }),
          el('p', { class: 'muted', text: `${sc.season} · ${sc.need}` })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button', class: 'btn btn-harbor btn-sm', text: 'Lend Mine When Needed',
            onClick: () => {
              const list = loadMemberShed();
              list.unshift({ id: `ms_${Date.now()}`, name: sc.item, status: 'Available', holder: 'Neighbor Garage (Standby)', motorized: false, fairDraw: false });
              saveMemberShed(list.slice(0, 8));
              showToast(`Added ${sc.item} to your standby Shed list (stays in your garage until needed).`);
              notify();
            }
          }),
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: 'Donate',
            onClick: () => {
              pushCareQueueItem({ label: `Shed Donation Offer: ${sc.item}`, tier: 'Care Closet Lead', category: 'gear' });
              showToast(`Thank you! Care Closet lead notified about donating ${sc.item}.`);
            }
          })
        ])
      ])
    ));

    container.appendChild(el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Tool & Gear Shed (Borrow & Seasonal Call)' }),
        el('div', { class: 'stack-row' }, [
          el('span', { class: 'badge badge-amber', text: 'Seasonal Call Active' }),
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: 'Shed Policies',
            onClick: () => openShedPoliciesAndBorrowSheet({ name: 'Church Tool & Gear Shed', motorized: false })
          })
        ])
      ]),
      el('p', { class: 'muted', text: 'Borrow recovery gear or keep standby equipment in your own garage until a neighbor needs it. Normal wear is covered by the church.' }),
      cfg.modules.gear ? gearList : null,
      cfg.modules.gear ? el('strong', { class: 'block-gap-md', text: 'Seasonal High-Demand Call' }) : null,
      cfg.modules.gear ? seasonalList : null
    ]));
    return;
  }

  const dayStrip = getUpcomingDayStrip();
  const filterBar = el('div', { class: 'chip-row block-gap-end' }, [
    ...dayStrip.map(d =>
      el('button', {
        type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.serveDayFilter === d.key), text: d.label,
        onClick: () => { l1Local.serveDayFilter = d.key; notify(); }
      })
    ),
    el('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.quick15Only), text: `⚡ ${t('quick15_label', '15-Min Quick')}`,
      onClick: () => { l1Local.quick15Only = !l1Local.quick15Only; notify(); }
    }),
    el('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.fromHomeOnly), text: '🏠 From Home',
      onClick: () => { l1Local.fromHomeOnly = !l1Local.fromHomeOnly; notify(); }
    }),
    el('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.kidFriendlyOnly), text: '👨‍👩‍👧 Kid-Friendly',
      onClick: () => { l1Local.kidFriendlyOnly = !l1Local.kidFriendlyOnly; notify(); }
    }),
    el('button', {
      type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.sandwichGenOnly), text: '🌙 Evening / Weekend Swap',
      onClick: () => { l1Local.sandwichGenOnly = !l1Local.sandwichGenOnly; notify(); }
    })
  ]);

  const safeNeeds = filterSafePairs(state.memberHash || 'member_local', l1Local.openNeeds, { idField: 'id' });
  const visibleNeeds = safeNeeds.filter(item => {
    if (disabledSet.has(item.category)) return false;
    if (item.category === 'meals' && !cfg.modules.meals) return false;
    if (item.category === 'yard' && !cfg.modules.yard) return false;
    if (item.requiresHnoa && !cfg.hnoaVerified) return false;
    if (l1Local.quick15Only && !item.quick15) return false;
    if (l1Local.fromHomeOnly && !item.fromHome) return false;
    if (l1Local.kidFriendlyOnly && !item.kidFriendly) return false;
    if (l1Local.sandwichGenOnly && !item.sandwichGen) return false;
    if (l1Local.serveDayFilter !== 'all') {
      if (l1Local.serveDayFilter === 'flexible') return item.dayTag === 'flexible';
      if (item.dayTag !== l1Local.serveDayFilter && item.dayTag !== 'flexible') return false;
    }
    return true;
  });

  const openShadowSheet = item => {
    const adultOrParentCb = el('input', { type: 'checkbox' });
    openSheet({
      title: `Join as Ride-Along Buddy (+1) — ${item.title}`,
      subtitle: 'Learn hands-on alongside an experienced neighbor (Watch → Help → Lead).',
      bodyNodes: [
        el('div', { class: 'data-list' }, [
          el('div', { class: 'notice-bar', text: 'Safety & Youth Guardrails: Neighborly learning only. Minors under 18 may never ride along with an unrelated solo adult (parent/guardian or Two-Adult Rule required) and are excluded from power machinery or driving.' }),
          el('label', { class: 'check-tile' }, [adultOrParentCb, el('span', { text: 'I confirm I am 18+ (or a parent/guardian accompanying my teen on this non-hazardous shift).' })])
        ])
      ],
      footerNodes: [
        el('button', { type: 'button', class: 'btn btn-neutral', text: 'Cancel', onClick: () => closeShell(true) }),
        el('button', {
          type: 'button', class: 'btn btn-harbor', text: 'Reserve +1 Ride-Along Spot ✓',
          onClick: () => {
            if (!adultOrParentCb.checked) { showToast('Please confirm the age / parent-supervision check first.'); return; }
            item.shadowTaken = true;
            closeShell(true);
            showToast(`Ride-Along spot reserved alongside buddy for: ${item.title}`);
            notify();
          }
        })
      ]
    });
  };

  const needsList = el('div', { class: 'data-list' },
    visibleNeeds.length
      ? visibleNeeds.map(item => {
          const tierMeta = getTierBadgeMeta(item);
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: item.title }),
              el('div', { class: 'row-meta-pills' }, [
                el('span', { class: tierMeta.cls, text: tierMeta.text }),
                el('span', { class: 'badge', text: item.window_label }),
                item.quick15 ? el('span', { class: 'badge', text: '15-Min' }) : null,
                item.fromHome ? el('span', { class: 'badge badge-emerald', text: 'From Home' }) : null,
                item.kidFriendly ? el('span', { class: 'badge', text: 'Kid-Friendly' }) : null,
                item.sandwichGen ? el('span', { class: 'badge badge-amber', text: 'Evening/Weekend Swap' }) : null
              ].filter(Boolean))
            ]),
            el('div', { class: 'stack-row' }, [
              item.shadowSpot && !item.hazardous
                ? el('button', {
                    type: 'button',
                    class: item.shadowTaken ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
                    disabled: item.shadowTaken,
                    text: item.shadowTaken ? 'Ride-Along Filled ✓' : '+1 Ride-Along',
                    onClick: () => openShadowSheet(item)
                  })
                : null,
              item.status === 'claimed'
                ? el('button', {
                    type: 'button', class: 'btn btn-emerald btn-sm', text: 'Check Out ✓',
                    onClick: () => openPostHelpPulse('helper', item.title)
                  })
                : el('button', {
                    type: 'button',
                    class: 'btn btn-amber btn-sm',
                    text: t('cover_this_btn', 'Cover This'),
                    onClick: () => {
                      const proceed = () => {
                        if (item.simulateConflict) {
                          openConflictRedirect({
                            claimedBy: 'Sarah M.',
                            alternates: visibleNeeds.filter(n => n.id !== item.id && n.status === 'open'),
                            onPickAlternate: alt => { alt.status = 'claimed'; showToast(`Covered alternate slot: ${alt.title}`); notify(); }
                          });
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
                        showToast(`Thank you! Covered: ${item.title}`);
                        notify();
                        if (!item.fromHome && !item.hazardous) {
                          openNearbyAddOnSheet({ sourceTitle: item.title, areaLabel: state.profile?.workCorridor || areaLbl });
                        }
                      };
                      if (item.outdoor) confirmLaborOrGearSafety(item.title, proceed);
                      else proceed();
                    }
                  })
            ].filter(Boolean))
          ]);
        })
      : [el('p', { class: 'muted', text: 'No open needs match those filters right now — tap "All Open" to reset.' })]
  );

  container.appendChild(el('div', { class: 'card' }, [
    el('div', { class: 'card-head' }, [
      el('h2', { text: t('open_needs_title', 'Open Neighbor Needs') }),
      el('div', { class: 'stack-row' }, [
        el('span', { class: 'badge badge-harbor', text: `${areaLbl} First` }),
        makeInfoPinBtn('door_help', 'Privacy rules for neighbor needs')
      ])
    ]),
    el('p', { class: 'muted', text: 'Porch drops fit any schedule; cleared helpers cover rides & specialized care. Tap +1 Ride-Along to learn alongside a buddy.' }),
    filterBar,
    needsList
  ]));
}

// ===== PEOPLE & GROUPS TAB =====
function renderGather(container) {
  const cfg = getConfig();
  const tenant = getTenant();
  if (isIosNonStandalone()) {
    container.appendChild(el('div', { class: 'card card-harbor card-spaced' }, [
      el('strong', { text: 'iPhone Tip for On-Device Privacy Notes' }),
      el('p', { class: 'muted', text: 'Tap Share → Add to Home Screen in Safari so Splice opens like a full app and keeps your local My 5 Neighbors & Fridge Binder safe.' })
    ]));
  }

  const activeGatherSub = l1Local.gatherSub === 'carepages' ? 'weekend' : (l1Local.gatherSub === 'circles' ? 'groups' : (l1Local.gatherSub === 'porch' ? 'bridges' : l1Local.gatherSub));

  container.appendChild(buildSubBar([
    { key: 'weekend', label: '🪑 This Weekend' },
    { key: 'groups', label: '🍽 Groups & Tables' },
    { key: 'bridges', label: '🤝 Connections & Youth' }
  ], activeGatherSub, k => { l1Local.gatherSub = k; notify(); }));

  if (activeGatherSub === 'weekend') {
    renderWeekendConnectionCard(container);

    const churchEvents = getVisibleChurchEvents();
    const remindersMap = loadJsonKey(CAL_REMINDERS_KEY, {});
    if (churchEvents.length) {
      container.appendChild(el('div', { class: 'card card-spaced' }, [
        el('div', { class: 'card-head' }, [
          el('div', {}, [
            el('h2', { text: `Upcoming Church Calendar — ${tenant.name}` }),
            el('p', { class: 'muted', text: 'Add any service, open-hall morning, or Saturday workday to your phone calendar or set a quiet-hours 24h reminder.' })
          ]),
          el('span', { class: 'badge badge-emerald', text: `${churchEvents.length} Upcoming` })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, churchEvents.slice(0, 6).map(ev => {
          const whenStr = formatCalendarEventWhen(ev.startsAt, ev.allDay);
          const reminded = Boolean(remindersMap[ev.id]);
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: ev.title }),
              el('p', { class: 'muted', text: `${whenStr}${ev.locationLabel ? ` · ${ev.locationLabel}` : ''}` })
            ]),
            el('div', { class: 'stack-row' }, [
              el('button', {
                type: 'button',
                class: reminded ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
                text: reminded ? 'Reminder Set ✓' : 'Remind 24h',
                onClick: () => toggleCalendarEventReminder(ev)
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-amber btn-sm',
                text: '📅 Add to Phone',
                onClick: () => downloadIcsFile(ev.title, whenStr, 2, ev.startsAt)
              })
            ])
          ]);
        })),
        createTrustFooter({
          source: cfg.calendarIcsUrl ? 'Synced from Church .ics Feed' : `${tenant.name} Calendar`,
          freshness: cfg.calendarLastSyncedAt ? `Last synced ${cfg.calendarLastSyncedAt.slice(0, 10)}` : 'Updated for this week'
        })
      ]));
    }

    const carePages = loadCarePages();
    const carePageList = el('div', { class: 'data-list' }, carePages.map(cp => {
      const openCount = (cp.slots || []).filter(s => s.status === 'open').length;
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: cp.title }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: 'badge badge-emerald', text: cp.seasonType }),
            el('span', { class: 'badge', text: cp.neighborhoodLabel }),
            el('span', { class: 'badge badge-amber', text: `${openCount} open` })
          ])
        ]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Open Calendar', onClick: () => openCarePageDetail(cp.id) })
      ]);
    }));

    container.appendChild(el('div', { class: 'card-grid cols-2' }, [
      el('div', { class: 'card' }, [
        el('div', { class: 'card-head' }, [
          el('h2', { text: 'Sunday Welcome & Walk In With Me' }),
          el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Walk In / Sunday Buddy', onClick: openWalkInWithMeSheet })
        ]),
        el('p', { class: 'muted', text: 'Meet a friendly neighbor outside the doors this weekend—or request an in-sightline Sunday Buddy so nobody walks in alone.' })
      ]),
      el('div', { class: 'card card-harbor' }, [
        el('div', { class: 'card-head' }, [
          el('h2', { text: t('care_pages_title', 'Family Care Pages') }),
          el('div', { class: 'stack-row' }, [
            makeHowLinkBtn('fm_funeral', 'How?'),
            makeInfoPinBtn('care_pages', 'How Family Care Pages protect privacy'),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Start Page', onClick: openCreateCarePageSheet })
          ])
        ]),
        el('p', { class: 'muted', text: 'Coordinate meals, 6-month wrap-around teams, senior aging-in-place circles, and printable dish labels.' }),
        carePageList
      ])
    ]));
    return;
  }

  if (activeGatherSub === 'groups') {
    const groupRows = el('div', { class: 'data-list block-gap-sm' }, l1Local.groups.map(g =>
      el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: g.name }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: 'badge badge-emerald', text: 'Drop-In Friendly' }),
            el('span', { class: 'badge', text: g.schedule }),
            el('span', { class: 'badge', text: g.area })
          ])
        ]),
        el('button', {
          type: 'button',
          class: g.joined ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: g.joined ? 'In Group ✓' : 'Join',
          onClick: () => { g.joined = !g.joined; showToast(g.joined ? `Connected with ${g.name}.` : 'Left group.'); notify(); }
        })
      ])
    ));

    const tables = filterSafePairs(state.memberHash || 'member_local', loadTables(), { idField: 'id' });
    const tableList = el('div', { class: 'data-list' }, tables.map(tItem => {
      const left = Math.max(0, (tItem.seatsTotal || 4) - (tItem.seatsTaken || 0));
      return el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: tItem.title }),
          el('div', { class: 'row-meta-pills' }, [
            el('span', { class: 'badge badge-harbor', text: tItem.vibe }),
            el('span', { class: 'badge', text: tItem.when }),
            el('span', { class: 'badge', text: `${left} seat${left === 1 ? '' : 's'} left` })
          ])
        ]),
        el('button', {
          type: 'button',
          class: tItem.joined ? 'btn btn-emerald btn-sm' : 'btn btn-amber btn-sm',
          text: tItem.joined ? 'Seat Saved ✓' : (tItem.approvalMode === 'confirm' ? 'Request Seat' : 'Save a Seat'),
          onClick: () => {
            tItem.joined = !tItem.joined;
            tItem.seatsTaken = Math.max(0, (tItem.seatsTaken || 0) + (tItem.joined ? 1 : -1));
            saveTables(tables);
            showToast(tItem.joined ? `Seat saved for ${tItem.title}.` : 'RSVP released.');
            notify();
          }
        })
      ]);
    }));

    const porchNeighbors = loadPorchCircle();
    const neighborIn = el('input', { class: 'input', placeholder: 'Neighbor first name & cue (e.g., Bob next door — new puppy)' });
    const porchList = el('div', { class: 'data-list' },
      porchNeighbors.length
        ? porchNeighbors.map((n, idx) => el('div', { class: 'data-row' }, [
            el('span', { text: n }),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Remove', onClick: () => { savePorchCircle(porchNeighbors.filter((_, i) => i !== idx)); notify(); } })
          ]))
        : [el('p', { class: 'muted', text: 'Stored 100% on your device — never uploaded to church servers.' })]
    );

    container.appendChild(el('div', { class: 'card-grid cols-2' }, [
      el('div', { class: 'card' }, [
        el('h2', { text: `${tenant.name} Small Groups & Teams` }),
        el('p', { class: 'muted', text: 'Weekly Bible studies, men’s/women’s tables, and Sunday hospitality crews — miss a week with zero guilt.' }),
        groupRows
      ]),
      cfg.modules.tables
        ? el('div', { class: 'card' }, [
            el('div', { class: 'card-head' }, [
              el('h2', { text: t('open_tables_title', 'Shared Tables') }),
              el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: t('host_table_btn', '+ Host a Shared Table'), onClick: openHostTableSheet })
            ]),
            el('p', { class: 'muted', text: 'Unrushed meals & phone-free family nights open to newcomers, singles, couples, and families.' }),
            tableList
          ])
        : null
    ].filter(Boolean)));

    renderTableForSixCard(container);

    container.appendChild(el('div', { class: 'card block-gap-md' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'My 5 Neighbors & Care on the Block' }),
        el('span', { class: 'badge badge-harbor', text: 'On-Device Only' })
      ]),
      el('p', { class: 'muted', text: 'This week’s neighbor care prompt: Ask one neighbor on your block how you can pray for them or drop off coffee for a local teacher or first responder.' }),
      porchList,
      el('div', { class: 'stack-row block-gap-sm' }, [
        neighborIn,
        el('button', {
          type: 'button', class: 'btn btn-amber btn-sm', text: 'Add Neighbor',
          onClick: () => {
            const val = neighborIn.value.trim();
            if (!val) return;
            if (porchNeighbors.length >= 5) { showToast('Your My 5 Neighbors list is full.'); return; }
            savePorchCircle([...porchNeighbors, val]);
            notify();
          }
        })
      ])
    ]));
    return;
  }

  renderLifeStageBridgesCard(container);

  const circlesBody = el('div', { class: 'data-list' }, [el('p', { class: 'muted', text: 'Loading Best-Fit circles…' })]);
  const browseBtn = el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Browse All Circles' });
  const answeredItems = l1Local.prayers.filter(p => p.answered && !p.flagged);
  const prayerList = el('div', { class: 'data-list' }, l1Local.prayers.filter(p => !p.flagged).map(p =>
    el('div', { class: 'data-row' }, [
      el('div', {}, [
        el('p', { text: p.text }),
        el('span', { class: 'muted', text: `${p.scope} · ${p.count} praying${p.answered ? ' · Answered Praise ✓' : ''}` })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          class: p.prayed ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
          text: p.prayed ? 'Prayed ✓' : 'I Prayed',
          onClick: () => { if (!p.prayed) { p.prayed = true; p.count += 1; notify(); } }
        }),
        el('button', {
          type: 'button', class: 'btn btn-neutral btn-sm', title: 'Flag for gentle Care Team privacy review', text: 'Flag',
          onClick: () => { p.flagged = true; showToast('Sent to Care Team for gentle privacy review.'); notify(); }
        })
      ])
    ])
  ));

  container.appendChild(el('div', { class: 'card-grid cols-2' }, [
    el('div', { class: 'card card-emerald' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Life-Stage & Care Circles' }),
        el('span', { class: 'badge badge-emerald', text: '★ Best-Fit' })
      ]),
      el('p', { class: 'muted', text: 'Clear scope, wide welcome — find neighbors walking a similar season.' }),
      circlesBody,
      el('div', { class: 'stack-row block-gap-md' }, [browseBtn])
    ]),
    el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: 'Church Family Prayer Wall' }),
        el('div', { class: 'stack-row' }, [
          makeInfoPinBtn('door_prayer', 'Prayer wall privacy rules'),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '+ Share Prayer', onClick: () => openCoreDoor('prayer') })
        ])
      ]),
      answeredItems.length
        ? el('div', { class: 'notice-bar block-gap-end', text: `Good News & Answered Prayer: ${answeredItems[0].praiseNote || answeredItems[0].text}` })
        : null,
      prayerList
    ])
  ]));

  container.appendChild(el('div', { class: 'notice-bar block-gap-md' }, [
    el('span', { text: 'Looking for a church babysitter, snow shoveler, or local neighbor pro? ' }),
    el('button', {
      type: 'button',
      class: 'btn btn-neutral btn-sm',
      text: 'Open Member Services & Favors →',
      onClick: () => {
        state.tab = 'serve';
        l1Local.serveSub = 'services';
        notify();
      }
    })
  ]));

  loadCircles().then(all => {
    if (!circlesBody.isConnected) return;
    clear(circlesBody);
    const top3 = all.filter(c => c.bestFit).slice(0, 3);
    for (const c of (top3.length ? top3 : all.slice(0, 3))) {
      circlesBody.appendChild(el('div', { class: 'data-row' }, [
        el('div', {}, [el('strong', { text: c.name }), el('p', { class: 'muted', text: c.desc })]),
        el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Say Hello', onClick: () => showToast(`Warm intro sent to ${c.name} host.`) })
      ]));
    }
    browseBtn.textContent = `Browse All ${all.length} Circles`;
    browseBtn.onclick = () => openSheet({
      title: `All ${all.length} Life-Stage & Care Circles`,
      subtitle: 'Private-roster circles never publish member names.',
      bodyNodes: [
        el('div', { class: 'data-list' }, all.map(c => el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: c.name }), el('p', { class: 'muted', text: `${c.tag} · ${c.desc}` })]),
          el('button', {
            type: 'button', class: 'btn btn-neutral btn-sm', text: c.privateRoster ? 'Request Private Intro' : 'Say Hello',
            onClick: () => { closeShell(true); showToast(`Intro requested for ${c.name}.`); }
          })
        ])))
      ]
    });
  });
}

// ===== MY CARE & GROWTH TAB =====
function renderMyCare(container) {
  const p = state.profile;
  const thanksLog = loadThanksLog();

  const normalizedSub = l1Local.mycareSub === 'profile' ? 'card' : (l1Local.mycareSub === 'shelf' || l1Local.mycareSub === 'grow' ? 'growth' : l1Local.mycareSub);

  container.appendChild(buildSubBar([
    { key: 'card', label: '💛 My Care Card' },
    { key: 'boundaries', label: '🛡️ Alerts & Boundaries' },
    { key: 'growth', label: '📖 Resiliency & Growth' }
  ], normalizedSub, k => { l1Local.mycareSub = k; notify(); }));

  if (normalizedSub === 'boundaries') {
    renderAlertsAndBoundariesView(container);
    return;
  }

  if (normalizedSub === 'growth') {
    renderResiliencyAndGrowthSuite(container);

    const shelfBody = el('div', { class: 'data-list' }, [el('p', { class: 'muted', text: 'Loading Life & Faith Shelf…' })]);
    const shelfChips = el('div', { class: 'chip-row block-gap-end' });

    const shelfCard = el('div', { class: 'card card-harbor' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: t('faith_shelf_title', 'Life & Faith Shelf') }),
        el('span', { class: 'badge badge-harbor', text: '🔊 Read Aloud Ready' })
      ]),
      el('p', { class: 'muted', text: 'Lament guides, nonprofit hospital bill relief, and steady next steps for heavy seasons.' }),
      shelfChips,
      shelfBody
    ]);

    loadFaithShelf().then(items => {
      if (!shelfBody.isConnected) return;
      const cats = ['All', ...new Set(items.map(i => i.category))];
      const drawShelf = () => {
        clear(shelfChips);
        for (const c of cats) {
          shelfChips.appendChild(el('button', {
            type: 'button', class: 'chip-btn', 'aria-pressed': String(l1Local.shelfFilter === c), text: c,
            onClick: () => { l1Local.shelfFilter = c; drawShelf(); }
          }));
        }
        clear(shelfBody);
        const visible = l1Local.shelfFilter === 'All' ? items : items.filter(i => i.category === l1Local.shelfFilter);
        for (const item of visible) {
          shelfBody.appendChild(el('div', { class: 'data-row' }, [
            el('div', {}, [el('strong', { text: item.title }), el('p', { class: 'muted', text: `${item.category} · ${item.scriptureRef}` })]),
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Read', onClick: () => openFaithGuideSheet(item) })
          ]));
        }
      };
      drawShelf();
    });

    const thanksCard = el('div', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { text: t('say_thanks_title', 'Say Thanks (On Your Timeline)') }),
        makeInfoPinBtn('say_thanks', 'Why Say Thanks has zero guilt nudges')
      ]),
      el('p', { class: 'muted', text: 'Zero automated nudges. Send a warm note or quiet prayer of thanks only whenever you have the energy.' }),
      thanksLog.length
        ? el('div', { class: 'data-list block-gap-end' }, thanksLog.slice(0, 3).map(thx =>
            el('div', { class: 'data-row' }, [
              el('div', {}, [el('strong', { text: `To ${thx.to}` }), el('p', { class: 'muted', text: `${thx.sentAt} · ${thx.quietPrayer ? 'Quiet prayer card' : 'Thank-you note'}` })]),
              el('span', { class: 'badge badge-emerald', text: 'Sent ✓' })
            ])
          ))
        : null,
      el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: 'Open Say Thanks Sheet', onClick: openSayThanksSheet })
    ]);

    container.appendChild(el('div', { class: 'card-grid cols-2 card-spaced' }, [shelfCard, thanksCard]));
    renderDiscipleshipAndShape(container);
    renderAccessibilityAndPorchCard(container);
    return;
  }

  renderMyCareCardView(container);

  const recentServes = (p.servedTimestamps || []).filter(ts => ts >= Date.now() - 14 * 86400000).length;
  container.appendChild(el('div', { class: 'card' }, [
    el('div', { class: 'card-head' }, [
      el('div', {}, [
        el('h2', { text: 'Care Check-Ins & Privacy Shields' }),
        el('p', { class: 'muted', text: `Serves in last 14 days: ${recentServes}/3 (Rest week starts automatically at 3).` })
      ]),
      state.quietWeek ? el('span', { class: 'badge badge-emerald', text: 'Quiet Week: ON ✓' }) : null
    ].filter(Boolean)),
    el('div', { class: 'stack-row block-gap-sm' }, [
      el('button', {
        type: 'button',
        class: p.storyShield ? 'btn btn-harbor btn-sm' : 'btn btn-neutral btn-sm',
        text: p.storyShield ? 'Story Shield: ON ✓' : 'Story Shield',
        onClick: () => {
          p.storyShield = !p.storyShield;
          saveProfile();
          showToast(p.storyShield ? 'Story Shield ON — helpers see practical steps only.' : 'Story Shield off.');
        }
      }),
      el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '20-Sec Care Check-In', onClick: () => openPostHelpPulse('recipient') }),
      el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: 'Walk With Someone Who’s Been There', onClick: openSafeValleyBridge }),
      el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🌊 Ripple Care Playbooks', onClick: openSecondOrderRippleSheet }),
      el('button', {
        type: 'button',
        class: 'btn btn-neutral btn-sm',
        text: 'Quiet Week & Alert Settings →',
        onClick: () => { l1Local.mycareSub = 'boundaries'; notify(); }
      })
    ]),
    el('div', { class: 'data-row block-gap-md' }, [
      el('div', {}, [
        el('strong', { text: 'Out-of-Town Family Checkmark Link' }),
        el('p', { class: 'muted', text: p.outOfTownFamilyEnabled ? `Active · Code ${p.familyStatusCode} (Shows green "Covered ✓" only — zero private notes)` : 'Let distant family see quiet green checkmarks that Mom/Dad are cared for.' })
      ]),
      el('button', {
        type: 'button',
        class: p.outOfTownFamilyEnabled ? 'btn btn-emerald btn-sm' : 'btn btn-neutral btn-sm',
        text: p.outOfTownFamilyEnabled ? 'Active ✓' : 'Enable',
        onClick: () => {
          p.outOfTownFamilyEnabled = !p.outOfTownFamilyEnabled;
          saveProfile();
          showToast(p.outOfTownFamilyEnabled ? `Read-only family code ${p.familyStatusCode} enabled.` : 'Out-of-town family link paused.');
        }
      })
    ])
  ]));
}

export function setLayer1SubView(tab, sub) {
  if (tab === 'serve' && sub) l1Local.serveSub = sub;
  if (tab === 'gather' && sub) l1Local.gatherSub = sub;
  if (tab === 'mycare' && sub) l1Local.mycareSub = sub;
}

export function renderLayer1(container, tabId) {
  const tenant = getTenant();
  if (tabId === 'home') renderHome(container, tenant);
  else if (tabId === 'serve') renderServe(container);
  else if (tabId === 'gather') renderGather(container);
  else renderMyCare(container);
}
export { COMMUNITY_BRIDGE_OPTIONS } from './l1-my-care.js';