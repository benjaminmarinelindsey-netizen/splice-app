/**
 * Splice™ v25.1.0 (v25.0-A.1) — Deterministic Atomic Household Match Firewall,
 * 34-Crisis -> 3-Lane / 20-Sub-Road Router, Church Anti-Scam Authenticity Seal (#107) & Math.sumPrecise (#112).
 * Tier-2 Service Module (imports strictly from ../core/* or pure standard JS — Gate 6 DAG compliant).
 */

// Lane A (7 Crises): Acute Life/Safety — HARD LOCK to 911/988 + Ordained Pastor / On-Call Lead (NEVER lay peer-matched)
export const CRISIS_LANE_A_ACUTE_SAFETY = Object.freeze([
  'adult_mental_health',
  'youth_crisis',
  'domestic_safety',
  'fire_evacuation',
  'overdose_narcan',
  'runaway_missing',
  'violent_crime_witness'
]);

// Lane B (9 Crises): Practical, Gear, Trades & Direct-Vendor Care Fund (Matched to skills/gear/fund, NOT emotional peer roads)
export const CRISIS_LANE_B_PRACTICAL_RELIEF = Object.freeze({
  utility_shutoff: { decks: ['carefund_5x_liheap'], requiredFacets: ['vendor_verify'] },
  heat_power_outage: { decks: ['vehicles_storm_gear', 'hosting_commute_routes'], requiredFacets: ['gear_gen', 'warm_room_72h'] },
  car_breakdown_work: { decks: ['trades_pro_advice', 'vehicles_storm_gear'], requiredFacets: ['auto_diag'] },
  storm_property: { decks: ['trades_pro_advice', 'vehicles_storm_gear'], requiredFacets: ['gear_sump', 'carpentry_grab'] },
  eviction_housing: { decks: ['carefund_5x_liheap', 'languages_civic_bridges'], requiredFacets: ['obs_housing_mgr', 'legal_lease_20m'] },
  hospital_bill_shock: { decks: ['trades_pro_advice'], requiredFacets: ['rn_clinic_prep', 'budget_tax'] },
  scam_identity_theft: { decks: ['trades_pro_advice'], requiredFacets: ['senior_tech', 'legal_lease_20m'] },
  outpatient_sedation_ride: { decks: ['vehicles_storm_gear'], requiredFacets: ['veh_sedan_walker', 'veh_suv_van'] },
  snow_day_parent: { decks: ['hosting_commute_routes'], requiredFacets: ['screened_two_adult_pair'] }
});

// Lane C (18 Crises -> 20 Exact Sub-Roads): Lived-Experience Accompaniment (Requires exact subRoad + season === 'steady_ready' + pastor intro)
export const CRISIS_LANE_C_SUBROAD_MAP = Object.freeze({
  sudden_loss: ['subroad_loss_spouse', 'subroad_loss_parent_sibling', 'subroad_loss_sudden_tragic'],
  miscarriage_infant_loss: ['subroad_miscarriage_stillbirth', 'subroad_loss_child'],
  hospice_end_of_life: ['subroad_hospice_walk', 'subroad_loss_spouse'],
  hospital_icu: ['subroad_icu_stroke_trauma'],
  new_cancer_diagnosis: ['subroad_cancer_oncology'],
  senior_fall_home: ['subroad_aging_parent_mobility'],
  chronic_flare: ['subroad_chronic_autoimmune'],
  newborn_nicu: ['subroad_nicu_birth_trauma'],
  job_financial: ['subroad_sudden_layoff'],
  small_business_farm: ['subroad_farm_smallbiz_strain'],
  caregiver_burnout: ['subroad_dementia_memory_care', 'subroad_aging_parent_mobility'],
  marriage_separation: ['subroad_marriage_rebuild_divorce'],
  special_needs_crisis: ['subroad_special_needs_parent'],
  deployment_family: ['subroad_military_deployment_transition'],
  emergency_foster: ['subroad_foster_kinship_adoption'],
  estrangement_reentry: ['subroad_prodigal_estrangement', 'subroad_loved_one_addiction'],
  incarcerated_loved_one: ['subroad_incarceration_reentry_family'],
  first_responder_stress: ['subroad_first_responder_medical_trauma']
});

export const TWENTY_EXACT_SUBROADS = Object.freeze([
  { id: 'subroad_loss_spouse', group: 'grief', label: 'Loss of a Spouse or Life Partner' },
  { id: 'subroad_loss_child', group: 'grief', label: 'Loss of a Child' },
  { id: 'subroad_miscarriage_stillbirth', group: 'grief', label: 'Miscarriage, Stillbirth or Infertility' },
  { id: 'subroad_loss_parent_sibling', group: 'grief', label: 'Loss of a Parent or Sibling' },
  { id: 'subroad_loss_sudden_tragic', group: 'grief', label: 'Sudden Accident or Tragic Loss' },
  { id: 'subroad_hospice_walk', group: 'medical', label: 'Walking a Loved One Through Hospice' },
  { id: 'subroad_cancer_oncology', group: 'medical', label: 'Cancer Diagnosis & Chemo/Radiation' },
  { id: 'subroad_icu_stroke_trauma', group: 'medical', label: 'ICU Stay, Stroke or Major Surgery' },
  { id: 'subroad_chronic_autoimmune', group: 'medical', label: 'Chronic Illness, Pain or Autoimmune Season' },
  { id: 'subroad_nicu_birth_trauma', group: 'medical', label: 'NICU Stay or Difficult Postpartum Recovery' },
  { id: 'subroad_dementia_memory_care', group: 'caregiving', label: 'Alzheimer’s or Memory-Loss Caregiving' },
  { id: 'subroad_aging_parent_mobility', group: 'caregiving', label: 'Caring for an Aging or Fall-Recovery Parent' },
  { id: 'subroad_special_needs_parent', group: 'caregiving', label: 'Parenting a Child With Disability or Medical Complexity' },
  { id: 'subroad_foster_kinship_adoption', group: 'family', label: 'Foster, Kinship or Adoption Placement' },
  { id: 'subroad_marriage_rebuild_divorce', group: 'family', label: 'Marriage Strain, Separation or Solo Parenting' },
  { id: 'subroad_prodigal_estrangement', group: 'family', label: 'Family Estrangement or Adult Child Crisis' },
  { id: 'subroad_sudden_layoff', group: 'work_service', label: 'Sudden Layoff or Mid-Life Career Restart' },
  { id: 'subroad_farm_smallbiz_strain', group: 'work_service', label: 'Small-Business or Family-Farm Crisis' },
  { id: 'subroad_military_deployment_transition', group: 'work_service', label: 'Military Deployment or Transition Home' },
  { id: 'subroad_first_responder_medical_trauma', group: 'work_service', label: 'First-Responder or Clinical Frontline Stress' },
  { id: 'subroad_personal_sobriety', group: 'recovery', label: 'Personal Sobriety & Recovery Journey' },
  { id: 'subroad_loved_one_addiction', group: 'recovery', label: 'Loving a Spouse or Child Through Addiction' },
  { id: 'subroad_incarceration_reentry_family', group: 'recovery', label: 'Loved One Incarcerated or Returning Home' }
]);

export function classifyCrisisRouting(crisisId) {
  const id = String(crisisId || '').trim();
  if (CRISIS_LANE_A_ACUTE_SAFETY.includes(id)) {
    return {
      crisisId: id,
      lane: 'A_ACUTE_SAFETY_LOCK',
      allowPeerMentorMatch: false,
      routeTo: ['911_988_lifelines', 'ordained_pastor_on_call'],
      subRoads: []
    };
  }
  if (CRISIS_LANE_B_PRACTICAL_RELIEF[id]) {
    return {
      crisisId: id,
      lane: 'B_PRACTICAL_RELIEF',
      allowPeerMentorMatch: false,
      routeTo: CRISIS_LANE_B_PRACTICAL_RELIEF[id].decks,
      requiredFacets: CRISIS_LANE_B_PRACTICAL_RELIEF[id].requiredFacets,
      subRoads: []
    };
  }
  if (CRISIS_LANE_C_SUBROAD_MAP[id]) {
    return {
      crisisId: id,
      lane: 'C_LIVED_EXPERIENCE_PEER',
      allowPeerMentorMatch: true,
      requiresPastorPermissionFirst: true,
      requiredSeasonState: 'steady_ready',
      subRoads: CRISIS_LANE_C_SUBROAD_MAP[id]
    };
  }
  return { crisisId: id, lane: 'UNMAPPED', allowPeerMentorMatch: false, subRoads: [] };
}

/**
 * Hard Atomic Compatibility Validator: blocks language collisions, allergy mismatches,
 * wheelchair-vs-sedan mismatches, lifting-limit mismatches, DIY-on-permitted-hazard dispatches,
 * and raw-grief mentors currently walking through active crisis.
 */
export function validateAtomicHouseholdCompatibility(request = {}, candidate = {}) {
  if (request.crisisId) {
    const route = classifyCrisisRouting(request.crisisId);
    if (!route.allowPeerMentorMatch && request.matchType === 'peer_road') {
      return { compatible: false, reason: 'acute_or_practical_crisis_blocks_peer_road' };
    }
    if (request.matchType === 'peer_road') {
      const candRoads = candidate.subRoads || {};
      const matchedRoad = route.subRoads.find(sr => candRoads[sr] === 'steady_ready');
      if (!matchedRoad) {
        const hasRaw = route.subRoads.some(sr => candRoads[sr] === 'walking_now');
        return { compatible: false, reason: hasRaw ? 'candidate_currently_in_raw_season' : 'no_exact_subroad_match' };
      }
    }
  }

  if (request.requiredLanguage) {
    const langEntry = candidate.languages?.[request.requiredLanguage];
    if (!langEntry) return { compatible: false, reason: 'exact_language_mismatch' };
    if (request.requiresCertifiedMedical && langEntry !== 'cert_medical') {
      return { compatible: false, reason: 'medical_interpreter_certification_required' };
    }
    if (request.requiresCertifiedLegalOrAsl && langEntry !== 'cert_legal_asl') {
      return { compatible: false, reason: 'legal_or_rid_asl_certification_required' };
    }
  }

  if (Array.isArray(request.anaphylaxisAllergens) && request.anaphylaxisAllergens.length) {
    const safeFor = new Set(candidate.anaphylaxisSafeFor || []);
    for (const alg of request.anaphylaxisAllergens) {
      if (!safeFor.has(alg)) return { compatible: false, reason: `missing_anaphylaxis_lock_${alg}` };
    }
  }

  if (request.mobilityNeed === 'rigid_or_power_wheelchair' && candidate.vehicleFit !== 'ramp_lift_van') {
    return { compatible: false, reason: 'rigid_wheelchair_requires_ramp_or_lift_van' };
  }
  if (request.mobilityNeed === 'folding_walker' && !['sedan_walker', 'suv_minivan', 'ramp_lift_van'].includes(candidate.vehicleFit)) {
    return { compatible: false, reason: 'vehicle_trunk_walker_fit_required' };
  }

  if (request.requiresHeavyLifting40Lb && candidate.canLift40Lb !== true) {
    return { compatible: false, reason: 'candidate_marked_no_heavy_lifting' };
  }

  if (request.requiresLicensedTrade && candidate.tradeCredential !== 'licensed_pro') {
    return { compatible: false, reason: 'permitted_hazard_requires_licensed_pro' };
  }

  return { compatible: true, reason: 'exact_atomic_match' };
}

/**
 * Idea #112 — Zero-Drift Fiduciary Integer-Cent Summation via Baseline 2026 Math.sumPrecise()
 */
export function sumCentsPrecise(centValues = []) {
  const ints = Array.from(centValues || [], v => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : 0;
  });
  if (typeof Math.sumPrecise === 'function') {
    return Math.round(Math.sumPrecise(ints));
  }
  return ints.reduce((acc, c) => acc + c, 0);
}

/**
 * Idea #107 — Deterministic Daily 2-Word Church Authenticity Seal (Anti-Pastor-Spoofing Scam Shield)
 */
const SEAL_FIRST_WORDS = Object.freeze([
  'Cedar', 'Harbor', 'Maple', 'Pine', 'Meadow', 'Willow', 'Birch', 'Oak',
  'River', 'Summit', 'Prairie', 'Timber', 'Granite', 'Orchard', 'Canyon', 'Clover'
]);
const SEAL_SECOND_WORDS = Object.freeze([
  'Finch', 'Lantern', 'Anchor', 'Sparrow', 'Brook', 'Hearth', 'Stone', 'Compass',
  'Bridge', 'Kettle', 'Beacon', 'Ridge', 'Grove', 'Cabin', 'Trail', 'Porch'
]);

function hashUtf8Avalanche32(inputStr) {
  const bytes = typeof TextEncoder !== "undefined"
    ? new TextEncoder().encode(String(inputStr || ""))
    : Uint8Array.from(String(inputStr || ""), c => c.charCodeAt(0) & 0xff);
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193);
  }
  // MurmurHash3 / SplitMix32 avalanche finalizer — strictly unsigned >>> zero-fill shifts
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

export function computeChurchAuthenticitySeal(tenantId = 'demo', dayIndex = Math.floor(Date.now() / 86400000), churchKeySalt = '') {
  const cleanTenant = String(tenantId || "demo").trim().toLowerCase();
  const cleanDay = Number.isFinite(Number(dayIndex)) ? Math.trunc(Number(dayIndex)) : 0;
  const u = hashUtf8Avalanche32(`splice_seal_v251:${cleanTenant}:${cleanDay}:${String(churchKeySalt || "")}`);
  const idx1 = (u >>> 0) % SEAL_FIRST_WORDS.length;
  const idx2 = (u >>> 8) % SEAL_SECOND_WORDS.length;
  return `${SEAL_FIRST_WORDS[idx1]} ${SEAL_SECOND_WORDS[idx2]}`;
}

const PASTOR_SCAM_PATTERNS = Object.freeze([
  {
    id: "gift_card_or_pin",
    critical: true,
    label: "Gift card purchase or PIN/back-code photo request",
    re: /gift\s*card|apple\s*card|target\s*card|google\s*play|amazon\s*card|steam\s*card|visa\s*card|scratch\s*(?:off|the\s*back)|photo\s*of\s*(?:the\s*)?(?:back|code|pin)|numbers?\s*off\s*the\s*back/i
  },
  {
    id: "wire_p2p_or_secret_code",
    critical: true,
    label: "Wire transfer, payment-app money request, or password/code ask",
    re: /wire\s*transfer|zelle|venmo|cash\s*app|bitcoin|crypto|send\s*money|transfer\s*money|your\s*password|verification\s*code|bank\s*details/i
  },
  {
    id: "call_avoidance_pretext",
    critical: false,
    label: "Claims to be in a meeting, prayer session, or unable to take a phone call",
    re: /(?:in|stuck\s*in)\s*a\s*(?:meeting|prayer\s*session|conference|hospital\s*visit)|can'?t\s*(?:talk|take\s*calls|answer)|text\s*(?:me\s*)?only|do\s*not\s*call/i
  },
  {
    id: "secrecy_or_urgent_favor",
    critical: false,
    label: "Urgent personal favor, secrecy request, or promise to reimburse later",
    re: /quiet\s*favor|keep\s*this\s*(?:between\s*us|quiet|confidential|discreet|private)|urgent\s*favor|need\s*your\s*help\s*right\s*(?:away|now)|staff\s*surprise|reimburse\s*you/i
  },
  {
    id: "unverified_sender_pretext",
    critical: false,
    label: "New cell number claim or personal consumer email address",
    re: /new\s*(?:cell|phone|mobile)?\s*number|changed\s*my\s*number|@(?:gmail|yahoo|hotmail|outlook|aol)\.com/i
  }
]);

export function analyzeSuspiciousChurchMessage(rawMessage = '') {
  const text = String(rawMessage || "").trim();
  if (!text) {
    return {
      riskLevel: "empty",
      matchedIds: [],
      matchedLabels: [],
      headline: "Paste a text or email above to check for impersonation red flags.",
      nextStep: "When unsure, call your church office using a phone number from your bulletin or church website."
    };
  }
  const hits = PASTOR_SCAM_PATTERNS.filter(p => p.re.test(text));
  const hasCritical = hits.some(h => h.critical);
  if (hasCritical || hits.length >= 2) {
    return {
      riskLevel: "high_scam",
      matchedIds: hits.map(h => h.id),
      matchedLabels: hits.map(h => h.label),
      headline: "High Impersonation Warning — Stop Replying Immediately",
      nextStep: "Do not buy gift cards, scratch PINs, or send money. Call your church office directly using a phone number you already had saved."
    };
  }
  if (hits.length === 1) {
    return {
      riskLevel: "caution_verify",
      matchedIds: hits.map(h => h.id),
      matchedLabels: hits.map(h => h.label),
      headline: "Pause & Verify by Phone Before Replying",
      nextStep: "Call your church office using a trusted directory number to confirm whether a leader actually sent this note."
    };
  }
  return {
    riskLevel: "no_known_scam_script",
    matchedIds: [],
    matchedLabels: [],
    headline: "No Gift-Card or Secrecy Script Detected — Still Verify Unexpected Requests",
    nextStep: "Display names and voices can be spoofed. If any message feels unusual, call your church office on a number you already know."
  };
}
