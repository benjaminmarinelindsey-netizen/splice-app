import { getBespokeDemoSeeds, resolveRegionalSeedPack } from './church-dna.js';
/**
 * Splice™ v19.6 — Cross-Layer Nervous System (bus.js)
 * Tenant/Campus/Member scoped storage, Practice Mode sessionStorage sandbox,
 * BroadcastChannel cross-tab sync, Safety Separation, 50-State 2026 IRS tracking,
 * 3-Axis Church Profile, Recon Leads, 3-Wave Relief & Plus Codes.
 */

import { idbGet, idbSet } from './storage-idb.js';
import { getConfig, getStorageScope, state } from './state.js';

export const IRS_2026_W9_UNIVERSAL_FLOOR_CENTS = 60000; // $600 universal W-9 prompt floor (50-state safety)
export const IRS_2026_W9_SOFT_CENTS = 100000; // $1,000 soft prompt
export const IRS_2026_W9_HARD_CENTS = 200000; // $2,000 federal hard W-9 lock (2026 1099-NEC / 1099-MISC)
export const IRS_2026_ATTORNEY_HARD_CENTS = 60000; // $600 statutory attorney Box 10 exception

const KEYS = {
  assets: 'splice_v193_member_assets',
  vouchers: 'splice_v193_business_vouchers',
  vault: 'splice_v194_benevolence_vault',
  budgetCap: 'splice_v1941_benevolence_cap',
  aid: 'splice_v193_aid_partners',
  cues: 'splice_v193_warm_touch_cues',
  handoffs: 'splice_v193_helper_handoffs',
  launchpad: 'splice_v193_launchpad_state',
  departures: 'splice_v193_connector_departures',
  profile3Axis: 'splice_v1932_church_profile_3axis',
  bulletin: 'splice_v1932_neighbor_bulletin',
  safetySeparation: 'splice_v196_safety_separation',
  safetyTombstones: 'splice_v196_safety_tombstones',
  guardrails: 'splice_v307_benevolence_guardrails'
};

export const CHURCH_SIZE_BANDS = [
  { id: 'micro', label: 'Under 50 (Seed / House / Plant)', flockTip: 'Keep it simple: peer favors, 14-day meal Care Tides, and local 211 partners ($0 forever Seed tier).' },
  { id: 'small', label: '50–125 (Small Church)', flockTip: 'Lean Care Team: prioritize Meals, Porch Drops, and Rides so the pastor never carries care alone.' },
  { id: 'mid', label: '126–250 (Mid-Size Church)', flockTip: 'Sweet spot for 12-home Care Teams, Care Helpers, and 6 public neighborhood hubs.' },
  { id: 'large', label: '251–600 (Large Church)', flockTip: 'Route practical needs to Small Groups first, backed by Care Leads and two-signer Care Fund checks.' },
  { id: 'larger', label: '601–1,500 (Larger Church)', flockTip: 'Use Neighborhood Care Leads, 8-hour unclaimed safety nets, and rotating helper rest weeks.' },
  { id: 'xl', label: '1,500+ (Very Large / Regional)', flockTip: 'Launch parish Care Desks, partner church coordination, and one-way church calendar sync.' },
  { id: 'multicampus', label: 'Multi-Campus (2+ Locations)', flockTip: 'Empower campus-level Care Teams with shared elder oversight and automatic volunteer pace caps.' }
];

export const CAMPUS_MODELS = [
  { id: 'single_site', label: 'Single Permanent Building', tip: 'Unlocks 7-Day Open Community Spaces and Lobby Welcome Kiosk.' },
  { id: 'portable', label: 'Portable / Rented Facility (School/Theater)', tip: 'Adapts Lobby Kiosk to Welcome Tent mode and emphasizes Shared Tables in homes.' },
  { id: 'multi_campus', label: 'Multi-Campus / Regional Sites', tip: 'Enables Multi-Campus Zones and corridor-level Care Team routing.' }
];

export const COMMUNITY_SETTINGS = [
  { id: 'urban', label: 'Urban Core', ringDesc: 'Rings: 2m / 5m / 10m', rings: [2, 5, 10], tip: 'High density, transit focus, and multi-unit address awareness.' },
  { id: 'suburban', label: 'Suburban / Growing Area', ringDesc: 'Rings: 5m / 10m / 15m', rings: [5, 10, 15], tip: 'School-corridor hubs, commuter schedules, and young-family backup.' },
  { id: 'small_town', label: 'Small Town / Exurban', ringDesc: 'Rings: 8m / 15m / 25m', rings: [8, 15, 25], tip: 'Cross-town civic hubs, senior support, and storm/snow mutual aid.' },
  { id: 'rural', label: 'Rural / Agricultural', ringDesc: 'Rings: 15m / 25m / 40m', rings: [15, 25, 40], tip: 'Wide-radius corridors, county-seat hubs, and weather phone-visit mode.' }
];

const DEFAULT_ASSETS = {
  aslSigners: 2,
  certifiedAslInterpreters: 1,
  formalMedicalInterpreters: 1,
  formalLegalInterpreters: 0,
  communityBridges: ['Deaf / Hard of Hearing', 'Hispanic / Latino', 'Hmong'],
  motelOwners: 1,
  shortTermHospitalityRooms: 2,
  accreditedHostHomeInterest: 1,
  mapStewards: 1,
  snowblowers: 4,
  blockoutDates: '',
  householdSyncMode: 'Serve Together'
};

const DEFAULT_VOUCHERS = [
  {
    id: 'vch_1',
    code: 'SPL-2026-104',
    vendorName: 'Coborn’s Grocery',
    vendorType: 'grocery_goods',
    paymentMethod: 'check_ach',
    payeeState: 'MN',
    amountCents: 15000,
    householdLabel: 'West Corridor Family',
    approver1: 'Deacon Sarah',
    approver2: 'Pastor Eli',
    w9OnFile: false,
    status: 'Issued (Closed-Loop)',
    createdAt: '2026-11-18'
  }
];

const DEFAULT_VAULT = [
  {
    id: 'ben_1',
    date: '2026-10-18',
    vendorName: 'Valley View Rentals LLC',
    vendorType: 'landlord_rent',
    paymentMethod: 'check_ach',
    payeeState: 'MN',
    paidToPropertyManager: false,
    irsForm: '1099-MISC Box 1 (Rent)',
    amountCents: 115000,
    unitKey: '412 MAIN ST #2B',
    approver1: 'Deacon Sarah',
    approver2: 'Pastor Eli',
    recusedLeader: '',
    w9OnFile: true,
    verifiedHardship: 'Job gap rent bridge (direct to landlord)'
  },
  {
    id: 'ben_2',
    date: '2026-11-12',
    vendorName: 'Meadowbrook Auto & Tire',
    vendorType: 'auto_service',
    paymentMethod: 'check_ach',
    payeeState: 'MN',
    paidToPropertyManager: false,
    irsForm: '1099-NEC Box 1a',
    amountCents: 68000,
    unitKey: '805 OAK AVE #104',
    approver1: 'Deacon Mark',
    approver2: 'Elder Tim',
    recusedLeader: 'Deacon Sarah (Relative — Recused)',
    w9OnFile: false,
    verifiedHardship: 'Alternator repair for single-parent work commute'
  }
];

const DEFAULT_AID_PARTNERS = [
  { id: 'aid_1', name: 'Riverview Area Food Shelf', category: 'Food', status: 'Open', note: 'Tue/Thu/Sat walk-in hours', lastOutcome: 'Connected ✓' },
  { id: 'aid_2', name: 'County Community Action (EAP)', category: 'Utilities / Energy', status: 'Thin', note: 'Seasonal utility assistance — apply early', lastOutcome: 'Waitlisted' },
  { id: 'aid_3', name: 'Local Emergency Rent Prevention (211)', category: 'Housing', status: 'Open', note: 'Requires landlord W-9 + lease copy', lastOutcome: 'Connected ✓' }
];

const DEFAULT_BULLETIN = [
  {
    id: 'nb_1',
    lane: 'chores',
    title: 'Lawn Mowing, Yard Help & Dog Walking',
    offeredBy: 'Lindsey Family (Parent-Managed Teen)',
    area: 'Northside Area',
    exchange: 'Paid Side-Job / Teen Work',
    leadTime: '3+ Days Notice',
    notes: 'Happy to help neighbors ahead of storms or weekend trips. All inquiries go through parents.',
    certs: '',
    isYouthListing: true,
    parentManaged: true,
    paused: false
  },
  {
    id: 'nb_2',
    lane: 'chores',
    title: 'Freezer Soup Swap & Light Errands',
    offeredBy: 'Rachel M.',
    area: 'West Corridor',
    exchange: 'Skill / Time Swap',
    leadTime: '1+ Week Notice',
    notes: 'Love batch-cooking soups — happy to swap for yard help or minor home fixes.',
    certs: '',
    isYouthListing: false,
    parentManaged: false,
    paused: false
  },
  {
    id: 'nb_3',
    lane: 'babysitting',
    title: 'Friday Evening Date-Night Babysitting',
    offeredBy: 'Hannah K. (Parent-Managed Teen)',
    area: 'Central Area',
    exchange: 'Paid Side-Job / Teen Work',
    leadTime: '1+ Week Notice',
    notes: 'Private family arrangement only. References available from church parents on request.',
    certs: 'Red Cross Babysitter & CPR (Self-Reported)',
    isYouthListing: true,
    parentManaged: true,
    paused: false
  }
];

const listeners = new Map();
const SYNC_CHANNEL_NAME = 'splice-sync';
const SYNC_FALLBACK_KEY = 'splice_v196_tab_sync';
let syncChannel = null;

function isPracticeModeActive() {
  try {
    return Boolean(getConfig().practiceMode);
  } catch {
    return false;
  }
}

function getTenantScopeOnly() {
  const t = String(state.tenantId || 'westbridge').replace(/[^a-z0-9_-]/gi, '');
  return `${t}:all:tenant`;
}

function loadJson(key, fallback, { tenantWide = false } = {}) {
  const scope = tenantWide ? getTenantScopeOnly() : getStorageScope();
  const practiceKey = `practice:${scope}:${key}`;
  try {
    if (isPracticeModeActive()) {
      const pRaw = sessionStorage.getItem(practiceKey);
      if (pRaw) return JSON.parse(pRaw);
    }
    const idbVal = idbGet(key, undefined, scope);
    if (idbVal !== undefined && idbVal !== null) return idbVal;
    const scopedLs = localStorage.getItem(`${scope}::${key}`);
    if (scopedLs) return JSON.parse(scopedLs);
    // Backward-compatible read of legacy un-namespaced v19.5 key
    const legacyRaw = localStorage.getItem(key);
    return legacyRaw ? JSON.parse(legacyRaw) : fallback;
  } catch {
    return fallback;
  }
}

function pruneOldLogsForQuota() {
  try {
    const scope = getStorageScope();
    for (const trimKey of [RECON_REPORTS_KEY, THREE_WAVE_PLANS_KEY, MENTOR_PAIRINGS_KEY]) {
      const full = `${scope}::${trimKey}`;
      const raw = localStorage.getItem(full);
      if (!raw) continue;
      const arr = JSON.parse(raw);
      if (Array.isArray(arr) && arr.length > 15) {
        localStorage.setItem(full, JSON.stringify(arr.slice(0, 15)));
      }
    }
  } catch { /* ignore */ }
}

function saveJson(key, val, { tenantWide = false } = {}) {
  const scope = tenantWide ? getTenantScopeOnly() : getStorageScope();
  const practiceKey = `practice:${scope}:${key}`;
  if (isPracticeModeActive()) {
    try { sessionStorage.setItem(practiceKey, JSON.stringify(val)); } catch { /* ignore */ }
    return;
  }
  idbSet(key, val, scope);
  try {
    localStorage.setItem(`${scope}::${key}`, JSON.stringify(val));
  } catch (err) {
    if (err && (err.name === 'QuotaExceededError' || err.code === 22)) {
      pruneOldLogsForQuota();
      try { localStorage.setItem(`${scope}::${key}`, JSON.stringify(val)); } catch { /* IDB holds primary */ }
    }
  }
}

function initCrossTabSync() {
  if (typeof window === 'undefined') return;
  if (typeof BroadcastChannel !== 'undefined' && !syncChannel) {
    try {
      syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      syncChannel.onmessage = (evt) => {
        const msg = evt?.data;
        if (msg && msg.type) emitBusLocal(msg.type, { ...(msg.detail || {}), fromOtherTab: true });
      };
    } catch { /* fallback below */ }
  }
  window.addEventListener('storage', (evt) => {
    if (evt.key !== SYNC_FALLBACK_KEY || !evt.newValue) return;
    try {
      const msg = JSON.parse(evt.newValue);
      if (msg && msg.type) emitBusLocal(msg.type, { ...(msg.detail || {}), fromOtherTab: true });
    } catch { /* ignore */ }
  });
}

initCrossTabSync();

function emitBusLocal(eventName, detail = {}) {
  const set = listeners.get(eventName);
  if (set) {
    for (const fn of set) {
      try { fn(detail); } catch { /* isolate subscriber errors */ }
    }
  }
}

const CROSS_TAB_EVENTS = new Set([
  'quick_exit',
  'sanctuary_lock_toggled',
  'campus_switched',
  'sign_out',
  'safety_separation_updated'
]);

export function emitBus(eventName, detail = {}) {
  emitBusLocal(eventName, detail);
  if (CROSS_TAB_EVENTS.has(eventName) && !detail?.fromOtherTab) {
    const payload = { type: eventName, detail, ts: Date.now() };
    if (syncChannel) {
      try { syncChannel.postMessage(payload); } catch { /* ignore */ }
    } else {
      try { localStorage.setItem(SYNC_FALLBACK_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
    }
  }
}

export function onBus(eventName, fn, { signal } = {}) {
  if (!listeners.has(eventName)) listeners.set(eventName, new Set());
  listeners.get(eventName).add(fn);
  const unsub = () => listeners.get(eventName)?.delete(fn);
  if (signal && typeof signal.addEventListener === 'function') {
    signal.addEventListener('abort', unsub, { once: true });
  }
  return unsub;
}

// ===== CROSS-CAMPUS SAFETY SEPARATION (F-052 / Q-73) =====
function normalizePersonToken(idOrName) {
  return String(idOrName || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function hashPairDeterministic(a, b) {
  const sorted = [normalizePersonToken(a), normalizePersonToken(b)].sort().join('|');
  let h = 2166136261;
  for (let i = 0; i < sorted.length; i++) {
    h ^= sorted.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `ss_${(h >>> 0).toString(16)}`;
}

export function getSafetySeparationPairs() {
  return loadJson(KEYS.safetySeparation, [], { tenantWide: true });
}

export function getHashedSafetyTombstones() {
  return loadJson(KEYS.safetyTombstones, [], { tenantWide: true });
}

export function addSafetySeparationPair(partyA, partyB, level = 2, reasonCode = 'boundary') {
  const a = normalizePersonToken(partyA);
  const b = normalizePersonToken(partyB);
  if (!a || !b || a === b) return null;
  const pairHash = hashPairDeterministic(a, b);
  const list = getSafetySeparationPairs();
  if (!list.some(p => p.pairHash === pairHash)) {
    list.unshift({
      pairHash,
      level: Number(level) || 2,
      reasonCode: String(reasonCode || 'boundary'),
      createdAt: new Date().toISOString().slice(0, 10)
    });
    saveJson(KEYS.safetySeparation, list.slice(0, 200), { tenantWide: true });
  }
  const tombstones = getHashedSafetyTombstones();
  if (!tombstones.includes(pairHash)) {
    tombstones.unshift(pairHash);
    saveJson(KEYS.safetyTombstones, tombstones.slice(0, 500), { tenantWide: true });
  }
  emitBus('safety_separation_updated', { pairHash, level });
  return pairHash;
}

export function isSafetySeparated(partyA, partyB) {
  const a = normalizePersonToken(partyA);
  const b = normalizePersonToken(partyB);
  if (!a || !b || a === b) return false;
  const pairHash = hashPairDeterministic(a, b);
  const active = getSafetySeparationPairs();
  if (active.some(p => p.pairHash === pairHash)) return true;
  const tombstones = getHashedSafetyTombstones();
  return tombstones.includes(pairHash);
}

// ===== OFFLINE OPEN LOCATION CODE (PLUS CODE) ENCODER =====
const OLC_ALPHABET = '23456789CFGHJMPQRVWX';
export function encodePlusCode(lat, lng) {
  let latVal = Math.min(90, Math.max(-90, Number(lat) || 45.2102)) + 90;
  let lngVal = ((Number(lng) || -93.6650) + 180) % 360;
  if (lngVal < 0) lngVal += 360;
  if (latVal === 180) latVal -= 0.000125;

  let code = '';
  let step = 20;
  for (let i = 0; i < 5; i++) {
    const latDigit = Math.floor(latVal / step);
    const lngDigit = Math.floor(lngVal / step);
    latVal -= latDigit * step;
    lngVal -= lngDigit * step;
    code += OLC_ALPHABET[latDigit] + OLC_ALPHABET[lngDigit];
    if (i === 3) code += '+';
    step /= 20;
  }
  return code;
}

export function formatPlusCode(lat, lng, city = '') {
  const full = encodePlusCode(lat, lng);
  const shortCore = full.slice(4);
  return {
    full,
    shortLocal: city ? `${shortCore} ${city}`.trim() : full
  };
}

// ===== 3-AXIS CHURCH PROFILE =====
export function getChurchProfile3Axis() {
  return loadJson(KEYS.profile3Axis, {
    sizeBand: 'mid',
    campusModel: 'single_site',
    setting: 'small_town'
  }, { tenantWide: true });
}

export function updateChurchProfile3Axis(patch) {
  const next = { ...getChurchProfile3Axis(), ...(patch || {}) };
  saveJson(KEYS.profile3Axis, next, { tenantWide: true });
  emitBus('church_profile_changed', next);
  return next;
}

// ===== LAUNCHPAD & CONNECTOR DEPARTURES =====
export function getLaunchpadState() {
  return loadJson(KEYS.launchpad, { completedSteps: [], collapsed: false });
}

export function updateLaunchpadState(patch) {
  const next = { ...getLaunchpadState(), ...(patch || {}) };
  saveJson(KEYS.launchpad, next);
  return next;
}

export function getConnectorDepartures() {
  return loadJson(KEYS.departures, []);
}

export function triggerConnectorDeparted(leaderName) {
  const list = getConnectorDepartures();
  list.unshift({
    id: `dep_${Date.now()}`,
    leaderName: String(leaderName || 'Group Leader'),
    date: new Date().toISOString().slice(0, 10),
    status: '30-Day Group Check-In Queued'
  });
  saveJson(KEYS.departures, list.slice(0, 12));
  emitBus('connector_departed', { leaderName });
}

// ===== MEMBER ASSETS & MEMBER SERVICES / NEIGHBOR BULLETIN =====
export function getMemberAssetsSummary() {
  return { ...DEFAULT_ASSETS, ...loadJson(KEYS.assets, {}) };
}

export function syncMemberAssets(patch) {
  const next = { ...getMemberAssetsSummary(), ...(patch || {}) };
  saveJson(KEYS.assets, next);
  emitBus('member_assets_changed', next);
  return next;
}

export function getNeighborBulletin(dna = null) {
  const seeds = getBespokeDemoSeeds(dna || undefined);
  const list = loadJson(KEYS.bulletin, DEFAULT_BULLETIN.map(b => ({ ...b })));
  return list.map(b => (b && b.id === 'nb_1' && !b.userEdited)
    ? { ...b, seedOrigin: 'demo', title: seeds.bulletin1Title }
    : b);
}

export function addNeighborBulletinListing(entry) {
  const title = String(entry.title || '').trim();
  const offeredBy = String(entry.offeredBy || '').trim();
  if (!title || !offeredBy) {
    return { ok: false, message: 'Please enter what you can help with and your name.' };
  }
  if (entry.isYouthListing && !entry.parentManaged) {
    return { ok: false, message: 'Safety Lock: Youth (under 18) listings must be created and managed by a parent/guardian.' };
  }
  const list = getNeighborBulletin();
  list.unshift({
    id: `nb_${Date.now()}`,
    lane: entry.lane === 'babysitting' ? 'babysitting' : 'chores',
    title,
    offeredBy,
    area: String(entry.area || 'Local Area').trim(),
    exchange: String(entry.exchange || 'Free Favor'),
    leadTime: String(entry.leadTime || '1+ Week Notice'),
    notes: String(entry.notes || '').trim().slice(0, 180),
    certs: String(entry.certs || '').trim().slice(0, 120),
    isYouthListing: Boolean(entry.isYouthListing),
    parentManaged: Boolean(entry.parentManaged),
    paused: false
  });
  saveJson(KEYS.bulletin, list.slice(0, 40));
  emitBus('bulletin_changed', { count: list.length });
  return { ok: true };
}

export function toggleNeighborBulletinPause(id) {
  const list = getNeighborBulletin();
  const target = list.find(item => item.id === id);
  if (target) {
    target.paused = !target.paused;
    saveJson(KEYS.bulletin, list);
    emitBus('bulletin_changed', { id, paused: target.paused });
  }
}

// ===== WARM TOUCH CUES & CARE HELPER HANDOFFS =====
export function getWarmTouchCues() {
  return loadJson(KEYS.cues, {});
}

export function logWarmTouchCue(householdId, householdName, cue) {
  const map = getWarmTouchCues();
  map[householdId] = {
    householdId,
    householdName: String(householdName || 'Care Household'),
    cue: String(cue || '').trim().slice(0, 140),
    loggedAt: new Date().toLocaleDateString()
  };
  saveJson(KEYS.cues, map);
  emitBus('warm_touch_logged', map[householdId]);
}

export function getHelperHandoffState() {
  return loadJson(KEYS.handoffs, {});
}

export function setHelperHandoffState(householdId, statusLabel) {
  const map = getHelperHandoffState();
  map[householdId] = statusLabel;
  saveJson(KEYS.handoffs, map);
  emitBus('helper_handoff_changed', { householdId, statusLabel });
}

// ===== LOCAL 211 & AID PARTNERS =====
export function getAidPartners(dna = null) {
  const seeds = getBespokeDemoSeeds(dna || undefined);
  const pack = resolveRegionalSeedPack(dna || undefined, getConfig(), { id: state?.tenantId, stateCode: getConfig()?.stateCodeOverride });
  const list = loadJson(KEYS.aid, DEFAULT_AID_PARTNERS.map(p => ({ ...p })));
  return list.map(p => {
    if (!p || p.userEdited) return p;
    if (p.id === "aid_1") return { ...p, seedOrigin: "demo", name: pack.foodShelfName };
    if (p.id === "aid_2") return { ...p, seedOrigin: "demo", name: pack.utilityAgencyName, note: seeds.aidEnergyNote };
    if (p.id === "aid_3") return { ...p, seedOrigin: "demo", name: pack.housingAgencyName };
    return p;
  });
}

export function addCustomAidPartner(entry = {}) {
  const name = String(entry.name || "").trim();
  if (!name) return { ok: false, message: "Enter a local agency or resource name first." };
  const list = getAidPartners();
  const rec = {
    id: "aid_" + Date.now(),
    name: name.slice(0, 80),
    category: String(entry.category || "Community Aid").trim().slice(0, 40),
    status: ["Open", "Thin", "Full"].includes(entry.status) ? entry.status : "Open",
    note: String(entry.note || "Local church partner").trim().slice(0, 140),
    url: /^https:\/\//i.test(String(entry.url || "").trim()) ? String(entry.url).trim().slice(0, 180) : "",
    lastOutcome: "Connected \u2713",
    userEdited: true
  };
  list.unshift(rec);
  saveJson(KEYS.aid, list.slice(0, 30));
  emitBus("aid_partner_updated", rec);
  return { ok: true, record: rec };
}

export function recordAidOutcome(partnerId, outcome) {
  const list = getAidPartners();
  const p = list.find(x => x.id === partnerId);
  if (!p) return;
  p.lastOutcome = outcome;
  if (outcome === 'Closed Door') p.status = 'Full';
  else if (outcome === 'Waitlisted') p.status = 'Thin';
  else p.status = 'Open';
  saveJson(KEYS.aid, list);
  emitBus('aid_partner_updated', p);
}

// ===== UNIFIED 50-STATE 2026 IRS BENEVOLENCE ENGINE =====
export function normalizeUnitAddress(streetRaw, unitRaw = '') {
  const street = String(streetRaw || '')
    .toUpperCase()
    .replace(/[.,]/g, ' ')
    .replace(/\bSTREET\b/g, 'ST')
    .replace(/\bAVENUE\b/g, 'AVE')
    .replace(/\bROAD\b/g, 'RD')
    .replace(/\bDRIVE\b/g, 'DR')
    .replace(/\bLANE\b/g, 'LN')
    .replace(/\bCOURT\b/g, 'CT')
    .replace(/\s+/g, ' ')
    .trim();

  const unit = String(unitRaw || '')
    .toUpperCase()
    .replace(/\b(?:APT|APARTMENT|UNIT|SUITE|STE|LOT|NO|#)\b/g, '')
    .replace(/[^A-Z0-9-]/g, '')
    .trim();

  if (!street) return '';
  return unit ? `${street} #${unit}` : street;
}

export function is1099ReportableCategory(vendorType, paymentMethod = 'check_ach', { paidToPropertyManager = false } = {}) {
  if (paymentMethod === 'card_1099k') return false; // IRC § 6050W — 1099-K threshold ($20k & 200 txns), never double-reported on NEC/MISC
  if (vendorType === 'landlord_rent' && paidToPropertyManager) return false; // Real estate agent / property manager exemption
  return ['landlord_rent', 'auto_service', 'motel_lodging', 'medical_provider', 'attorney_gross'].includes(vendorType);
}

export function validateDistinctApprovers(approver1, approver2) {
  const a1 = String(approver1 || '').trim();
  const a2 = String(approver2 || '').trim();
  if (!a1 || !a2) {
    return { ok: false, message: 'Dual-Leader Control requires two named approvers (neither can be blank).' };
  }
  if (a1.toLowerCase() === a2.toLowerCase()) {
    return { ok: false, message: 'Dual-Leader Control requires two DIFFERENT approvers — one person cannot self-approve.' };
  }
  return { ok: true, a1, a2 };
}

export function getBenevolenceGuardrails() {
  const saved = loadJson(KEYS.guardrails, {}) || {};
  return {
    earlyW9ThresholdDollars: Math.max(100, Math.min(1900, Math.round(Number(saved.earlyW9ThresholdDollars) || 1500))),
    dualApprovalMinDollars: Math.max(0, Math.min(500, Math.round(Number(saved.dualApprovalMinDollars) || 0))),
    microReceiptMaxDollars: Math.max(10, Math.min(50, Math.round(Number(saved.microReceiptMaxDollars) || 50))),
    customPrecautions: String(saved.customPrecautions || "").trim().slice(0, 280),
    updatedAt: String(saved.updatedAt || "2026-12-28")
  };
}

export function saveBenevolenceGuardrails(patch = {}) {
  const cur = getBenevolenceGuardrails();
  const next = {
    earlyW9ThresholdDollars: Math.max(100, Math.min(1900, Math.round(Number(patch.earlyW9ThresholdDollars ?? cur.earlyW9ThresholdDollars) || 1500))),
    dualApprovalMinDollars: Math.max(0, Math.min(500, Math.round(Number(patch.dualApprovalMinDollars ?? cur.dualApprovalMinDollars) || 0))),
    microReceiptMaxDollars: Math.max(10, Math.min(50, Math.round(Number(patch.microReceiptMaxDollars ?? cur.microReceiptMaxDollars) || 50))),
    customPrecautions: String(patch.customPrecautions ?? cur.customPrecautions ?? "").trim().slice(0, 280),
    updatedAt: new Date().toISOString().slice(0, 10)
  };
  saveJson(KEYS.guardrails, next);
  emitBus("benevolence_guardrails_updated", next);
  return next;
}

export function getVouchers() {
  const pack = resolveRegionalSeedPack(undefined, getConfig(), { id: state?.tenantId, stateCode: getConfig()?.stateCodeOverride });
  const list = loadJson(KEYS.vouchers, DEFAULT_VOUCHERS.map(v => ({ ...v })));
  return list.map(v => {
    if (!v || v.userEdited || v.id !== "vch_1") return v;
    return {
      ...v,
      vendorName: pack.groceryVendor,
      payeeState: pack.stateCode,
      approver1: pack.backupLeader,
      approver2: pack.primaryLeader
    };
  });
}

export function getVaultEntries() {
  const pack = resolveRegionalSeedPack(undefined, getConfig(), { id: state?.tenantId, stateCode: getConfig()?.stateCodeOverride });
  const list = loadJson(KEYS.vault, DEFAULT_VAULT.map(v => ({ ...v })));
  return list.map(e => {
    if (!e || e.userEdited) return e;
    if (e.id === "ben_1") {
      return { ...e, vendorName: pack.landlordVendor, payeeState: pack.stateCode, approver1: pack.backupLeader, approver2: pack.primaryLeader };
    }
    if (e.id === "ben_2") {
      return {
        ...e,
        vendorName: pack.autoVendor,
        payeeState: pack.stateCode,
        approver1: pack.thirdLeader,
        approver2: pack.fourthLeader,
        recusedLeader: pack.isBuiltInMnDemo ? e.recusedLeader : (pack.backupLeader + " (Relative \u2014 Recused)")
      };
    }
    return e;
  });
}

export function getBenevolenceBudgetCap() {
  return loadJson(KEYS.budgetCap, { monthlyCapDollars: 2500, updatedAt: '2026-12-01' });
}

export function setBenevolenceBudgetCap(dollars) {
  const clean = Math.max(0, Math.round(Number(dollars) || 0));
  const next = { monthlyCapDollars: clean, updatedAt: new Date().toISOString().slice(0, 10) };
  saveJson(KEYS.budgetCap, next);
  emitBus('benevolence_cap_updated', next);
  return next;
}

export function getCombined2026VendorTotals() {
  const totals = new Map();
  const addRow = (vendorName, vendorType, paymentMethod, amountCents, w9OnFile, paidToPropertyManager = false) => {
    const key = String(vendorName || '').trim().toLowerCase();
    if (!key) return;
    const reportable = is1099ReportableCategory(vendorType, paymentMethod, { paidToPropertyManager });
    const prev = totals.get(key) || {
      vendorName: String(vendorName || '').trim(),
      vendorType,
      totalCents: 0,
      reportableCents: 0,
      w9OnFile: false,
      count: 0
    };
    prev.totalCents += Number(amountCents) || 0;
    if (reportable) prev.reportableCents += Number(amountCents) || 0;
    prev.w9OnFile = prev.w9OnFile || Boolean(w9OnFile);
    prev.count += 1;
    totals.set(key, prev);
  };

  for (const row of getVaultEntries()) {
    if (String(row.date || '').startsWith('2026')) {
      addRow(row.vendorName, row.vendorType, row.paymentMethod || 'check_ach', row.amountCents, row.w9OnFile, Boolean(row.paidToPropertyManager));
    }
  }
  for (const v of getVouchers()) {
    if (String(v.createdAt || '').startsWith('2026')) {
      addRow(v.vendorName, v.vendorType, v.paymentMethod || 'check_ach', v.amountCents, v.w9OnFile, Boolean(v.paidToPropertyManager));
    }
  }
  return [...totals.values()];
}

export function getVendorYtdCents(vendorName) {
  const key = String(vendorName || '').trim().toLowerCase();
  const hit = getCombined2026VendorTotals().find(t => t.vendorName.toLowerCase() === key);
  return hit ? hit.reportableCents : 0;
}

export function issueBusinessVoucher(payload) {
  if (payload.isEmployeeOrStaff || payload.isOfficerOrBoard) {
    return { ok: false, message: 'IRS Tax Block (IRC § 102(c) / § 4958): Assistance to church employees, officers, or board members must route through Payroll/Board review — never tax-free benevolence.' };
  }
  const vendorName = String(payload.vendorName || '').trim();
  const amountCents = Math.round(Number(payload.amountDollars || 0) * 100);
  if (!vendorName || amountCents <= 0 || !payload.dualApproved) {
    return { ok: false, message: 'Enter vendor name, dollar amount, and confirm Dual-Leader Approval.' };
  }
  const appCheck = validateDistinctApprovers(payload.approver1, payload.approver2);
  if (!appCheck.ok) return appCheck;

  const paymentMethod = payload.paymentMethod === 'card_1099k' ? 'card_1099k' : 'check_ach';
  const paidToPropertyManager = Boolean(payload.paidToPropertyManager);
  const reportable = is1099ReportableCategory(payload.vendorType, paymentMethod, { paidToPropertyManager });
  const nextReportableYtd = getVendorYtdCents(vendorName) + (reportable ? amountCents : 0);
  const hardThreshold = payload.vendorType === 'attorney_gross' ? IRS_2026_ATTORNEY_HARD_CENTS : IRS_2026_W9_HARD_CENTS;

  if (reportable && nextReportableYtd >= hardThreshold && !payload.w9OnFile) {
    return {
      ok: false,
      message: `2026 IRS $${(hardThreshold / 100).toLocaleString()} Lock: Combined Vouchers + Vault for ${vendorName} reaches $${(nextReportableYtd / 100).toFixed(2)}. Collect Form W-9 first (IRIS e-file required).`
    };
  }

  const list = getVouchers();
  const record = {
    id: `vch_${Date.now()}`,
    code: `SPL-2026-${105 + list.length}`,
    vendorName,
    vendorType: payload.vendorType || 'grocery_goods',
    paymentMethod,
    payeeState: String(payload.payeeState || getConfig()?.stateCodeOverride || 'MN').toUpperCase().slice(0, 2),
    paidToPropertyManager,
    amountCents,
    householdLabel: String(payload.householdLabel || 'Local Household').trim(),
    approver1: appCheck.a1,
    approver2: appCheck.a2,
    w9OnFile: Boolean(payload.w9OnFile),
    status: 'Issued (Closed-Loop)',
    createdAt: new Date().toISOString().slice(0, 10)
  };
  list.unshift(record);
  saveJson(KEYS.vouchers, list.slice(0, 60));
  emitBus('voucher_issued', record);

  const softWarn = reportable && nextReportableYtd >= IRS_2026_W9_UNIVERSAL_FLOOR_CENTS && !payload.w9OnFile
    ? `50-State W-9 Prompt: ${vendorName} is at $${(nextReportableYtd / 100).toFixed(2)} combined 2026 YTD — collect Form W-9 early (covers $600 non-conforming states & $2,000 federal).`
    : '';
  return { ok: true, record, softWarn };
}

export function recordBenevolenceVaultEntry(payload) {
  if (payload.isEmployeeOrStaff || payload.isOfficerOrBoard) {
    return { ok: false, message: 'IRS Tax Block (IRC § 102(c) / § 4958): Assistance to church employees, officers, or board members must route through Payroll/Board review — never tax-free benevolence.' };
  }
  const vendorName = String(payload.vendorName || '').trim();
  const amountCents = Math.round(Number(payload.amountDollars || 0) * 100);
  if (!vendorName || amountCents <= 0 || !payload.dualApproved) {
    return { ok: false, message: 'Enter vendor name, dollar amount, and confirm Dual-Leader Approval.' };
  }
  const appCheck = validateDistinctApprovers(payload.approver1, payload.approver2);
  if (!appCheck.ok) return appCheck;

  const paymentMethod = payload.paymentMethod === 'card_1099k' ? 'card_1099k' : 'check_ach';
  const paidToPropertyManager = Boolean(payload.paidToPropertyManager);
  const reportable = is1099ReportableCategory(payload.vendorType, paymentMethod, { paidToPropertyManager });
  const nextReportableYtd = getVendorYtdCents(vendorName) + (reportable ? amountCents : 0);
  const hardThreshold = payload.vendorType === 'attorney_gross' ? IRS_2026_ATTORNEY_HARD_CENTS : IRS_2026_W9_HARD_CENTS;

  if (reportable && nextReportableYtd >= hardThreshold && !payload.w9OnFile) {
    return {
      ok: false,
      message: `2026 IRS $${(hardThreshold / 100).toLocaleString()} Lock: Combined Vouchers + Vault for ${vendorName} reaches $${(nextReportableYtd / 100).toFixed(2)}. Collect Form W-9 first (IRIS e-file required).`
    };
  }

  let irsForm = 'Exempt Direct Aid';
  if (paymentMethod === 'card_1099k') irsForm = '1099-K Processor Reported ($20k & 200 txns — Do Not Double-File)';
  else if (payload.vendorType === 'landlord_rent' && paidToPropertyManager) irsForm = 'Exempt (Paid to Property Manager / Real Estate Agent)';
  else if (payload.vendorType === 'attorney_gross') irsForm = '1099-MISC Box 10 ($600 Statutory)';
  else if (payload.vendorType === 'medical_provider') irsForm = '1099-MISC Box 6 (Medical — Includes Corps)';
  else if (payload.vendorType === 'landlord_rent') irsForm = '1099-MISC Box 1 (Rent)';
  else if (reportable) irsForm = '1099-NEC Box 1a';

  const list = getVaultEntries();
  const record = {
    id: `ben_${Date.now()}`,
    date: new Date().toISOString().slice(0, 10),
    vendorName,
    vendorType: payload.vendorType || 'utility_direct',
    paymentMethod,
    payeeState: String(payload.payeeState || getConfig()?.stateCodeOverride || 'MN').toUpperCase().slice(0, 2),
    paidToPropertyManager,
    irsForm,
    amountCents,
    unitKey: normalizeUnitAddress(payload.street, payload.unit),
    payeeStreet: String(payload.street || '').trim().slice(0, 100),
    payeeCity: String(payload.city || '').trim().slice(0, 60),
    payeeZip: String(payload.zip || '').trim().slice(0, 12),
    approver1: appCheck.a1,
    approver2: appCheck.a2,
    recusedLeader: String(payload.recusedLeader || '').trim(),
    w9OnFile: Boolean(payload.w9OnFile),
    verifiedHardship: String(payload.verifiedHardship || 'Verified household hardship').trim()
  };
  list.unshift(record);
  saveJson(KEYS.vault, list.slice(0, 60));
  emitBus('vault_entry_recorded', record);

  const softWarn = reportable && nextReportableYtd >= IRS_2026_W9_UNIVERSAL_FLOOR_CENTS && !payload.w9OnFile
    ? `50-State W-9 Prompt: ${vendorName} is at $${(nextReportableYtd / 100).toFixed(2)} combined 2026 YTD — collect Form W-9 early (covers $600 non-conforming states & $2,000 federal).`
    : '';
  return { ok: true, record, softWarn };
}

// ===== RESTORED v19.3 EXPORTS =====
export function recordWarmTouchCue(householdId, householdName, cue) {
  return logWarmTouchCue(householdId, householdName, cue);
}

const HUB_DROPS_KEY = 'splice_v193_hub_drops';
export function getScheduledHubDrops() {
  return loadJson(HUB_DROPS_KEY, []);
}

export function scheduleHubDrop(drop) {
  const list = getScheduledHubDrops();
  const entry = {
    id: `hd_${Date.now()}`,
    hubId: drop?.hubId || '',
    hubName: String(drop?.hubName || 'Civic Hub'),
    date: String(drop?.date || new Date().toISOString().slice(0, 10)),
    items: String(drop?.items || 'Care Drop').trim(),
    lead: String(drop?.lead || 'Care Team').trim()
  };
  list.unshift(entry);
  saveJson(HUB_DROPS_KEY, list.slice(0, 40));
  emitBus('hub_drop_scheduled', entry);
  return entry;
}

export function getCommunityBridgesSummary() {
  const assets = getMemberAssetsSummary();
  return Array.isArray(assets.communityBridges) ? assets.communityBridges : [];
}

export function getSettingReachRings(settingId) {
  const activeId = settingId || getChurchProfile3Axis().setting || 'small_town';
  const found = COMMUNITY_SETTINGS.find(s => s.id === activeId) || COMMUNITY_SETTINGS[2];
  return {
    setting: found.id,
    label: found.label,
    ringDesc: found.ringDesc,
    rings: found.rings,
    ringLabels: found.rings.map(r => `${r}m`)
  };
}

const MAJOR_METRO_CITIES = new Set([
  'new york', 'los angeles', 'chicago', 'houston', 'phoenix', 'philadelphia', 'san antonio',
  'san diego', 'dallas', 'san jose', 'austin', 'jacksonville', 'fort worth', 'columbus',
  'charlotte', 'san francisco', 'indianapolis', 'seattle', 'denver', 'washington', 'boston',
  'el paso', 'nashville', 'detroit', 'oklahoma city', 'portland', 'las vegas', 'memphis',
  'louisville', 'baltimore', 'milwaukee', 'albuquerque', 'tucson', 'fresno', 'sacramento',
  'mesa', 'kansas city', 'atlanta', 'omaha', 'colorado springs', 'raleigh', 'long beach',
  'virginia beach', 'miami', 'oakland', 'minneapolis', 'st. paul', 'saint paul', 'tulsa',
  'tampa', 'arlington', 'new orleans', 'wichita', 'cleveland', 'bakersfield', 'aurora',
  'anaheim', 'honolulu', 'santa ana', 'riverside', 'corpus christi', 'lexington', 'stockton',
  'st. louis', 'saint louis', 'pittsburgh', 'cincinnati', 'anchorage', 'henderson', 'greensboro',
  'plano', 'newark', 'lincoln', 'orlando', 'irvine', 'toledo', 'jersey city', 'chula vista',
  'durham', 'fort wayne', 'st. petersburg', 'laredo', 'buffalo', 'madison', 'lubbock',
  'chandler', 'scottsdale', 'glendale', 'reno', 'norfolk', 'irving', 'chesapeake', 'gilbert',
  'garland', 'fremont', 'baton rouge', 'richmond', 'boise', 'spokane', 'des moines',
  'birmingham', 'tacoma', 'rochester', 'salt lake city', 'knoxville', 'worcester', 'providence'
]);

export function inferSettingIdForCity(cityName = '') {
  const norm = String(cityName || '').split(',')[0].trim().toLowerCase();
  if (!norm || !MAJOR_METRO_CITIES.has(norm)) return '';
  const urban = COMMUNITY_SETTINGS.find(s => /urban|metro|city/i.test(`${s.id} ${s.label}`));
  return urban ? urban.id : '';
}

const DRIFT_KEY = 'splice_v193_drift_households';
export function getDriftHouseholds(seeds = []) {
  const saved = loadJson(DRIFT_KEY, null);
  if (Array.isArray(saved) && saved.length) return saved;
  return Array.isArray(seeds) ? seeds.map(s => ({ ...s })) : [];
}

export function logDriftOutcome(id, outcome, note = '') {
  const list = loadJson(DRIFT_KEY, []);
  const idx = list.findIndex(x => x.id === id);
  const patch = {
    id,
    lastOutcome: String(outcome || 'Reached Out'),
    note: String(note || '').trim().slice(0, 140),
    updatedAt: new Date().toISOString().slice(0, 10)
  };
  if (idx >= 0) list[idx] = { ...list[idx], ...patch };
  else list.unshift(patch);
  saveJson(DRIFT_KEY, list.slice(0, 60));
  emitBus('drift_outcome_logged', patch);
  return patch;
}

const EXIT_THEMES_KEY = 'splice_v193_exit_themes';
export function getExitThemes() {
  return loadJson(EXIT_THEMES_KEY, [
    { id: 'ex_1', theme: 'Work shift or Sunday schedule conflict', count: 3 },
    { id: 'ex_2', theme: 'Felt unseen after a family transition', count: 2 }
  ]);
}

export function addExitTheme(themeText) {
  const clean = String(themeText || '').trim().slice(0, 120);
  if (!clean) return getExitThemes();
  const list = getExitThemes();
  const hit = list.find(t => t.theme.toLowerCase() === clean.toLowerCase());
  if (hit) hit.count = (hit.count || 1) + 1;
  else list.unshift({ id: `ex_${Date.now()}`, theme: clean, count: 1 });
  saveJson(EXIT_THEMES_KEY, list.slice(0, 30));
  emitBus('exit_theme_added', { theme: clean });
  return list;
}

// ===== v19.5 PART 2: AREA SCOUTS / RECON LEADS (ZERO HOME PII) =====
const RECON_LEADS_KEY = 'splice_v195_recon_leads';
const RECON_REPORTS_KEY = 'splice_v195_recon_reports';

export function getReconLeads() {
  return loadJson(RECON_LEADS_KEY, {
    nw_albertville: { name: 'Marcus T.', role: 'Snow & Access Neighborhood Care Lead', assignedAt: '2026-12-01' },
    central_st_michael: { name: 'Hannah R.', role: 'Civic Hub Liaison', assignedAt: '2026-12-01' }
  });
}

export function assignReconLead(corridorId, name, role = 'Neighborhood Care Lead') {
  const cleanName = String(name || '').trim().slice(0, 60);
  if (!corridorId || !cleanName) return getReconLeads();
  const map = getReconLeads();
  map[corridorId] = {
    name: cleanName,
    role: String(role || 'Neighborhood Care Lead').trim().slice(0, 60),
    assignedAt: new Date().toISOString().slice(0, 10)
  };
  saveJson(RECON_LEADS_KEY, map);
  emitBus('recon_lead_assigned', { corridorId, ...map[corridorId] });
  return map;
}

export function getReconReports() {
  const saved = loadJson(RECON_REPORTS_KEY, null);
  const fallback = getBespokeDemoSeeds().reconReports;
  if (!Array.isArray(saved) || !saved.length) return fallback;
  if (saved.length === 1 && saved[0]?.id === 'rr_seed_1' && /snowblower|County Rd 19/i.test(String(saved[0].note || ''))) {
    return fallback;
  }
  return saved;
}

export function logReconReport({ corridorId, corridorName, status, condition, note, leadName }) {
  const list = getReconReports();
  const entry = {
    id: `rr_${Date.now()}`,
    corridorId: String(corridorId || 'corridor'),
    corridorName: String(corridorName || 'Corridor'),
    status: ['CLEAR', 'WATCH', 'ACTION'].includes(status) ? status : 'WATCH',
    condition: String(condition || 'General Check').trim().slice(0, 40),
    note: String(note || '').trim().slice(0, 180),
    leadName: String(leadName || 'Neighborhood Care Lead').trim().slice(0, 60),
    loggedAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };
  list.unshift(entry);
  saveJson(RECON_REPORTS_KEY, list.slice(0, 60));
  emitBus('recon_report_logged', entry);
  return entry;
}

// ===== v19.5 PART 3: 3-WAVE RELIEF SCHEDULING & RELIEF TEAM LEAD PAIRING =====
const THREE_WAVE_PLANS_KEY = 'splice_v195_three_wave_plans';
const MENTOR_PAIRINGS_KEY = 'splice_v195_mentor_pairings';

const WAVE_TEMPLATES = [
  {
    wave: 1,
    window: '0–72 Hours · Immediate Relief',
    title: 'Immediate Stabilization & Essentials',
    defaultTasks: [
      'Confirm safe access, heat/power status, and immediate essentials via area scout',
      'Assign primary meal/errand drop window without overloading a single helper'
    ]
  },
  {
    wave: 2,
    window: 'Days 4–21 · Sustainment',
    title: 'Steady Care & Neighbor Support',
    defaultTasks: [
      'Rotate spaced check-ins, grocery/pharmacy runs, and snow/yard support',
      'Pair newer/ride-along helper with seasoned lead for warm, low-friction handoffs'
    ]
  },
  {
    wave: 3,
    window: 'Days 22–90 · Long-Tail Restoration',
    title: 'Ongoing Recovery & Reconnection',
    defaultTasks: [
      'Schedule low-pressure table/check-in touchpoint as initial rush subsides',
      'Review ongoing need index and close or transition to steady community rhythm'
    ]
  }
];

export function getThreeWavePlans() {
  return loadJson(THREE_WAVE_PLANS_KEY, []);
}

export function createThreeWavePlan({ label, corridorId, corridorName, focusArea, startDate }) {
  const cleanLabel = String(label || '').trim().slice(0, 80);
  if (!cleanLabel) return null;

  const baseDate = startDate ? new Date(`${startDate}T12:00:00`) : new Date();
  const validStart = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;

  const addDays = (days) => {
    const d = new Date(validStart);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };

  const startIso = validStart.toISOString().slice(0, 10);
  const windowsByWave = {
    1: `${startIso} → ${addDays(3)}`,
    2: `${addDays(4)} → ${addDays(21)}`,
    3: `${addDays(22)} → ${addDays(90)}`
  };

  const plan = {
    id: `twp_${Date.now()}`,
    label: cleanLabel,
    corridorId: String(corridorId || 'general'),
    corridorName: String(corridorName || 'Church-Wide / Corridor'),
    focusArea: String(focusArea || 'Care & Practical Relief').slice(0, 60),
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    waves: WAVE_TEMPLATES.map(wt => ({
      wave: wt.wave,
      windowLabel: `${wt.window} (${windowsByWave[wt.wave]})`,
      title: wt.title,
      tasks: wt.defaultTasks.map((text, idx) => ({
        id: `t_${wt.wave}_${idx}_${Date.now()}`,
        text,
        assignedTo: '',
        done: false
      }))
    }))
  };

  const plans = getThreeWavePlans();
  plans.unshift(plan);
  saveJson(THREE_WAVE_PLANS_KEY, plans.slice(0, 40));
  emitBus('three_wave_plan_created', plan);
  return plan;
}

export function toggleThreeWaveTask(planId, waveNum, taskId, assigneeOverride) {
  const plans = getThreeWavePlans();
  const plan = plans.find(p => p.id === planId);
  if (!plan) return plans;

  const wave = plan.waves.find(w => w.wave === Number(waveNum));
  const task = wave?.tasks.find(t => t.id === taskId);
  if (task) {
    if (typeof assigneeOverride === 'string') {
      task.assignedTo = assigneeOverride.trim().slice(0, 50);
    } else {
      task.done = !task.done;
    }
    saveJson(THREE_WAVE_PLANS_KEY, plans);
    emitBus('three_wave_plan_updated', { planId, waveNum, taskId });
  }
  return plans;
}

export function getMentorRoster() {
  return [
    { id: 'm1', name: 'David K.', role: 'Seasoned Care & Logistics Lead', corridorId: 'nw_albertville', skills: ['Snow / Access', 'Meals & Errands', 'Senior Corridor Check'], activeLoad: 1, maxLoad: 3 },
    { id: 'm2', name: 'Rachel S.', role: 'Experienced Care Coordinator', corridorId: 'central_st_michael', skills: ['Meals & Errands', 'Care & Practical Relief', 'Table & Follow-Up'], activeLoad: 1, maxLoad: 3 },
    { id: 'm3', name: 'Thomas W.', role: 'Veteran Corridor & Hub Lead', corridorId: 'east_corridor', skills: ['Snow / Access', 'Civic Hub Bottleneck', 'Care & Practical Relief'], activeLoad: 0, maxLoad: 3 },
    { id: 'm4', name: 'Sarah L.', role: 'Care & Bereavement Lead', corridorId: 'sw_hanover', skills: ['Table & Follow-Up', 'Senior Corridor Check', 'Care & Practical Relief'], activeLoad: 1, maxLoad: 2 }
  ];
}

export function getMentorPairings() {
  return loadJson(MENTOR_PAIRINGS_KEY, []);
}

export function generateMentorMatch({ menteeName, menteeMode = '+1 Shadow', corridorId, focusArea }) {
  const cleanName = String(menteeName || '').trim().slice(0, 60);
  if (!cleanName) return null;

  const roster = getMentorRoster().filter(m => !isSafetySeparated(cleanName, m.name));
  if (!roster.length) return null;

  const scored = roster.map(mentor => {
    let score = 50;
    const reasons = [];

    if (corridorId && mentor.corridorId === corridorId) {
      score += 25;
      reasons.push('Same corridor');
    }
    if (focusArea && mentor.skills.some(s => s.toLowerCase().includes(String(focusArea).toLowerCase()) || String(focusArea).toLowerCase().includes(s.toLowerCase()))) {
      score += 20;
      reasons.push('Matching focus');
    }
    const remainingCapacity = Math.max(0, mentor.maxLoad - mentor.activeLoad);
    if (remainingCapacity > 0) {
      score += remainingCapacity * 10;
      reasons.push(`${remainingCapacity} open slot${remainingCapacity === 1 ? '' : 's'} (pace-safe)`);
    } else {
      score -= 25;
      reasons.push('Near pace cap');
    }

    return { mentor, score, reasons };
  }).sort((a, b) => b.score - a.score);

  const top = scored[0];
  const pairing = {
    id: `mp_${Date.now()}`,
    menteeName: cleanName,
    menteeMode: menteeMode === 'New Helper' ? 'New Helper' : '+1 Shadow',
    mentorName: top.mentor.name,
    mentorRole: top.mentor.role,
    corridorId: corridorId || top.mentor.corridorId,
    focusArea: focusArea || 'Care & Practical Relief',
    score: top.score,
    rationale: top.reasons.join(' · '),
    createdAt: new Date().toISOString().slice(0, 16).replace('T', ' ')
  };

  const list = getMentorPairings();
  list.unshift(pairing);
  saveJson(MENTOR_PAIRINGS_KEY, list.slice(0, 50));
  emitBus('mentor_pairing_created', pairing);
  return pairing;
}
// v23.1.0: Year-aware 1099-NEC & 1099-MISC threshold resolver (OBBBA 2026 = $2,000 incl. Box 6 Medical; Rev. Proc. 2026-35 2027 = $2,100; Box 10 Attorney = $600)
export function getIrs1099ThresholdCentsForYear(year = new Date().getFullYear(), boxCategory = "nec_or_misc") {
  const cat = String(boxCategory || "nec_or_misc").toLowerCase();
  if (cat === "attorney_box10") return 60000;
  if (cat === "royalties_box2") return 1000;
  return Number(year) >= 2027 ? 210000 : 200000;
}
