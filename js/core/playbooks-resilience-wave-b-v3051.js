/**
 * Splice™ v30.5.1 (Wave B) — 40 Bespoke Global Playbooks (4-Lens x 6-Phase Operational Matrix),
 * 90-Day Admin Fog Choreography, Global Helplines & Local Aid Resolver, Cultural/Urban Care Topologies,
 * 5 Polity Presets & Forkable Playbook Studio, Closed-Loop 6-Char Warm-Welcome Slips,
 * Meal-Train Failure Guardrails, ICU Visitor Traffic Light & Offline Bedside Tap-Board,
 * and 6-Mode Macro Resilience Hub.
 * Strict CSP (no inline styles, no innerHTML), Scripture references only, plain-English copy.
 */
import { el, clear, showToast } from './dom.js';
import { getSavedMyHousePorchProfile } from './clean-fit-wave-a-v305.js';
import { readScopedJson, writeScopedJson, submitGuestRecordToEdge } from './audit-hardening-v3061.js';
import { GRANDFAMILIES_PLAYBOOK, renderPlaybookFrontierKits, renderFemaSneakernetAndInsuranceCard } from './frontier-care-kits-v3062.js';

const STUDIO_KEY = 'splice_v3051_waveb_studio_v1';
const MEAL_GUARD_KEY = 'splice_v3051_meal_guardrails_v1';
const ICU_BOARD_KEY = 'splice_v3051_icu_bedside_v1';
const WARM_SLIPS_KEY = 'splice_v3051_warm_slips_v1';
const RESILIENCE_KEY = 'splice_v3051_macro_resilience_v1';
const STAGED_PACKAGES_KEY = 'splice_v3051_staged_packages_v1';

function readJson(key, fallback) {
  return readScopedJson(key, fallback);
}

function writeJson(key, val) {
  writeScopedJson(key, val);
}

// === 1. EIGHT NEW REAL-WORLD CRISIS ROADS (EXPANDING 32 -> 40) ===
export const EXTRA_CRISIS_PLAYBOOKS_8 = [
  {
    id: 'hospice_funeral_watch',
    cluster: 'loss',
    label: 'Final-72-Hours Hospice Vigil & Funeral Home Watch',
    ref: 'Psalm 116:15',
    resources: [
      { title: 'Hospice Foundation Family Caregiving Guide', url: 'https://hospicefoundation.org', kind: 'Guide' },
      { title: 'Funeral Consumers Alliance Itemized Price Checklist', url: 'https://funerals.org', kind: 'Checklist' },
      { title: 'GriefShare Surviving the First Week', url: 'https://www.griefshare.org', kind: 'Support' }
    ]
  },
  {
    id: 'suicide_postvention',
    cluster: 'loss',
    label: 'Suicide Aftermath & Safe Community Care Guide',
    ref: 'Psalm 34:18',
    resources: [
      { title: '988 Suicide & Crisis Lifeline After-Loss Resources', url: 'https://988lifeline.org', kind: '24/7 Support' },
      { title: 'Alliance of Hope for Suicide Loss Survivors', url: 'https://allianceofhope.org', kind: 'Peer Care' },
      { title: 'TAPS Suicide Postvention Model', url: 'https://www.taps.org', kind: 'Guide' }
    ]
  },
  {
    id: 'nicu_living_loss',
    cluster: 'health',
    label: 'NICU Stay, Traumatic Birth or Long-Term Brain Injury',
    ref: 'Isaiah 40:11',
    resources: [
      { title: 'Hand to Hold NICU Family Support', url: 'https://handtohold.org', kind: 'Peer Care' },
      { title: 'Brain Injury Association Family Helpline', url: 'https://www.biausa.org', kind: 'Helpline' },
      { title: 'Postpartum Support International NICU Directory', url: 'https://www.postpartum.net', kind: 'Support' }
    ]
  },
  {
    id: 'disability_aging_out',
    cluster: 'health',
    label: 'Special-Needs Aging-Out (18–21) & Future Care Planning',
    ref: 'Psalm 138:8',
    resources: [
      { title: 'Joni and Friends Disability Ministry & Family Planning', url: 'https://www.joniandfriends.org', kind: 'Ministry' },
      { title: 'The Arc Center for Future Planning', url: 'https://futureplanning.thearc.org', kind: 'Planner' },
      { title: 'Key Ministry Respite & Adult Transition Guides', url: 'https://www.keyministry.org', kind: 'Guide' }
    ]
  },
  {
    id: 'leader_moral_failure',
    cluster: 'family',
    label: 'Church Leader Betrayal or Moral Failure Recovery',
    ref: 'Psalm 145:14',
    resources: [
      { title: 'GRACE (Godly Response to Abuse in the Christian Environment)', url: 'https://www.netgrace.org', kind: 'Independent Care' },
      { title: 'RAINN 24/7 Confidential Support Hotline', url: 'https://www.rainn.org', kind: '24/7 Line' },
      { title: 'ECFA Governance & Leader Accountability Standards', url: 'https://www.ecfa.org', kind: 'Governance' }
    ]
  },
  {
    id: 'breadwinner_detention',
    cluster: 'family',
    label: 'Sudden Family Separation or Breadwinner Detention',
    ref: 'Psalm 146:7-9',
    resources: [
      { title: 'World Relief Local Church Family Support', url: 'https://worldrelief.org', kind: 'Ministry' },
      { title: 'LawHelp Accredited Non-Profit Legal Aid Finder', url: 'https://www.lawhelp.org', kind: 'Legal Aid' },
      { title: '211 Emergency Rent & Pantry Stabilization', url: 'https://www.211.org', kind: 'Local Aid' }
    ]
  },
  {
    id: 'sports_betting_ruin',
    cluster: 'work',
    label: 'Online Betting, Gambling or Day-Trading Financial Crisis',
    ref: '1 John 1:7',
    resources: [
      { title: 'National Problem Gambling Helpline (1-800-522-4700)', url: 'https://www.ncpgambling.org/help-treatment', kind: '24/7 Line' },
      { title: 'Gam-Anon Spouse & Family Financial Protection', url: 'https://www.gam-anon.org', kind: 'Family' },
      { title: 'NFCC Nonprofit Debt & Credit Restructuring', url: 'https://www.nfcc.org', kind: 'Counseling' }
    ]
  },
  {
    id: 'housing_cliff_72h',
    cluster: 'work',
    label: '72-Hour Eviction, Foreclosure or House Fire Displacement',
    ref: 'Psalm 46:1',
    resources: [
      { title: 'American Red Cross 24/7 Home Fire & Disaster Aid', url: 'https://www.redcross.org', kind: 'Emergency' },
      { title: '211 Emergency Shelter & Utility Hardship Directory', url: 'https://www.211.org', kind: 'Local Aid' },
      { title: 'HUD Approved Housing & Foreclosure Counselors', url: 'https://www.hud.gov/counseling', kind: 'Housing' }
    ]
  },
  ...([GRANDFAMILIES_PLAYBOOK])
];

export const SIX_RECOVERY_PHASES = [
  { k: 'just_hit', l: '0–72 Hrs (Just Hit)' },
  { k: 'valley', l: 'Wks 2–3 (After the Dust Settles)' },
  { k: 'week6_crash', l: 'Wks 6–8 (Second Wave)' },
  { k: 'footing', l: 'Mos 3–6 (Rebuilding)' },
  { k: 'anniversary_wall', l: 'Mos 11–12 (First Year)' },
  { k: 'year2_endurance', l: 'Year 2+ (Long Walk)' }
];

export const FOUR_PLAYBOOK_LENSES = [
  { k: 'walking', l: '1. Walking This Road' },
  { k: 'helper', l: '2. Neighbor / Helper' },
  { k: 'care_lead', l: '3. Care Lead Package' },
  { k: 'pastor', l: '4. Pastor & Elder' }
];

// === 2. GLOBAL HELPLINES, SAFEGUARDING & POLITY PRESETS ===
export const REGIONAL_HELPLINE_PROFILES = {
  US: { label: 'United States', emergency: '911', crisis: 'Call or Text 988', dv: '1-800-799-7233', localAid: 'Call 211 (Verified Community Aid)', safeguarding: 'State Mandatory Reporting & Background Check' },
  CA: { label: 'Canada', emergency: '911', crisis: 'Call or Text 988', dv: 'ShelterSafe.ca / 1-855-242-3310', localAid: 'Call 211 Canada (211.ca)', safeguarding: 'Provincial Child Protection & Vulnerable Sector Check' },
  GB: { label: 'United Kingdom', emergency: '999 / 112', crisis: '111 NHS / Samaritans 116 123', dv: '0808 2000 247 (National DA Helpline)', localAid: 'Citizens Advice & Local Council Welfare', safeguarding: 'UK DBS Check & Thirtyone:eight Safeguarding' },
  AU: { label: 'Australia', emergency: '000', crisis: 'Lifeline 13 11 14', dv: '1800RESPECT (1800 737 732)', localAid: 'Ask Izzy (askizzy.org.au)', safeguarding: 'Working With Children Check (WWCC) & Safe Ministry' },
  NZ: { label: 'New Zealand', emergency: '111', crisis: 'Need to Talk 1737', dv: '0800 456 450', localAid: 'Citizens Advice Bureau (0800 367 222)', safeguarding: 'NZ Police Vetting & Vulnerable Persons Policy' },
  PH: { label: 'Philippines', emergency: '911', crisis: 'NCMH Crisis 1553 / 0917-899-8727', dv: 'PNP Women & Children Desk 911', localAid: 'DSWD / Barangay Assistance Desk', safeguarding: 'Child Protection Policy & Two-Leader Pairing' },
  KE: { label: 'Kenya', emergency: '999 / 112', crisis: 'Befrienders Kenya +254 722 178 177', dv: '1195 National GBV Helpline', localAid: 'Red Cross Kenya (1199) & Parish Relief', safeguarding: 'Children Act Duty of Care & Elder Accountability' },
  NG: { label: 'Nigeria', emergency: '112', crisis: 'SURPIN 0908 021 7555', dv: '0800 033 3333 (DSVRT)', localAid: 'NEMA & Local Parish Diaconate', safeguarding: 'Child Rights Safeguarding & Two-Adult Rule' },
  ZA: { label: 'South Africa', emergency: '10111 / 112', crisis: 'SADAG 0800 567 567', dv: '0800 428 428 (GBV Command)', localAid: 'SASSA & Faith Welfare Networks', safeguarding: 'Children’s Act Form 30 Clearance' },
  IN: { label: 'India', emergency: '112', crisis: 'Tele-MANAS 14416 / 1800-891-4416', dv: '181 Women Helpline / 1098 Childline', localAid: 'District Relief & Church Diaconate', safeguarding: 'POCSO Mandatory Child Reporting Compliance' },
  MX: { label: 'Mexico', emergency: '911', crisis: 'Línea de la Vida 800 911 2000', dv: '911 / Red Nacional de Refugios', localAid: 'DIF Municipal & Cáritas / Local Aid', safeguarding: 'Protección de Menores & Two-Adult Rule' },
  BR: { label: 'Brazil', emergency: '190 / 192', crisis: 'CVV 188 (24h)', dv: 'Ligue 180', localAid: 'CRAS Municipal Assistance', safeguarding: 'ECA Child & Adolescent Protection Duty' }
};

export const POLITY_PRESETS = {
  elder_led: { label: 'Elder-Led Congregation', visitRule: 'Two screened adults or married couple on home/hospital visits', fundRule: 'Dual elder/deacon sign-off above $250', responseWindow: 'Within 4 hours', ordinances: 'Elder prayer & anointing visit available' },
  deacon_care: { label: 'Deacon-Care Model', visitRule: 'Assigned Neighborhood Deacon pair leads practical & hospital check-ins', fundRule: 'Deacon Benevolence Team dual review', responseWindow: 'Within 4 hours', ordinances: 'Deacon care visit + Pastor prayer handoff' },
  bivocational: { label: 'Bi-Vocational / Solo Pastor', visitRule: 'Lay Care Lead covers weekday daytime triage; Pastor covers acute evening/weekend calls', fundRule: 'Treasurer + Lay Care Lead co-approval', responseWindow: 'Same-day evening callback on weekdays', ordinances: 'Scheduled pastoral home visit' },
  liturgical: { label: 'Liturgical / Parish Model', visitRule: 'Trained Lay Eucharistic / Parish Visitor pair', fundRule: 'Rector/Pastor Discretionary Fund + Vestry audit', responseWindow: 'Within 4 hours', ordinances: 'Homebound Communion & Anointing of the Sick' },
  house_network: { label: 'House-Church / Micro-Network', visitRule: 'House-shepherd co-leaders respond as a pair', fundRule: 'Shared network mercy pool with 2-shepherd witness', responseWindow: 'Within 2 hours via local circle', ordinances: 'Shared table prayer & elder blessing' }
};

export function getWaveBStudioConfig() {
  const defaults = {
    regionCode: 'US',
    polityKey: 'elder_led',
    careTopology: 'quiet_cooler', // 'quiet_cooler' | 'kinship_vigil' | 'spokesperson_gate'
    housingMode: 'porch_driveway', // 'porch_driveway' | 'apartment_buzzer' | 'gated_transit'
    dietaryPreset: 'Standard Household',
    corridors: ['North Corridor', 'Central / Near Church', 'South Corridor', 'East / Rural'],
    forkedPlaybooks: {} // { [crisisId]: { localNote, pinnedResourceTitle, pinnedResourceUrl } }
  };
  return { ...defaults, ...(readJson(STUDIO_KEY, {}) || {}) };
}

export function saveWaveBStudioConfig(patch) {
  const next = { ...getWaveBStudioConfig(), ...patch };
  writeJson(STUDIO_KEY, next);
  return next;
}

export function resolveRegionalHelplines(regionCode) {
  const code = regionCode || getWaveBStudioConfig().regionCode || 'US';
  return REGIONAL_HELPLINE_PROFILES[code] || REGIONAL_HELPLINE_PROFILES.US;
}

// === 3. 90-DAY ADMIN FOG CHOREOGRAPHY & 4-LENS X 6-PHASE ENGINE ===
const ADMIN_FOG_CRISIS_IDS = new Set([
  'grief', 'widowhood', 'gold_star', 'hospice_funeral_watch', 'suicide_postvention',
  'disability_aging_out', 'career_ending_injury', 'housing_cliff_72h', 'sports_betting_ruin', 'breadwinner_detention'
]);

const NO_PAPERWORK_CRISIS_IDS = new Set([
  'churchhurt', 'leo_stress', 'fire_ems_dispatch', 'line_of_duty',
  'er_icu_burnout', 'medical_outcome_grief', 'estranged_family', 'leader_moral_failure'
]);

export function getAdminFogChecklist(crisisId) {
  if (NO_PAPERWORK_CRISIS_IDS.has(crisisId)) return null;
  if (['sports_betting_ruin', 'housing_cliff_72h', 'financial', 'business_bankruptcy', 'farm_ag_crisis'].includes(crisisId)) {
    return {
      signatureTasks: [
        'Ringfence household checking/payroll into a single-signer account for rent, utilities, and groceries.',
        'Contact utility hardship desks, landlords, or lenders in writing before shutoff or court dates.',
        'Place credit freezes or state self-exclusion locks if fraud or gambling is involved.'
      ],
      delegableTasks: [
        'Gather a clean 1-page list of monthly fixed bills and due dates with a trusted budget neighbor.',
        'Coordinate temporary storage, moving truck help, or short-term pet care if relocating.',
        'Pick up pantry staples or kids school items quietly without posting family details publicly.'
      ]
    };
  }
  if (['icu', 'cancer_chronic', 'caregiver', 'dementia_caregiving', 'special_needs_parent', 'nicu_living_loss', 'disability_aging_out', 'career_ending_injury'].includes(crisisId)) {
    return {
      signatureTasks: [
        'Request itemized bills and ask hospital billing to pause collections while checking IRS 501(r) charity care.',
        'Confirm FMLA, short-term disability, or caregiver leave deadlines with HR.',
        'Designate a healthcare proxy / HIPAA release for one trusted family spokesperson.'
      ],
      delegableTasks: [
        'Borrow a walker, ramp, or shower bench from The Shed before hospital discharge.',
        'Coordinate sibling rides, pet walks, lawn/snow care, and pharmacy pickups.',
        'Run a single Family Update Bridge so the household does not answer 40 texts a day.'
      ]
    };
  }
  if (['dv', 'marriage', 'divorce_single_parent', 'legal_wrongful_storm', 'incarcerated_family', 'breadwinner_detention'].includes(crisisId)) {
    return {
      signatureTasks: [
        'Secure copies of vital IDs, birth certificates, lease/title papers, and bank logins in a safe place.',
        'Connect directly with vetted legal aid (LawHelp.org) or a licensed attorney before signing agreements.',
        'Set up a separate safe communication channel and banking account if safety or separation is involved.'
      ],
      delegableTasks: [
        'Arrange quiet childcare during legal, counseling, or court appointments.',
        'Coordinate safe rides, moving boxes, or short-term pet watch.',
        'Protect kids school routines and keep all household details strictly confidential.'
      ]
    };
  }
  return {
    signatureTasks: [
      'Request 10–15 certified copies of official certificates needed for banks, pensions, and title transfers.',
      'Keep joint checking and homeowner/auto insurance active while freezing individual-only credit cards.',
      'Check survivor, burial, Social Security, VA, or 60-day dependent health-coverage continuation windows.'
    ],
    delegableTasks: [
      'Ask a trusted helper to collect itemized funeral/vendor price lists before signing under grief pressure.',
      'Delegate mail holds, returning cable/medical equipment boxes, and checking winter thermostats or lawn care.',
      'Assign one calm family spokesperson to post updates and guard occupied house-sitting during services.'
    ]
  };
}

function getWhatToSkipSaying(crisis) {
  const id = crisis.id;
  if (id === 'dv' || id === 'leader_moral_failure') {
    return 'Skip suggesting joint couples counseling, asking why they did not speak up sooner, or confronting an abuser directly (which spikes retaliation danger). Prioritize immediate physical safety and independent advocacy.';
  }
  if (id === 'child_miscarriage_loss' || id === 'nicu_living_loss') {
    return 'Skip phrases like "Everything happens for a reason," "At least you can try again," or unsolicited medical advice. Use the baby’s name if shared, drop sealed meals quietly, and remember siblings.';
  }
  if (id === 'sports_betting_ruin' || id === 'addiction_family') {
    return 'Skip lecturing, shaming, or handing uncontrolled cash directly into active compulsion. Offer calm honesty, ringfence household rent/groceries first, and connect peer recovery.';
  }
  if (crisis.cluster === 'loss') {
    return 'Skip saying "Call me if you need anything" (grieving people rarely have energy to assign chores). Offer one specific, zero-pressure favor like "I am leaving soup and paper plates in your cooler at 5 PM—no need to answer the door."';
  }
  if (crisis.cluster === 'health') {
    return 'Skip unannounced hospital pop-ins, strong perfumes/lilies, or dishes that require washing and returning. For chemo or NICU families, bring sealed groceries or e-gift cards only.';
  }
  if (crisis.cluster === 'service') {
    return 'Skip asking "What is the worst thing you saw?" or offering armchair fixes—reliving details can re-traumatize. Offer quiet normal camaraderie, guard their sleep/off-shift hours, and keep strict confidence.';
  }
  if (crisis.cluster === 'work') {
    return 'Skip lecturing about budgets, asking intrusive money questions, or offering clichés. Protect their dignity, help with concrete leads or basic bills, and walk alongside them without gossip.';
  }
  return 'Skip probing for private backstory details or offering quick fixes. Show up reliably, keep strict neighbor confidence, and let them set the pace.';
}

function getTailoredCarePackage(crisis, studio) {
  const sealed = crisis.id === 'cancer_chronic' || crisis.id === 'nicu_living_loss';
  const vigil = studio.careTopology === 'kinship_vigil';
  const apt = studio.housingMode === 'apartment_buzzer' ? ' (Lobby/Buzzer drop note enabled)' : '';
  if (crisis.id === 'icu' || crisis.id === 'nicu_living_loss') {
    return {
      title: 'Hospital & Waiting-Room Relief Package' + apt,
      items: ['Dog walking / pet feeding & yard check while family is at hospital', 'Sibling school carpool + hospital parking/cafeteria relief', sealed ? 'Sealed grocery/restaurant drop only (infection-safe)' : ' Disposable-pan cooler meal when family returns home']
    };
  }
  if (crisis.id === 'hospice_funeral_watch' || crisis.cluster === 'loss') {
    return {
      title: (vigil ? 'Multi-Night Vigil Hospitality & ' : 'Quiet Bereavement & ') + 'Funeral-Week Package' + apt,
      items: [vigil ? 'Evening coffee/tea/food hosting shift for visiting extended family' : '14-Day disposable-pan cooler train + paper goods (plates, cups, paper towels)', 'Occupied house-sitting watch during public visitation & funeral service hours', 'Day-16 & Week-6 quiet check-in + 90-Day Paperwork Navigator offer']
    };
  }
  if (crisis.id === 'housing_cliff_72h') {
    return {
      title: '72-Hour Housing Stabilization Crew',
      items: ['Team Build Crew: 1 Pickup/Trailer + 2 Lifters + dry garage/pod storage', 'Temporary 14-day pet foster home if emergency lodging restricts animals', 'Care Fund direct landlord/utility verification (2-channel callback checked)']
    };
  }
  return {
    title: crisis.label + ' Practical Relief Package' + apt,
    items: ['3 disposable-pan dinners or grocery drop matched to household allergies', '1 practical chore stop (lawn, snow, pharmacy pickup, or clinic ride)', 'Day-16 follow-up note so support does not vanish after Week 2']
  };
}

export function getPlaybookLensAndPhaseContent(crisis, phaseKey = 'valley', lensKey = 'walking') {
  const studio = getWaveBStudioConfig();
  const reg = resolveRegionalHelplines(studio.regionCode);
  const polity = POLITY_PRESETS[studio.polityKey] || POLITY_PRESETS.elder_led;
  const fork = studio.forkedPlaybooks?.[crisis.id] || null;
  const pkg = getTailoredCarePackage(crisis, studio);

  const phaseTitles = {
    just_hit: 'Hours 0–72 — Shock, Safety & Immediate Triage',
    valley: 'Weeks 2–3 — After Initial Helpers Quiet Down',
    week6_crash: 'Weeks 6–8 — Secondary Exhaustion Wave',
    footing: 'Months 3–6 — Paperwork & Routine Rebuild',
    anniversary_wall: 'Months 11–12 — First Anniversary & Holiday Wall',
    year2_endurance: 'Year 2+ — Steady Long-Haul Endurance'
  };

  const isDv = crisis.id === 'dv';
  const isServiceTrauma = crisis.cluster === 'service' && crisis.id !== 'storm' && crisis.id !== 'addiction_family';
  const isWorkFin = crisis.cluster === 'work' || crisis.id === 'sports_betting_ruin';
  const isHealth = crisis.cluster === 'health';

  let steps = [];
  if (lensKey === 'walking') {
    if (isDv) {
      const dvByPhase = {
        just_hit: [
          'Physical safety comes first: if in immediate danger, leave to a safe place and call ' + reg.emergency + ' or ' + reg.dv + '.',
          'Keep your device private (tap Quick Exit anytime) and never agree to joint couples counseling when safety is at risk.',
          'Reach an Ordained Pastor or DV advocate for a confidential safety plan and commercial motel/shelter bridge.'
        ],
        valley: [
          'Safety planning takes steady, quiet steps—gather vital IDs, keys, and a safe backup channel one piece at a time.',
          'Connect with a trained domestic-violence advocate (' + reg.dv + ') and vetted legal aid before making big moves.',
          'Anchor in ' + crisis.ref + '—God sees what happens behind closed doors and defends the vulnerable.'
        ],
        week6_crash: [
          'Doubt, exhaustion, and pressure to return are common around Weeks 6–8—stay close to your advocate and safe support circle.',
          'Keep strict boundaries on location sharing, shared logins, and safe-contact rules.',
          'Let trusted helpers carry childcare, rides, or groceries so you can protect your energy.'
        ],
        footing: [
          'Work one practical step per day—housing stability, legal aid, and steady school/work routines.',
          'Consider trauma-informed individual counseling (never joint counseling with an unsafe partner).',
          'Keep Quiet Week active whenever you need breathing room.'
        ],
        anniversary_wall: [
          'Court dates, holidays, and custody transitions can spike nervous-system stress—plan safe backup company ahead of time.',
          'Keep a calm Option B exit plan for every family or holiday gathering.',
          'Remember how far you have walked in safety (' + crisis.ref + ').'
        ],
        year2_endurance: [
          'Long-term healing unfolds in layers—steady peace and safe community rebuild trust over time.',
          'Keep healthy boundaries intact without guilt.',
          'Share your story only when, where, and with whom you feel 100% safe.'
        ]
      };
      steps = dvByPhase[phaseKey] || dvByPhase.valley;
    } else if (isServiceTrauma) {
      const svcByPhase = {
        just_hit: [
          'Decompress before deciding anything big: hydrate, eat something simple, and protect sleep after a heavy shift or call.',
          'If thoughts feel overwhelming or unsafe, reach confidential peer support right away (' + reg.crisis + ' or Press 1 for Veterans).',
          'You do not have to carry the whole watch alone—bring blunt honesty to God (' + crisis.ref + ').'
        ],
        valley: [
          'Delayed adrenaline crashes, irritability, and poor sleep often hit 2–3 weeks after a critical incident.',
          'Talk with someone who gets the job—a peer team, confidential responder helpline, or an Ordained Pastor.',
          'Let a trusted neighbor take lawn, snow, or errands off your spouse’s plate this week.'
        ],
        week6_crash: [
          'If hypervigilance, nightmares, or numbness linger past 6 weeks, connect with a trauma-informed clinician who knows responder/military culture.',
          'Tap "Heavy Wave Today" anytime you need zero volunteer pings while you reset.',
          'Keep one normal, non-work routine (a workout, coffee with a friend, or time outdoors).'
        ],
        footing: [
          'Rebuild off-duty rhythms deliberately—protect days off, sleep hygiene, and unhurried family time.',
          'Consider a peer-led faith recovery course like REBOOT First Responders or Combat Recovery.',
          'Keep a short list of 2 trusted people who can check in without asking for graphic details.'
        ],
        anniversary_wall: [
          'Incident anniversaries, smells, weather, or seasons often trigger body-level stress before your mind connects the date.',
          'Note upcoming Tender Dates on this device and keep your schedule lighter that week.',
          'Let your spouse or one close friend know ahead of time so you are not white-knuckling it solo.'
        ],
        year2_endurance: [
          'Long-haul resilience comes from steady peer brotherhood, honest faith, and knowing when to step off the line to recharge.',
          'Keep checking in with mentors or peers even when shifts feel quiet.',
          'When ready, being a calm, zero-judgment ear for a younger responder or veteran brings quiet purpose.'
        ]
      };
      steps = svcByPhase[phaseKey] || svcByPhase.valley;
    } else if (isWorkFin) {
      const workByPhase = {
        just_hit: [
          'Protect basic household essentials first: food, utilities, housing, and essential transportation.',
          'Pause non-essential bills and call utility/lender hardship desks early before shutoff or late notices.',
          'Bring the fear honestly to God (' + crisis.ref + ') and let one trusted leader walk with you—zero shame.'
        ],
        valley: [
          'Once initial shock settles, map a simple 1-page list of due dates and check local 211 / county relief (' + reg.localAid + ').',
          'Use private Care Fund review or Neighbor Pro resume/budget check-ins before draining retirement or using high-interest cards.',
          'Keep a steady daily structure—short job/paperwork blocks paired with rest.'
        ],
        week6_crash: [
          'Job-search fatigue and rejection hit hard around Weeks 6–8—stay connected to real people rather than isolating.',
          'Ask your pastor privately for introductions to local hiring business owners or trade mentors.',
          'Accept quiet grocery or utility relief so your family stays steady while doors open.'
        ],
        footing: [
          'Focus on sustainable footing—one application, one networking coffee, or one paperwork call per day.',
          'Review basic household bills monthly with a trusted neighbor pro until margin returns.',
          'Protect Sunday rest and family normalcy so money stress does not steal every evening.'
        ],
        anniversary_wall: [
          'Tax season, holidays, or renewal dates can reopen financial anxiety—plan a simple, debt-free rhythm ahead of time.',
          'Celebrate concrete milestones of stability, even small ones.',
          'Stay connected to your local circle rather than slipping back into quiet isolation.'
        ],
        year2_endurance: [
          'Vocational rebuilds often take longer than expected—keep measuring faithfulness, not just speed.',
          'Build a small starter emergency cushion as margin returns.',
          'When ready, offering a 20-minute resume or budget coffee to another neighbor pays the grace forward.'
        ]
      };
      steps = workByPhase[phaseKey] || workByPhase.valley;
    } else {
      const byPhase = {
        just_hit: [
          'Safety & breath first: for immediate danger call ' + reg.emergency + '; for acute emotional distress reach ' + reg.crisis + '.',
          'Shrink decisions to the next 24 hours—eat one simple meal, rest, and let one trusted person handle updates.',
          'Lean on ' + crisis.ref + ' in plain, unfiltered honesty—one sentence prayers are enough today.'
        ],
        valley: [
          isHealth
            ? 'As treatment or caregiving settles into a marathon, let one trusted point-person field texts and coordinate practical help.'
            : 'The adrenaline dip around Week 2–3 is normal right as initial outreach quiets down.',
          isHealth
            ? 'Accept sealed groceries, e-gift cards, rides, or 2-hour respite breaks without feeling pressure to host.'
            : 'Accept concrete, zero-pressure help (meals, rides, yard care) without feeling pressure to host or entertain.',
          'Bring raw fatigue or lament honestly into prayer (' + crisis.ref + ').'
        ],
        week6_crash: [
          'Weeks 6–8 often hit harder than Week 1 because the outside world expects "back to normal."',
          'Tap "Heavy Wave Today" anytime you need quiet backing without losing your place.',
          'Consider one steady peer group or vetted counselor from the shelf below.'
        ],
        footing: [
          'Pace administrative paperwork—tackle at most one phone call or form per day.',
          'Rebuild one gentle weekly rhythm (a short walk, Sunday worship, or quiet coffee with one safe friend).',
          'Review local community aid (' + reg.localAid + ') if household margins feel tight.'
        ],
        anniversary_wall: [
          'The weeks leading up to the 1-year mark, birthdays, or holidays often stir physical grief before the calendar date arrives.',
          'Add upcoming Tender Dates on this device so you can keep that week light and unhurried.',
          'Plan a low-pressure Option A and a quiet Option B exit for family gatherings.'
        ],
        year2_endurance: [
          'Year 2 carries quieter, real weight after most people stop asking how you are holding up.',
          'Notice small pockets of steadiness without rushing grief or caregiving seasons.',
          'When bandwidth returns naturally, co-walking alongside someone new on this road can bring quiet purpose.'
        ]
      };
      steps = byPhase[phaseKey] || byPhase.valley;
    }
  } else if (lensKey === 'helper') {
    if (isDv) {
      steps = [
        'Safety First: Never drop unannounced items at a monitored home, never confront the abuser, and never suggest joint couples counseling.',
        'Follow their exact safe-contact rule—let them initiate calls/texts and help connect with trained DV advocates (' + reg.dv + ') or an Ordained Pastor.',
        'Offer safe, practical cover when asked: confidential rides, childcare during appointments, or holding spare copies of vital documents.'
      ];
    } else if (isServiceTrauma) {
      steps = [
        'Normal Presence Over Probing: Grab coffee, watch a game, or walk together without asking for graphic incident details.',
        'Guard the Home Front: Offer one concrete favor (mow the lawn, clear snow, drop groceries, or cover kid rides) so off-shift rest is protected.',
        'Check in quietly at Week 3 and Week 7 with a zero-pressure "Thinking of you—no need to reply" text.'
      ];
    } else if (isWorkFin) {
      steps = [
        'Protect Dignity: Keep everything strictly confidential—never broadcast job loss or money strain without explicit permission.',
        'Concrete Bridges: Offer a warm job introduction, a 20-minute resume look, or a quiet grocery/fuel gift card.',
        'Stay steady past Month 1—invite them to normal coffee or dinner so financial stress does not isolate them.'
      ];
    } else if (isHealth) {
      steps = [
        'Infection-Safe & Zero-Burden: For chemo or NICU families, bring sealed groceries or restaurant e-gift cards; use disposable containers with zero dishes to return.',
        'Cover the Ripple Needs: Offer pet walks, sibling rides, pharmacy pickups, or a predictable 2-hour caregiver respite break.',
        'Follow Ring Theory (comfort in, dump out)—never make the patient or caregiver comfort you, and check back in at Week 3 and Week 7.'
      ];
    } else {
      steps = [
        studio.careTopology === 'kinship_vigil'
          ? 'Communal Vigil Rhythm: Ask the family spokesperson which evening hospitality shift, tea/coffee tray, or cleanup slot helps most.'
          : 'Specific Zero-Decision Offer: Instead of "Let me know if you need anything," offer one clear favor ("Leaving soup and paper plates in your cooler at 5 PM—no need to answer").',
        studio.housingMode === 'apartment_buzzer'
          ? 'Urban/Apartment Handoff: Confirm lobby desk or 15-minute buzzer window ahead of arrival so the household is not startled.'
          : 'Practical Margin: Glance at the yard, trash cans, snow, or errands you can handle in 15 minutes while dropping off.',
        'Remember Week 3, Week 7, and Tender Dates—use their loved one’s name warmly and send a two-line "Still praying—no need to reply" text.'
      ];
    }
  } else if (lensKey === 'care_lead') {
    steps = pkg.items;
  } else {
    steps = [
      'Pastoral Presence (' + polity.label + '): ' + polity.visitRule + ' · ' + polity.ordinances + ' · Scripture anchor: ' + crisis.ref + '.',
      '5-Step Mandatory Safety Protocol (' + reg.safeguarding + '): (1) Never promise secrecy that violates child/vulnerable-adult protection; (2) Listen calmly & note exact words; (3) Report directly to civil authorities/hotlines without waiting for an internal board vote; (4) Never tip off or confront an alleged abuser first; (5) Connect independent clinical/trauma care.',
      'Clinical & Long-Haul Guard: Refer to licensed counseling or medical care early rather than trying to carry clinical trauma solo; schedule Day-30, Day-90, and 1-Year Care Desk check-ins.'
    ];
  }

  return {
    phaseTitle: phaseTitles[phaseKey] || phaseTitles.valley,
    steps,
    skipSaying: getWhatToSkipSaying(crisis),
    carePackage: pkg,
    regional: reg,
    polity,
    fork,
    hasAdminFog: ADMIN_FOG_CRISIS_IDS.has(crisis.id)
  };
}

export function renderPlaybookWaveBEnhancements(container, crisis, { memberOnly = false } = {}) {
  if (!container || !crisis) return;
  let activeLens = 'walking';
  let showAdminFog = ADMIN_FOG_CRISIS_IDS.has(crisis.id);

  const host = el('div', { class: 'data-list block-gap-sm', id: 'v3051-playbook-matrix' });

  const draw = () => {
    clear(host);
    const gs = readJson('splice_v3042_growth_state_v1', { horizon: 'valley' });
    const phaseKey = gs.horizon || 'valley';
    const info = getPlaybookLensAndPhaseContent(crisis, phaseKey, activeLens);
    const fog = getAdminFogChecklist(crisis.id);

    const visibleLenses = memberOnly
      ? [{ k: 'walking', l: 'For Me' }, { k: 'helper', l: 'Helping a Friend' }]
      : FOUR_PLAYBOOK_LENSES;
    if (memberOnly && activeLens !== 'walking' && activeLens !== 'helper') activeLens = 'walking';
    const lensBar = el('div', { class: memberOnly ? 'seg-toggle' : 'stack-row', id: 'v3051-lens-bar' },
      visibleLenses.map(ln => el('button', {
        type: 'button',
        'data-lens': ln.k,
        class: memberOnly
          ? ('seg-btn' + (activeLens === ln.k ? ' is-active' : ''))
          : (activeLens === ln.k ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact'),
        'aria-pressed': String(activeLens === ln.k),
        text: ln.l,
        onClick: () => {
          const sc = document.querySelector('.shell-body');
          const top = sc ? sc.scrollTop : 0;
          activeLens = ln.k;
          draw();
          if (sc) requestAnimationFrame(() => { sc.scrollTop = top; });
        }
      }))
    );

    const forkBanner = info.fork && (info.fork.localNote || info.fork.pinnedResourceTitle)
      ? el('div', { class: 'notice-bar notice-emerald', id: 'v3051-forked-local-banner' }, [
          el('strong', { text: '📌 From Your Local Church Care Team: ' }),
          el('span', { text: info.fork.localNote || '' }),
          info.fork.pinnedResourceTitle && /^https:\/\//i.test(info.fork.pinnedResourceUrl || '')
            ? el('a', { class: 'btn btn-emerald btn-sm', href: info.fork.pinnedResourceUrl, target: '_blank', rel: 'noopener noreferrer', text: info.fork.pinnedResourceTitle + ' ↗' })
            : null
        ].filter(Boolean))
      : null;

    const regionalStrip = el('div', { class: 'notice-bar', id: 'v3051-regional-helplines' }, [
      el('strong', { text: info.regional.label + ' Lifelines: ' }),
      el('span', { text: `Emergency ${info.regional.emergency} · Crisis ${info.regional.crisis} · Safety ${info.regional.dv} · ${info.regional.localAid}` })
    ]);

    const lensCard = el('div', { class: memberOnly ? 'r3-flat-lens-panel' : 'card', id: 'v3051-lens-detail-card' }, [
      el('span', { class: 'badge badge-harbor', text: info.phaseTitle }),
      el('div', { class: 'data-list block-gap-xs' }, info.steps.map((st, idx) =>
        el('div', { class: 'data-row' }, [el('span', { text: (idx + 1) + '. ' + st })])
      )),
      activeLens === 'helper'
        ? el('div', { class: 'notice-bar notice-amber block-gap-sm', id: 'v3051-skip-saying-guard' }, [
            el('strong', { text: 'What to Skip Saying / Doing: ' }),
            el('span', { text: info.skipSaying })
          ])
        : null,
      activeLens === 'care_lead'
        ? el('div', { class: 'stack-row block-gap-sm' }, [
            el('button', {
              type: 'button',
              id: 'v3051-stage-package-btn',
              class: 'btn btn-emerald btn-sm',
              text: 'Stage "' + info.carePackage.title + '" Draft ✓',
              onClick: () => {
                const cur = readJson(STAGED_PACKAGES_KEY, []);
                cur.unshift({ id: 'pkg_' + Date.now(), crisisId: crisis.id, title: info.carePackage.title, items: info.carePackage.items, createdAt: Date.now() });
                writeJson(STAGED_PACKAGES_KEY, cur.slice(0, 20));
                showToast('Staged tailored Care Package draft on Care Desk ✓');
              }
            })
          ])
        : null
    ].filter(Boolean));

    const adminFogNode = !fog ? null : (showAdminFog
      ? el('div', { class: 'card', id: 'v3051-admin-fog-card' }, [
          el('span', { class: 'badge badge-amber', text: '90-Day Paperwork & Practical Triage' }),
          el('h4', { class: 'block-gap-xs', text: 'Splitting Household-Signature Tasks From Delegable Helper Tasks' }),
          el('strong', { class: 'block-gap-xs', text: 'Requires Household Signature:' }),
          el('div', { class: 'data-list block-gap-xs' }, fog.signatureTasks.map(t => el('div', { class: 'data-row' }, [el('span', { text: '• ' + t })]))),
          el('strong', { class: 'block-gap-sm', text: 'Can Be Delegated to a Trusted Helper / Navigator:' }),
          el('div', { class: 'data-list block-gap-xs' }, fog.delegableTasks.map(t => el('div', { class: 'data-row' }, [el('span', { text: '✓ ' + t })])))
        ])
      : el('button', {
          type: 'button',
          class: 'chip-btn chip-compact',
          text: '+ Show 90-Day Paperwork & Delegation Checklist',
          onClick: () => { const sc = document.querySelector('.shell-body'); const top = sc ? sc.scrollTop : 0; showAdminFog = true; draw(); if (sc) requestAnimationFrame(() => { sc.scrollTop = top; }); }
        }));

    host.append(...[regionalStrip, forkBanner, lensBar, lensCard, adminFogNode].filter(Boolean));
    renderPlaybookFrontierKits(host, crisis);
  };

  draw();
  container.appendChild(host);
}

// === 4. CARE DESK: POLITY, PLAYBOOK & REGION CUSTOMIZATION STUDIO ===
export function renderPolityAndPlaybookStudioSheet(container, playbooksList = []) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3051-polity-studio-sheet' });
  let selectedPlaybookId = playbooksList[0]?.id || 'widowhood';

  const draw = () => {
    clear(host);
    const st = getWaveBStudioConfig();
    const reg = resolveRegionalHelplines(st.regionCode);
    const pol = POLITY_PRESETS[st.polityKey] || POLITY_PRESETS.elder_led;
    const fork = st.forkedPlaybooks?.[selectedPlaybookId] || { localNote: '', pinnedResourceTitle: '', pinnedResourceUrl: '' };

    const regSel = el('select', { class: 'select', id: 'v3051-region-select' },
      Object.entries(REGIONAL_HELPLINE_PROFILES).map(([code, info]) =>
        el('option', { value: code, text: `${info.label} (${info.emergency} / ${info.crisis})`, selected: st.regionCode === code ? '' : undefined })
      )
    );
    regSel.addEventListener('change', () => {
      saveWaveBStudioConfig({ regionCode: regSel.value });
      showToast('Updated regional crisis & local aid lines ✓');
      draw();
    });

    const polSel = el('select', { class: 'select', id: 'v3051-polity-select' },
      Object.entries(POLITY_PRESETS).map(([k, p]) =>
        el('option', { value: k, text: p.label, selected: st.polityKey === k ? '' : undefined })
      )
    );
    polSel.addEventListener('change', () => {
      saveWaveBStudioConfig({ polityKey: polSel.value });
      showToast('Applied ' + POLITY_PRESETS[polSel.value].label + ' preset ✓');
      draw();
    });

    const topoSel = el('select', { class: 'select', id: 'v3051-topology-select' }, [
      el('option', { value: 'quiet_cooler', text: 'Quiet Front-Porch Cooler Drop', selected: st.careTopology === 'quiet_cooler' ? '' : undefined }),
      el('option', { value: 'kinship_vigil', text: 'Multi-Night Communal Vigil & Extended-Family Hosting', selected: st.careTopology === 'kinship_vigil' ? '' : undefined }),
      el('option', { value: 'spokesperson_gate', text: 'Single Family Spokesperson Gatekeeper', selected: st.careTopology === 'spokesperson_gate' ? '' : undefined })
    ]);
    topoSel.addEventListener('change', () => { saveWaveBStudioConfig({ careTopology: topoSel.value }); draw(); });

    const houseSel = el('select', { class: 'select', id: 'v3051-housing-select' }, [
      el('option', { value: 'porch_driveway', text: 'Single-Family Porch / Driveway', selected: st.housingMode === 'porch_driveway' ? '' : undefined }),
      el('option', { value: 'apartment_buzzer', text: 'Urban Apartment Buzzer / Concierge Desk', selected: st.housingMode === 'apartment_buzzer' ? '' : undefined }),
      el('option', { value: 'gated_transit', text: 'Gated Compound / Transit-Stop Handoff', selected: st.housingMode === 'gated_transit' ? '' : undefined })
    ]);
    houseSel.addEventListener('change', () => { saveWaveBStudioConfig({ housingMode: houseSel.value }); draw(); });

    const corridorIn = el('input', {
      class: 'input',
      id: 'v3051-corridors-input',
      value: (st.corridors || []).join(', '),
      placeholder: 'North Area, Central, South Area, Rural West'
    });

    const pbSel = el('select', { class: 'select', id: 'v3051-fork-pb-select' },
      playbooksList.map(p => el('option', { value: p.id, text: p.label, selected: p.id === selectedPlaybookId ? '' : undefined }))
    );
    pbSel.addEventListener('change', () => { selectedPlaybookId = pbSel.value; draw(); });

    const noteIn = el('input', { class: 'input', id: 'v3051-fork-note', value: fork.localNote || '', placeholder: 'Local church pastoral note, County VSO, or food shelf hours...' });
    const pinTitleIn = el('input', { class: 'input', id: 'v3051-fork-pin-title', value: fork.pinnedResourceTitle || '', placeholder: 'Pinned local partner name (e.g., County Veteran Services)' });
    const pinUrlIn = el('input', { class: 'input', id: 'v3051-fork-pin-url', value: fork.pinnedResourceUrl || '', placeholder: 'https://...' });

    host.append(
      el('div', { class: 'card' }, [
        el('h3', { text: '1. Country / Region Lifelines & Safeguarding Pack' }),
        regSel,
        el('p', { class: 'muted block-gap-xs', text: `Active: ${reg.emergency} · ${reg.crisis} · ${reg.localAid} · ${reg.safeguarding}` })
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '2. Polity Governance Preset & Cultural/Urban Care Topology' }),
        el('div', { class: 'stack-row block-gap-xs' }, [polSel]),
        el('p', { class: 'muted block-gap-xs', text: `${pol.visitRule} · ${pol.fundRule} · ${pol.responseWindow}` }),
        el('div', { class: 'stack-row block-gap-xs' }, [topoSel, houseSel]),
        el('div', { class: 'stack-row block-gap-xs' }, [
          corridorIn,
          el('button', {
            type: 'button',
            class: 'btn btn-harbor btn-sm',
            text: 'Save Corridors',
            onClick: () => {
              const list = corridorIn.value.split(',').map(x => x.trim()).filter(Boolean).slice(0, 8);
              saveWaveBStudioConfig({ corridors: list.length ? list : ['North Corridor', 'South Corridor'] });
              showToast('Saved local neighborhood corridors ✓');
            }
          })
        ])
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '3. Customize & Localize Any of the 40 Crisis Playbooks' }),
        pbSel,
        el('div', { class: 'block-gap-xs' }, [noteIn]),
        el('div', { class: 'stack-row block-gap-xs' }, [pinTitleIn, pinUrlIn]),
        el('button', {
          type: 'button',
          id: 'v3051-save-fork-btn',
          class: 'btn btn-emerald btn-sm block-gap-xs',
          text: 'Save Local Playbook Customization ✓',
          onClick: () => {
            const cur = getWaveBStudioConfig();
            const nextForks = {
              ...(cur.forkedPlaybooks || {}),
              [selectedPlaybookId]: {
                localNote: noteIn.value.trim(),
                pinnedResourceTitle: pinTitleIn.value.trim(),
                pinnedResourceUrl: pinUrlIn.value.trim()
              }
            };
            saveWaveBStudioConfig({ forkedPlaybooks: nextForks });
            showToast('Localized playbook saved for your congregation ✓');
            draw();
          }
        })
      ])
    );
  };

  draw();
  container.appendChild(host);
}

// === 5. SIX-MODE MACRO RESILIENCE HUB & 6-CHAR CHAPLAIN/VSO WARM-WELCOME SLIPS ===
export const MACRO_RESILIENCE_MODES = [
  {
    id: 'black_sky',
    label: '⚡ 5–21 Day Power & Cell Outage',
    summary: 'Pre-cached Go-Bag mode, church/member generator & solar charging hours, insulin cold-storage check, potable well-water hosts, and local-router gym check-in + FRS/GMRS radio schedule (Ch 3 at 8 AM / 12 PM / 6 PM).'
  },
  {
    id: 'economic_winter',
    label: '🌾 Economic Winter & Cashless Co-Op',
    summary: 'Zero-dollar resilience: bulk rice/produce co-op splits, kids coat & boot swap, commuter carpool matching, Saturday DIY auto/home maintenance clinic, and 30-Day Layoff Triage.'
  },
  {
    id: 'quarantine',
    label: '🧤 Contagion Surge & Zero-Contact Care',
    summary: 'Switches meal and pharmacy runs to strict contactless cooler drops, tracks sanitized pulse-oximeter/thermometer loaners, runs 48-hour solo-senior voice check trees, and opens hospital-worker childcare relief.'
  },
  {
    id: 'water_boil',
    label: '💧 Water Advisory & Infant-Formula Sprint',
    summary: 'Prioritizes sealed bottled water drops to homebound seniors, dialysis households, and families with formula-fed infants, plus tested private-well refill windows.'
  },
  {
    id: 'clean_air',
    label: '🌫️ Wildfire Smoke / Clean-Air Filter Sprint',
    summary: 'Coordinates DIY MERV-13 box-fan clean-air filter deliveries to asthma/COPD households and opens HEPA-filtered clean-air rooms at the church building.'
  },
  {
    id: 'evac_harbor',
    label: '🛟 Evacuation & Livestock Harbor (Care-Desk Matched)',
    summary: 'Care-Desk-matched emergency hosting for displaced households: spare rooms, RV pads, fenced dog yards, and rural pasture/trailer stalls for livestock (never a public browseable directory of bedrooms).'
  }
];

export function getWarmSlips() {
  return readJson(WARM_SLIPS_KEY, []);
}

export function mintWarmWelcomeSlip({ partnerLabel = 'Hospital Chaplain / Veteran Rep', needLane = '14-Day Meals & Clinic Rides' } = {}) {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let suffix = '';
  for (let i = 0; i < 4; i++) suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  const code = 'CARE-' + suffix;
  const slip = {
    code,
    partnerLabel: String(partnerLabel || 'Community Chaplain').slice(0, 60),
    needLane: String(needLane || '14-Day Practical Support').slice(0, 60),
    status: 'issued', // 'issued' | 'scheduled' | 'completed'
    createdAt: Date.now()
  };
  const cur = getWarmSlips();
  writeJson(WARM_SLIPS_KEY, [slip, ...cur].slice(0, 40));
  submitGuestRecordToEdge('warm_slip', slip).catch(() => {});
  return slip;
}

export function advanceWarmSlipStatus(code, nextStatus) {
  const cur = getWarmSlips();
  const idx = cur.findIndex(s => s.code === code);
  if (idx >= 0) {
    cur[idx] = { ...cur[idx], status: nextStatus, updatedAt: Date.now() };
    writeJson(WARM_SLIPS_KEY, cur);
  }
  return cur;
}

export function renderMacroResilienceAndWarmSlipSheet(container) {
  /* R5-W3B-RESILIENCE */
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3051-resilience-hub-sheet' });

  const draw = () => {
    clear(host);
    const saved = readJson(RESILIENCE_KEY, { activeMode: 'black_sky', staged: false });
    const active = MACRO_RESILIENCE_MODES.find(m => m.id === saved.activeMode) || MACRO_RESILIENCE_MODES[0];
    const slips = getWarmSlips();

    const modeTabs = el('div', { class: 'r5-grid-2col block-gap-xs', id: 'v3051-resilience-mode-bar' },
      MACRO_RESILIENCE_MODES.map(m => el('button', {
        type: 'button',
        'data-resilience-mode': m.id,
        class: m.id === active.id ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: m.label,
        onClick: () => {
          writeJson(RESILIENCE_KEY, { ...saved, activeMode: m.id });
          draw();
        }
      }))
    );

    const partnerIn = el('input', { class: 'input', id: 'v3051-slip-partner', placeholder: 'e.g., North Memorial Chaplain' });
    const checklistItems = String(active.summary || '').split(/,\s+|\s+and\s+/i).map(s => s.trim()).filter(Boolean);

    host.append(
      el('div', { class: 'card', id: 'v3051-active-resilience-card' }, [
        el('span', { class: 'r5-quiet-caption', text: saved.staged ? 'Plan Staged \u00b7 Ready on Church Porch' : 'Peacetime Readiness \u00b7 6 Realistic Scenarios' }),
        el('h3', { class: 'block-gap-xs', text: '1. Extended Outage & Community Crisis Plans' }),
        modeTabs,
        el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
          el('strong', { text: active.label }),
          checklistItems.length > 1
            ? el('ul', { class: 'block-gap-xs' }, checklistItems.map(item => el('li', { text: item.charAt(0).toUpperCase() + item.slice(1) })))
            : el('p', { text: active.summary })
        ]),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', {
            type: 'button',
            id: 'v3051-toggle-resilience-btn',
            class: saved.staged ? 'btn btn-neutral btn-sm r5-btn-full' : 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
            text: saved.staged ? 'Return to Standard Peacetime Mode' : ('Stage ' + active.label + ' Plan \u2192'),
            onClick: () => {
              const nextStaged = !saved.staged;
              writeJson(RESILIENCE_KEY, { activeMode: active.id, staged: nextStaged });
              showToast(nextStaged ? 'Outage plan staged for Care Team review \u2713' : 'Returned to peacetime mode \u2713');
              draw();
            }
          })
        ])
      ]),
      el('div', { class: 'card', id: 'v3051-warm-slips-card' }, [
        el('span', { class: 'r5-quiet-caption', text: 'Family opt-in only \u00b7 Zero medical diagnoses stored' }),
        el('h3', { class: 'block-gap-xs', text: '2. Hospital, Clinic & Veteran Care Referrals' }),
        el('p', { class: 'muted', text: 'Create a 6-character code a hospital chaplain or veteran rep can hand an opting-in family for 14 days of meals or rides (includes 48-hr check-in).' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          partnerIn,
          el('button', {
            type: 'button',
            id: 'v3051-mint-slip-btn',
            class: 'btn btn-emerald btn-sm r5-action-primary r5-btn-full',
            text: '+ Create Care Referral Code',
            onClick: () => {
              const slip = mintWarmWelcomeSlip({ partnerLabel: partnerIn.value.trim() || 'Hospital Chaplain' });
              showToast('Referral code ' + slip.code + ' created \u2713');
              draw();
            }
          })
        ]),
        el('div', { class: 'data-list block-gap-xs' }, slips.slice(0, 5).map(sl => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: sl.code + ' \u00b7 ' + sl.partnerLabel }),
            el('p', { class: 'muted', text: sl.needLane + ' \u00b7 Status: ' + sl.status.toUpperCase() })
          ]),
          el('div', { class: 'stack-row' }, [
            sl.status === 'issued'
              ? el('button', { type: 'button', class: 'btn btn-harbor btn-sm', 'data-slip-schedule': sl.code, text: '48-Hr Connected?', onClick: () => { advanceWarmSlipStatus(sl.code, 'scheduled'); showToast('Marked connected \u2713'); draw(); } })
              : null,
            sl.status !== 'completed'
              ? el('button', { type: 'button', class: 'btn btn-emerald btn-sm', 'data-slip-complete': sl.code, text: 'Complete 14-Day \u2713', onClick: () => { advanceWarmSlipStatus(sl.code, 'completed'); showToast('Referral completed \u2713'); draw(); } })
              : el('span', { class: 'badge badge-emerald', text: 'Completed \u2713' })
          ].filter(Boolean))
        ])))
      ])
    );
  };

  draw();
  renderFemaSneakernetAndInsuranceCard(host);
  container.appendChild(host);
}

// === 6. MEAL-TRAIN FAILURE GUARDRAILS (DISPOSABLE PANS, VARIETY, 2-PHASE DIET, SEALED SAFE) ===
export function getMealGuardrailsState() {
  const defaults = {
    disposableOnly: true,
    sealedImmunocompromised: false,
    postOpTwoPhase: false,
    freezerFullSwitch: false,
    allergiesNote: '',
    porchDropRule: '',
    recentMenuTypes: ['Baked Pasta']
  };
  return { ...defaults, ...(readJson(MEAL_GUARD_KEY, {}) || {}) };
}

export function saveMealGuardrailsState(patch) {
  const next = { ...getMealGuardrailsState(), ...patch };
  writeJson(MEAL_GUARD_KEY, next);
  return next;
}

export function renderMealTrainGuardrailsCard(container) {
  if (!container) return;
  const host = el('div', { class: 'card block-gap-sm', id: 'v3051-meal-guardrails-card' });

  const draw = () => {
    clear(host);
    const mg = getMealGuardrailsState();
    const studio = getWaveBStudioConfig();

    host.append(
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-emerald', text: mg.disposableOnly ? 'Disposable Pans Default · Zero Dish Return' : 'Standard Containers' }),
          el('h3', { class: 'block-gap-xs', text: '🍲 Meal-Train Comfort & Allergy Guardrails' }),
          el('p', { class: 'muted', text: 'Every meal drop labels ingredients, prep date, and reheating instructions—preventing five pasta nights in a row or dish-return stress.' })
        ]),
        el('button', {
          type: 'button',
          id: 'v3051-prefill-myhouse-btn',
          class: 'btn btn-harbor btn-sm',
          text: 'Pull Saved My House Allergies',
          onClick: () => {
            const prof = getSavedMyHousePorchProfile();
            saveMealGuardrailsState({ allergiesNote: prof.allergies, porchDropRule: prof.porchNote });
            showToast('Pre-filled saved My House allergies & drop rules ✓');
            draw();
          }
        })
      ]),
      el('div', { class: 'stack-row block-gap-xs' }, [
        el('button', {
          type: 'button',
          id: 'v3051-toggle-disposable',
          class: mg.disposableOnly ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: '🥡 Disposable Pans Only',
          onClick: () => { saveMealGuardrailsState({ disposableOnly: !mg.disposableOnly }); draw(); }
        }),
        el('button', {
          type: 'button',
          id: 'v3051-toggle-two-phase',
          class: mg.postOpTwoPhase ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: '🥣 2-Phase Post-Op Diet (Days 1–3 Broth/Soft)',
          onClick: () => { saveMealGuardrailsState({ postOpTwoPhase: !mg.postOpTwoPhase }); draw(); }
        }),
        el('button', {
          type: 'button',
          id: 'v3051-toggle-sealed',
          class: mg.sealedImmunocompromised ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: '🛡️ Sealed Grocery/Restaurant Only (Chemo/NICU)',
          onClick: () => { saveMealGuardrailsState({ sealedImmunocompromised: !mg.sealedImmunocompromised }); draw(); }
        }),
        el('button', {
          type: 'button',
          id: 'v3051-toggle-freezer-full',
          class: mg.freezerFullSwitch ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: '🥗 Freezer Full — Fresh Fruit / Paper Goods Needed',
          onClick: () => { saveMealGuardrailsState({ freezerFullSwitch: !mg.freezerFullSwitch }); draw(); }
        })
      ]),
      el('p', {
        class: 'muted block-gap-xs',
        id: 'v3051-meal-guard-summary',
        text: `Active Delivery Mode: ${studio.careTopology === 'kinship_vigil' ? 'Communal Vigil Hosting' : 'Quiet Cooler Drop'} (${studio.housingMode === 'apartment_buzzer' ? 'Apartment Buzzer' : 'Front Porch'})${mg.allergiesNote ? (' · Allergies: ' + mg.allergiesNote) : ''}${mg.freezerFullSwitch ? ' · Variety Nudge: Please skip heavy casseroles this week' : ''}`
      })
    );
  };

  draw();
  container.appendChild(host);
}

// === 7. ICU SPOKESPERSON VISITOR TRAFFIC LIGHT & OFFLINE BEDSIDE TAP-BOARD ===
const BEDSIDE_TAP_CARDS = [
  { id: 'ice', icon: '🧊', label: 'Ice Chips / Sip of Water', speech: 'Could I please have ice chips or a small sip of water?' },
  { id: 'pain', icon: '🩺', label: 'Pain or Nurse Check', speech: 'I am having discomfort and need a nurse check please.' },
  { id: 'warmth', icon: '🧣', label: 'Cold / Adjust Blanket', speech: 'I feel cold. Could you adjust my blanket please?' },
  { id: 'quiet', icon: '🌙', label: 'Dim Lights & Quiet Rest', speech: 'I need the lights dimmed and quiet rest right now.' },
  { id: 'hand', icon: '🤝', label: 'Hold My Hand & Pray', speech: 'Please hold my hand and pray a short quiet prayer with me.' },
  { id: 'psalm', icon: '📖', label: 'Calm Shepherd Comfort (Psalm 23 Ref)', speech: 'Lord, You are my steady Shepherd beside quiet waters. Even in a dark valley You stay close and restore my breath.' }
];

export function getIcuBoardState() {
  return {
    light: 'red', // 'red' | 'yellow' | 'green'
    updateLine: 'Resting after procedure today — prayers appreciated, family spokesperson will update at 6 PM.',
    lastTapped: '',
    ...(readJson(ICU_BOARD_KEY, {}) || {})
  };
}

export function saveIcuBoardState(patch) {
  const next = { ...getIcuBoardState(), ...patch };
  writeJson(ICU_BOARD_KEY, next);
  return next;
}

export function renderIcuTrafficLightAndBedsideSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3051-icu-bedside-sheet' });

  const speakCalm = txt => {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt);
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch { /* ignore */ }
  };

  const draw = () => {
    clear(host);
    const st = getIcuBoardState();
    const updIn = el('input', { class: 'input', id: 'v3051-spokesperson-input', value: st.updateLine || '', maxlength: '160' });

    host.append(
      el('div', { class: 'card' }, [
        el('h3', { text: '1. 1-Tap Hospital Visitor Traffic Light & Spokesperson Line' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          { k: 'red', l: '🔴 Resting — No Visitors Today' },
          { k: 'yellow', l: '🟡 Brief 10-Min Visits (2–4 PM)' },
          { k: 'green', l: '🟢 Home & Recovering Quietly' }
        ].map(opt => el('button', {
          type: 'button',
          'data-traffic-light': opt.k,
          class: st.light === opt.k ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
          text: opt.l,
          onClick: () => { saveIcuBoardState({ light: opt.k }); showToast('Visitor status updated ✓'); draw(); }
        }))),
        el('div', { class: 'stack-row block-gap-xs' }, [
          updIn,
          el('button', {
            type: 'button',
            class: 'btn btn-emerald btn-sm',
            text: 'Save Update',
            onClick: () => { saveIcuBoardState({ updateLine: updIn.value.trim() }); showToast('Spokesperson update saved ✓'); draw(); }
          })
        ])
      ]),
      el('div', { class: 'card' }, [
        el('span', { class: 'badge badge-harbor', text: 'Works Offline · High-Contrast Tap Cards for Voice Loss / ICU' }),
        el('h3', { class: 'block-gap-xs', text: '2. Bedside Non-Verbal Communication Board' }),
        st.lastTapped ? el('div', { class: 'notice-bar notice-emerald block-gap-xs v3061-bedside-big-banner', id: 'v3051-bedside-active-banner' }, [el('strong', { text: st.lastTapped })]) : null,
        el('div', { class: 'v3051-bedside-grid block-gap-sm', id: 'v3051-bedside-grid' },
          BEDSIDE_TAP_CARDS.map(c => el('button', {
            type: 'button',
            class: 'btn btn-neutral v3051-bedside-tile',
            'data-bedside-card': c.id,
            text: c.icon + ' ' + c.label,
            onClick: () => {
              saveIcuBoardState({ lastTapped: c.icon + ' ' + c.speech });
              speakCalm(c.speech);
              draw();
            }
          }))
        )
      ].filter(Boolean))
    );
  };

  draw();
  container.appendChild(host);
}

// === 8. STRUCTURED PRIVATE PASTOR TALK TOPIC & URGENCY TRIAGE BAR ===
export function mountPastorTalkTriageBar() {
  if (typeof document === 'undefined') return;
  setTimeout(() => {
    const body = document.querySelector('#modalBody, #sheetBody, .sheet-body, .modal-body');
    if (!body || body.querySelector('#v3051-pastor-triage-bar')) return;
    let selectedTopic = 'Grief or Hospital';
    let selectedUrgency = 'Office Hours';
    const bar = el('div', { class: 'card block-gap-sm', id: 'v3051-pastor-triage-bar' }, [
      el('strong', { text: 'Optional 1-Tap Context (Helps Your Pastor Prepare):' }),
      el('div', { class: 'stack-row block-gap-xs' },
        ['Grief or Hospital', 'Marriage or Family', 'Doubt or Baptism', 'Work or Housing', 'Confession or Recovery', 'Anointing / Prayer Visit'].map(tp =>
          el('button', {
            type: 'button',
            class: 'chip-btn chip-compact',
            text: tp,
            onClick: e => {
              selectedTopic = tp;
              [...bar.querySelectorAll('[data-pt-topic]')].forEach(b => b.classList.remove('is-active'));
              e.currentTarget.classList.add('is-active');
              showToast('Topic noted: ' + selectedTopic + ' (' + selectedUrgency + ')');
            },
            'data-pt-topic': tp
          })
        )
      ),
      el('div', { class: 'stack-row block-gap-xs' }, [
        el('button', { type: 'button', class: 'chip-btn chip-compact is-active', text: '🕰️ Can Wait for Office Hours', onClick: () => { selectedUrgency = 'Office Hours'; showToast('Marked for regular pastoral office hours ✓'); } }),
        el('button', { type: 'button', class: 'chip-btn chip-compact', text: '🕯️ Heavy Tonight — Soonest Callback', onClick: () => { selectedUrgency = 'Heavy Tonight'; showToast('Flagged heavy tonight — for immediate danger call 988 or 911.'); } })
      ])
    ]);
    if (body.firstChild && typeof body.insertBefore === 'function') body.insertBefore(bar, body.firstChild);
    else body.appendChild(bar);
  }, 60);
}