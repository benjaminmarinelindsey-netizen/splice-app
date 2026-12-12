/**
 * Splice™ v20.5.0 — Living Mosaic O*NET 31.0 + ABCD Capability Unfolder & Signal Parser
 * Tier 2 Service Module (Zero UI DOM dependencies — pure deterministic taxonomy & rule parsing).
 * Expands 1 simple occupation or natural sentence into structured, consent-scoped signals.
 */

export const SAFE_HARBOR_GUARDRAILS = Object.freeze({
  upl_legal_estate: 'Public Information & Warm Handoff Only: Church volunteers share published checklists and connect neighbors to licensed Legal Aid / Volunteer Attorney Program counsel—never drafting customized legal contracts or forming an attorney-client relationship.',
  va_vso_38cfr: '38 CFR § 14.629 Veteran Protection: Veteran peers provide camaraderie and warm introductions exclusively to accredited County Veterans Service Officers—lay volunteers never prepare or prosecute VA disability claims.',
  vita_501r_tax: 'Published Charity-Care & Certified VITA Scope: Medical billing buddies assist strictly with completing a nonprofit hospital’s published financial-assistance application; free tax help operates through certified community tax volunteers.',
  butcher_wild_game: 'Food-Safety Floor: Perishable wild game or farm meat shared through the Shared Pantry & Freezer must be processed and labeled by a State- or USDA-licensed meat processor.'
});

export const OCCUPATION_ARCHETYPES = Object.freeze([
  {
    id: 'rn_healthcare',
    label: '🩺 Nurse / Pharmacist / PT / Healthcare',
    onetCode: 'ONET:29-1141.00',
    signalIds: ["work_rn_72h_discharge","work_501r_charity_care","escort_sedation_ride","kitchen_allergy_safe"],
    deckChips: {
      trades_licenses: ['🩺 Nurse / EMT / Medical Ear'],
      rhythm_comfort: ['🌙 Evenings & Weekends (Kids & Aging Parents)']
    },
    mosaicChips: [
      'First-3-Days Home-From-Hospital Helper (Non-Medical)',
      'Medical Appointment Ride & Safe Return Home (3–4 Hr)',
      'Hospital Bill-Relief Application Helper',
      'Prescription Pickup Along My Drive',
      'Home Fall-Path & Grab-Bar Safety Sweep'
    ]
  },
  {
    id: 'cpa_finance_tax',
    label: '📊 CPA / Bookkeeper / Banking / Insurance',
    onetCode: 'ONET:13-2011.00',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      trades_licenses: ['📊 Budgeting, Taxes & Money Coaching', '📋 Organizing, Paperwork & Handwritten Cards']
    },
    mosaicChips: [
      '30-Min Mortgage Escrow & Insurance Deductible Checkup',
      'Certified Free Tax-Prep Volunteer',
      'Job-Loss Health-Coverage & Budget Coach',
      'Credit-Union Auto-Loan Refinance & Budget Triage',
      'High Utility-Bill & Rate Checkup'
    ]
  },
  {
    id: 'trades_carpentry_hvac',
    label: '🔨 Carpenter / HVAC / Builder / Maintenance',
    onetCode: 'ONET:47-2031.00',
    signalIds: ["work_rn_72h_discharge","work_501r_charity_care","escort_sedation_ride","kitchen_allergy_safe"],
    deckChips: {
      trades_licenses: ['🔨 Carpentry & Grab-Bars'],
      garage_gear: ['🪜 Extension Ladder', '💧 Sump Pump / Wet-Dry Vac']
    },
    mosaicChips: [
      'Saturday Build & Brotherhood Trade Mentor (+1 Young Adult)',
      'Widow & Solo-Senior Grab-Bar / Step / Weatherstrip Crew',
      'Post-Storm Contractor-License & Bid Verification Check',
      'Loaner Window AC & Air-Purifier Setup'
    ]
  },
  {
    id: 'auto_mechanic_cdl',
    label: '🚗 Mechanic / Fleet / CDL / Hauling',
    onetCode: 'ONET:49-3023.00',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      trades_licenses: ['🚗 Auto Check & Battery Jump'],
      garage_gear: ['🚚 Pickup Truck', '🛷 Utility / Enclosed Trailer']
    },
    mosaicChips: [
      'Quarterly Widow & Single-Parent Oil/Brake/Battery Clinic',
      'Before-You-Buy Used Car 15-Min Inspection',
      'Commuter Breakdown 48-Hr Ride/Diagnostic Pair',
      'Saturday Build & Brotherhood Auto Mentor'
    ]
  },
  {
    id: 'teacher_sped_counselor',
    label: '📚 Teacher / Special-Ed / School Staff',
    onetCode: 'ONET:25-2052.00',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      trades_licenses: ['📚 Reading/Math Tutoring & School Meeting Support'],
      heart_hospitality: ['👶 New, Expecting & Foster Parents']
    },
    mosaicChips: [
      'Special-Education Parent Meeting Encourager',
      'Young-Adult Special-Needs Job & Life-Skills Mentor',
      'Foster & Kinship-Grandparent Reading/Math Tutor',
      'Conversational English (ESL) & Coffee Table Host'
    ]
  },
  {
    id: 'hr_hiring_business',
    label: '💼 Hiring Manager / HR / Business Owner',
    onetCode: 'ONET:11-3121.00',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      business_lodging: ['🏢 Local Business or Trade Lead', '💼 Career Shadowing & Resume Coaching', '🤝 Second-Chance / Fair-Chance Interviews']
    },
    mosaicChips: [
      'Direct Job Referral & Hiring Introduction',
      '2–4 Hr Workplace Job-Shadow Host for Young Adults',
      'Fair-Chance Reentry & Career-Rebuild Interview Coach'
    ]
  },
  {
    id: 'legal_notary_realty',
    label: '⚖️ Attorney / Paralegal / Notary / Housing',
    onetCode: 'ONET:23-1011.00',
    signalIds: ["work_rn_72h_discharge","work_501r_charity_care","escort_sedation_ride","kitchen_allergy_safe"],
    deckChips: {
      trades_licenses: ['⚖️ Legal Questions (20-Min Check)', '🏠 Housing & Lease Questions']
    },
    mosaicChips: [
      'Notary & Medical-Directive Witness Volunteer',
      'Urgent Rent-Crisis & Legal-Aid Connector',
      'Storm-Damage & Insurance Paperwork Organizer',
      'Senior Homestead Property-Tax Freeze Filing Buddy'
    ]
  },
  {
    id: 'it_tech_admin',
    label: '💻 IT / Cyber / Admin / Portal Navigator',
    onetCode: 'ONET:15-1232.00',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      trades_licenses: ['💻 Wi-Fi & Senior Phone/Tech Help', '📋 Organizing, Paperwork & Handwritten Cards']
    },
    mosaicChips: [
      'Senior Family Scam-Shield & Safe-Word Phone Setup',
      'Online Benefits & Paperwork Upload Helper',
      'Sunday Sound-Desk Live Caption Broadcaster'
    ]
  },
  {
    id: 'veteran_first_responder',
    label: '🎖️ Veteran / Guard & Reserve / First Responder',
    onetCode: 'ONET:55-3016.00',
    signalIds: ["work_veteran_vso_bridge","shed_generator","veh_pickup_truck","heavy_outdoor_lifting"],
    deckChips: {
      heart_hospitality: ['🎖️ Veterans & First Responders'],
      garage_gear: ['⚡ Portable Generator']
    },
    mosaicChips: [
      'Guard/Reserve Drill-Weekend Solo-Spouse Yard & Home Backup',
      'Veteran Peer & Accredited County Veterans Officer Intro',
      'Storm-Day Neighbor Check-In & Generator Crew'
    ]
  },
  {
    id: 'kitchen_garden_coop',
    label: '🍲 Porch Chef / Gardener / Bulk Co-Op Host',
    onetCode: 'ABCD:FOOD_COMMONS',
    signalIds: ["skill_carpentry_grabbars","skill_auto_brakes_battery","veh_pickup_truck","shed_generator"],
    deckChips: {
      trades_licenses: ['🍲 Batch Cooking & Baking'],
      heart_hospitality: ['🍽️ Shared Table Host']
    },
    mosaicChips: [
      'Allergy-Safe / Gluten-Free Meal Cook',
      '4-Family Bulk Grocery Split Organizer',
      'Garden Surplus & Licensed-Butcher Freezer Commons Donor'
    ]
  },
  {
    id: 'young_family_pact',
    label: '👨‍👩‍👧 Young Family / Parent-Teen Porch Team',
    onetCode: 'ABCD:FAMILY_TEAM',
    signalIds: ["work_tutor_iep_sped","kid_friendly_serve","table_wait_together_pact","table_diaspora_laundry"],
    deckChips: {
      rhythm_comfort: ['👨‍👩‍👧 Kid-Friendly (Bring Kids Along)'],
      heart_hospitality: ['👋 Walk In With Me Greeter']
    },
    mosaicChips: [
      'Parent Pact to Delay Kids’ Smartphones & Open-Gym Host',
      'Parent-Teen Solo-Senior Yard & Porch Buddy Team',
      'New-Baby Sibling Playdate & Appointment Childcare'
    ]
  },
  {
    id: 'homebound_armchair',
    label: '📞 From-Home Phone & Prayer Encourager',
    onetCode: 'ABCD:ARMCHAIR_MERCY',
    signalIds: ["work_rn_72h_discharge","work_501r_charity_care","escort_sedation_ride","kitchen_allergy_safe"],
    deckChips: {
      rhythm_comfort: ['📞 Phone & Prayer From Home', '🪶 Light or Seated Tasks']
    },
    mosaicChips: [
      '5-Minute Morning Phone Check-In for Solo Seniors',
      'Handwritten Sympathy & Tender-Anniversary Card Writer',
      '24-Hour Urgent Prayer Anchor'
    ]
  }
]);

export const THIS_OR_THAT_CARDS = Object.freeze([
  {
    id: 'care_posture',
    prompt: '1. Which feels more natural and energizing for you?',
    left: { value: 'resource', label: '🍲 Drop off a hot porch meal or practical item', addChip: { deckId: 'rhythm_comfort', chip: '🏠 Porch-Drop / Behind-the-Scenes Only' } },
    right: { value: 'relational', label: '☕ Sit for coffee and be a good listener', addChip: { deckId: 'rhythm_comfort', chip: '🤝 Face-to-Face Visits Welcome' } }
  },
  {
    id: 'timing_window',
    prompt: '2. When is it easiest to say yes to a 20-minute favor?',
    left: { value: 'commute_stop', label: '🚗 Quick stop along my weekday drive', mosaicTag: 'Quick Errands Along My Weekday Drive' },
    right: { value: 'weekend_block', label: '🛠️ Planned Saturday morning window', mosaicTag: 'Planned Saturday Morning Crew' }
  },
  {
    id: 'physical_load',
    prompt: '3. What physical scope fits your household right now?',
    left: { value: 'heavy_ok', label: '💪 Moving boxes, snow, or yard work (40+ lbs)', addChip: { deckId: 'rhythm_comfort', chip: '💪 Heavy Lifting & Outdoor Help' } },
    right: { value: 'light_seated', label: '🪶 Light errands, kitchen, or from-home calls', addChip: { deckId: 'rhythm_comfort', chip: '🪶 Light or Seated Tasks' } }
  },
  {
    id: 'team_learning',
    prompt: '4. How do you prefer to serve when stepping into a project?',
    left: { value: 'mentor_buddy', label: '🤝 Bring a newer member or young adult along (+1)', profileFlag: 'mentorShadowOpen' },
    right: { value: 'solo_fast', label: '⚡ Knock out a clear solo errand on my schedule', mosaicTag: 'Solo Quick-Turn Errand Runner' }
  },
  {
    id: 'notice_lead',
    prompt: '5. How much heads-up works best for your week?',
    left: { value: 'pinch_hitter', label: '🔔 Okay with occasional last-minute backup asks', profileFlag: 'pinchHitterOptIn' },
    right: { value: 'plan_ahead', label: '📅 Prefer 3+ days notice to plan with family', mosaicTag: '3-Day Plan-Ahead Rhythm' }
  }
]);

export const STORES_PASSED_OPTIONS = Object.freeze([
  'Aldi / Cub / Coborn’s Grocery',
  'Costco / Sam’s Wholesale',
  'Target / Walmart',
  '24-Hour / Regional Pharmacy',
  'Hardware / Lumber Yard'
]);

export const LIVING_MOSAIC_TILES = Object.freeze([
  {
    tileId: 'pace_flare',
    deckId: 'rhythm_comfort',
    iconName: 'rhythm',
    badge: 'Pace & Rest',
    title: '1. Schedule, Rest Day & Buddy Backup',
    summary: 'Weekly schedule, rest day, last-minute backup, and partnering up on light roles.'
  },
  {
    tileId: 'hands_triads',
    deckId: 'trades_licenses',
    iconName: 'wrench',
    badge: 'Know · Teach · Learn',
    title: '2. Meals, Home Fixes & Skills to Share',
    summary: 'Meals, safe home/auto care, tech scam-shield, and skills you can teach or want to learn.'
  },
  {
    tileId: 'wheels_shed',
    deckId: 'garage_gear',
    iconName: 'shed',
    badge: 'Zero-Detour',
    title: '3. Vehicles, Daily Drive & Garage Tools',
    summary: 'Daily route, stores you pass, trucks/trailers, snowblowers, generators & spare window AC units.'
  },
  {
    tileId: 'pro_advocacy',
    deckId: 'trades_licenses',
    iconName: 'shield',
    badge: '20-Min Wisdom',
    title: '4. Everyday Work Wisdom & Paperwork Help',
    summary: 'Hospital bill-relief forms, free tax prep, mortgage/utility checkups, job-search & veteran connections.'
  },
  {
    tileId: 'languages_civic',
    deckId: 'languages_doors',
    iconName: 'globe',
    badge: 'Heart Language',
    title: '5. Languages, ASL & Civic Bridges',
    summary: 'Everyday welcome vs. certified medical/legal/ASL interpreters and neighborhood observer roles.'
  },
  {
    tileId: 'tables_pacts_coop',
    deckId: 'heart_hospitality',
    iconName: 'table',
    badge: 'Tables & Pacts',
    title: '6. Shared Dinners, Bulk Groceries & Family Life',
    summary: 'Shared dinners, Sunday memory-care companion, parent phone groups, bulk grocery splits & student lunch host.'
  },
  {
    tileId: 'business_shelter',
    deckId: 'business_lodging',
    iconName: 'lantern',
    badge: '🔒 Pastors Only',
    title: '7. Business, Shadowing & Outage Rooms',
    summary: 'Fair-chance interviews, 2–4h observational job shadowing, motel partners & 72h outage warm rooms.'
  },
  {
    tileId: 'walked_roads',
    deckId: 'hard_roads',
    iconName: 'compass',
    badge: '🔒 Double-Locked',
    title: '8. Roads Walked & Tender Sundays',
    summary: 'Lived seasons (Still Healing vs. Ready to Walk) plus private Mother’s/Father’s Day & anniversary care.'
  }
]);

const SENTENCE_RULES = [
  { re: /\b(i-?94\s*east|maple\s*grove|rogers|st\.?\s*paul|minneapolis|twin\s*cities)\b/i, kind: 'corridor', value: 'I-94 East Corridor (Rogers / Maple Grove / Twin Cities)', label: '🛣️ Drive: I-94 East (Rogers / Maple Grove)' },
  { re: /\b(i-?94\s*west|monticello|st\.?\s*cloud)\b/i, kind: 'corridor', value: 'I-94 West Corridor (Monticello / St. Cloud)', label: '🛣️ Drive: I-94 West (Monticello)' },
  { re: /\b(101|elk\s*river|otsego)\b/i, kind: 'corridor', value: 'Hwy 101 / Elk River / Otsego', label: '🛣️ Route: Hwy 101 / Elk River / Otsego' },
  { re: /\b(hwy\s*55|buffalo|rockford)\b/i, kind: 'corridor', value: 'Hwy 55 / Buffalo / Rockford', label: '🛣️ Route: Hwy 55 / Buffalo / Rockford' },
  { re: /\b(st\.?\s*michael|albertville|hanover)\b/i, kind: 'corridor', value: 'Local St. Michael / Albertville / Hanover', label: '🛣️ Area: St. Michael / Albertville / Hanover' },
  { re: /\b(work\s*from\s*home|wfh|remote)\b/i, kind: 'corridor', value: 'Remote / Work From Home (Flexible Daytime)', label: '🏡 Schedule: Remote / Flexible Daytime' },
  { re: /\b(costco|sam'?s)\b/i, kind: 'store', value: 'Costco / Sam’s Wholesale', label: '🛒 Passes: Costco / Sam’s Wholesale' },
  { re: /\b(aldi|cub|coborn)\b/i, kind: 'store', value: 'Aldi / Cub / Coborn’s Grocery', label: '🛒 Passes: Aldi / Cub / Coborn’s' },
  { re: /\b(target|walmart)\b/i, kind: 'store', value: 'Target / Walmart', label: '🛒 Passes: Target / Walmart' },
  { re: /\b(pharmacy|walgreens|cvs)\b/i, kind: 'store', value: '24-Hour / Regional Pharmacy', label: '💊 Passes: Regional Pharmacy' },
  { re: /\b(pickup|truck|f-?150|silverado|ram)\b/i, kind: 'deck', deckId: 'garage_gear', value: '🚚 Pickup Truck', label: '🚚 Pickup Truck' },
  { re: /\b(minivan|odyssey|sienna|3-?row|suv)\b/i, kind: 'deck', deckId: 'garage_gear', value: '🚐 Minivan / 3-Row SUV', label: '🚐 Minivan / 3-Row SUV' },
  { re: /\b(trailer)\b/i, kind: 'deck', deckId: 'garage_gear', value: '🛷 Utility / Enclosed Trailer', label: '🛷 Utility / Enclosed Trailer' },
  { re: /\b(snow\s*blower|snowblower|plow)\b/i, kind: 'deck', deckId: 'garage_gear', value: '❄️ Snowblower', label: '❄️ Snowblower' },
  { re: /\b(generator)\b/i, kind: 'deck', deckId: 'garage_gear', value: '⚡ Portable Generator', label: '⚡ Portable Generator' },
  { re: /\b(sump|wet-?vac|shop-?vac)\b/i, kind: 'deck', deckId: 'garage_gear', value: '💧 Sump Pump / Wet-Dry Vac', label: '💧 Sump Pump / Wet-Dry Vac' },
  { re: /\b(ramp|walker|wheelchair)\b/i, kind: 'deck', deckId: 'garage_gear', value: '♿ Portable Ramp / Walker', label: '♿ Portable Ramp / Walker' },
  { re: /\b(portable\s*ac|window\s*ac|air\s*purifier|hepa)\b/i, kind: 'mosaic', value: 'Loaner Window AC / HEPA Air Purifier', label: '❄️ Spare Window AC / Air Purifier' },
  { re: /\b(nurse|rn\b|lpn|pharmacist|emt|paramedic|doctor|md\b|clinic)\b/i, kind: 'archetype', archetypeId: 'rn_healthcare', deckId: 'trades_licenses', value: '🩺 Nurse / EMT / Medical Ear', label: '🩺 Healthcare & 72h Discharge Buddy' },
  { re: /\b(501\s*\(?r\)?|medical\s*bill|hospital\s*bill)\b/i, kind: 'mosaic', value: 'Hospital Bill-Relief Application Helper', label: '🧾 Hospital Bill-Relief Form Helper' },
  { re: /\b(cpa|accountant|bookkeep|tax|vita|budget|escrow)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '📊 Budgeting, Taxes & Money Coaching', label: '📊 Budgeting, Free Tax Prep & Mortgage Check' },
  { re: /\b(carpenter|handyman|carpentry|hvac|plumb|fix|grab-?bar|woodwork)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '🔨 Carpentry & Grab-Bars', label: '🔨 Carpentry & Safe Home Fixes' },
  { re: /\b(mechanic|auto|brake|oil\s*change|battery)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '🚗 Auto Check & Battery Jump', label: '🚗 Auto Diagnostic & Battery/Brakes' },
  { re: /\b(cook|bake|meal|lasagna|soup|freezer\s*meal|gluten-?free|celiac)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '🍲 Batch Cooking & Baking', label: '🍲 Porch Meals & Allergy-Safe Cooking' },
  { re: /\b(teacher|tutor|iep|special\s*ed|reading)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '📚 Reading/Math Tutoring & School Meeting Support', label: '📚 Reading/Math Tutoring & School Meeting Support' },
  { re: /\b(wi-?fi|computer|tech|iphone|android|scam)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '💻 Wi-Fi & Senior Phone/Tech Help', label: '💻 Senior Phone, Wi-Fi & Scam-Shield' },
  { re: /\b(attorney|lawyer|paralegal|notary)\b/i, kind: 'deck', deckId: 'trades_licenses', value: '⚖️ Legal Questions (20-Min Check)', label: '⚖️ Notary & Legal-Aid Connection' },
  { re: /\b(spanish|español)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇲🇽 Spanish Hospitality', label: '🇲🇽 Spanish Hospitality' },
  { re: /\b(hmong)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇱🇦 Hmong Bridge', label: '🇱🇦 Hmong Bridge' },
  { re: /\b(somali)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇸🇴 Somali Bridge', label: '🇸🇴 Somali Bridge' },
  { re: /\b(vietnamese)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇻🇳 Vietnamese Bridge', label: '🇻🇳 Vietnamese Bridge' },
  { re: /\b(arabic)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇸🇦 Arabic Hospitality', label: '🇸🇦 Arabic Hospitality' },
  { re: /\b(russian|ukrainian)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🇷🇺 Russian / Ukrainian', label: '🇷🇺 Russian / Ukrainian' },
  { re: /\b(asl|sign\s*language|deaf)\b/i, kind: 'deck', deckId: 'languages_doors', value: '🤟 ASL / Deaf Welcome', label: '🤟 ASL / Deaf Welcome' },
  { re: /\b(marine|usmc|army|navy|air\s*force|coast\s*guard|national\s*guard|veteran|vso)\b/i, kind: 'mosaic', value: 'Veteran Peer & VA-Accredited VSO Bridge', label: '🎖️ Veteran Peer & County Veterans Officer Intro' },
  { re: /\b(layoff|laid\s*off|job\s*loss|career\s*change)\b/i, kind: 'road', deckId: 'hard_roads', value: '🧭 Sudden Layoff or Career Rebuild', label: '🔒 Lived Road: Layoff / Career Rebuild' },
  { re: /\b(grief|widow|lost\s*my)\b/i, kind: 'road', deckId: 'hard_roads', value: '🕊️ Grief & Loss of a Loved One', label: '🔒 Lived Road: Grief & Loss' },
  { re: /\b(cancer|chemo|surgery|icu)\b/i, kind: 'road', deckId: 'hard_roads', value: '🎗️ Serious Illness or Hospital Recovery', label: '🔒 Lived Road: Serious Illness / Recovery' },
  { re: /\b(dementia|alzheimer|aging\s*parent|caregiv)\b/i, kind: 'road', deckId: 'hard_roads', value: '👴 Caring for Aging or Dementia Loved Ones', label: '🔒 Lived Road: Aging / Dementia Caregiving' },
  { re: /\b(garden|venison|bulk|co-?op|freezer)\b/i, kind: 'mosaic', value: '4-Family Bulk-Split Co-Op & Garden Gleaning', label: '🌾 Bulk Grocery Split & Garden Produce' },
  { re: /\b(host|dinner\s*table|hospitality|spare\s*room)\b/i, kind: 'deck', deckId: 'heart_hospitality', value: '🍽️ Shared Table Host', label: '🍽️ Shared Table Host' }
];

/**
 * Deterministically decomposes a natural sentence into candidate `0.6`-confidence signals.
 * Nothing writes permanently until the member taps "Confirm & Add Selected ✓" (`1.0`).
 */
export function parseNaturalSentenceToSignals(rawSentence) {
  const clean = String(rawSentence || '').trim().slice(0, 360);
  if (!clean) return [];
  const seen = new Set();
  const candidates = [];

  for (const rule of SENTENCE_RULES) {
    if (rule.re.test(clean) && !seen.has(rule.label)) {
      seen.add(rule.label);
      candidates.push({
        id: `cand_${candidates.length}`,
        kind: rule.kind,
        deckId: rule.deckId || '',
        archetypeId: rule.archetypeId || '',
        value: rule.value,
        label: rule.label,
        confidence: 0.6
      });
    }
  }
  return candidates;
}

export function unfoldArchetypeToSignals(archetypeId) {
  return OCCUPATION_ARCHETYPES.find(a => a.id === archetypeId) || null;
}

/**
 * Counts every structured signal currently populated across the member's profile + Mosaic Pass
 * so members see concrete reciprocity without ever facing an empty form wall.
 */
export function countTotalProfileDataPoints(profile, deckState) {
  const p = profile || {};
  const ds = deckState || {};
  let count = 0;

  if (p.workCorridor) count += 1;
  if (p.sabbathDay) count += 1;
  if (p.monthlyCap) count += 1;
  if (p.howThisWeekFeels) count += 1;
  if (p.porchNotes) count += 1;
  if (p.consentHealthSave && p.allergiesNotes) count += 1;
  if (p.personalQuietWindow?.enabled) count += 1;
  if (p.driverInsuranceConfirmed) count += 1;
  if (p.rotatingShifts) count += 1;
  if (p.pinchHitterOptIn) count += 1;
  if (p.mentorShadowOpen) count += 1;

  count += Array.isArray(p.openDays) ? p.openDays.length : 0;
  count += Array.isArray(p.spokenLanguages) ? p.spokenLanguages.length : 0;
  count += Array.isArray(p.communityBridges) ? p.communityBridges.length : 0;
  count += Array.isArray(p.gateObserverRoles) ? p.gateObserverRoles.length : 0;
  count += Array.isArray(p.skills) ? p.skills.length : 0;
  count += Array.isArray(p.certifications) ? p.certifications.length : 0;
  count += Array.isArray(p.shedItems) ? p.shedItems.length : 0;
  count += Array.isArray(p.learningTracks) ? p.learningTracks.length : 0;
  count += Object.keys(p.valleys || {}).length;

  for (const arr of Object.values(ds.selectedChips || {})) {
    if (Array.isArray(arr)) count += arr.length;
  }
  for (const arr of Object.values(p.customByDeck || {})) {
    if (Array.isArray(arr)) count += arr.length;
  }

  const ms = p.mosaicSignals || {};
  count += Array.isArray(ms.mosaicChips) ? ms.mosaicChips.length : 0;
  count += Array.isArray(ms.storesPassed) ? ms.storesPassed.length : 0;
  count += Object.keys(ms.knowTeachLearn || {}).length;
  count += Object.keys(ms.thisOrThat || {}).length;
  count += Array.isArray(ms.chosenKinCircle) ? ms.chosenKinCircle.length : 0;
  count += Object.values(ms.houseInOrder || {}).filter(Boolean).length;
  if (ms.familyTechPactGrade) count += 1;
  if (ms.flareTwinOptIn) count += 1;
  if (ms.diasporaHostOptIn) count += 1;
  if (ms.dementiaBuddyOptIn) count += 1;
  if (ms.bulkCoopOptIn) count += 1;
  if (ms.licensedGameDonor) count += 1;
  if (ms.tenderSundayShield) count += 1;

  return count;
}

// v22.1.5: Universal 7-Domain Life & Work Taxonomy (All 23 BLS SOC Major Groups, All Military Branches & Home/Creative Life)
export const UNIVERSAL_LIFE_DOMAINS = [
  {
    "id": "dom_health_care",
    "icon": "🩺",
    "label": "Health, Caregiving & Wellness",
    "examples": "Nursing, medical/dental, EMS, counseling, fitness coaching, elder or family care",
    "subAreas": [
      {
        "id": "sub_nursing_medical",
        "label": "Nursing, Medical, Dental & Pharmacy",
        "signalId": "work_rn_72h_discharge",
        "defaultMastery": "certified",
        "keywords": [
          "nurse",
          "rn",
          "lpn",
          "cna",
          "doctor",
          "physician",
          "md",
          "pa-c",
          "np",
          "dentist",
          "dental",
          "hygienist",
          "pharmacist",
          "pharmacy",
          "physical therapist",
          "pt",
          "occupational therapist",
          "clinic",
          "pediatric",
          "icu",
          "surgical",
          "hospital"
        ]
      },
      {
        "id": "sub_ems_first_aid",
        "label": "EMS, Paramedic, First Aid & Calm Urgent Response",
        "signalId": "skill_ems_first_aid_response",
        "defaultMastery": "certified",
        "keywords": [
          "emt",
          "paramedic",
          "ems",
          "first aid",
          "cpr",
          "lifeguard",
          "ski patrol",
          "triage",
          "ambulance"
        ]
      },
      {
        "id": "sub_counseling_social",
        "label": "Counseling, Social Work & Recovery Support",
        "signalId": "skill_counseling_social_recovery",
        "defaultMastery": "certified",
        "keywords": [
          "counselor",
          "therapist",
          "social worker",
          "msw",
          "psychologist",
          "chaplain",
          "case manager",
          "recovery coach",
          "mental health"
        ]
      },
      {
        "id": "sub_fitness_wellness",
        "label": "Fitness, Strength, Nutrition & Healthy-Habit Coaching",
        "signalId": "coach_fitness_strength",
        "extraSignalIds": [
          "coach_workout_walk_buddy",
          "coach_meal_prep_habits"
        ],
        "defaultMastery": "certified",
        "keywords": [
          "fitness",
          "personal trainer",
          "strength",
          "conditioning",
          "gym",
          "workout",
          "wellness",
          "dietitian",
          "nutrition",
          "pilates",
          "crossfit",
          "track coach",
          "athletic trainer"
        ]
      },
      {
        "id": "sub_family_elder_care",
        "label": "Elder, Memory-Care, Disability & Respite Caregiving",
        "signalId": "skill_elder_special_needs_care",
        "extraSignalIds": [
          "work_501r_charity_care"
        ],
        "defaultMastery": "personal",
        "keywords": [
          "caregiver",
          "home health",
          "hospice",
          "dementia",
          "alzheimer",
          "respite",
          "direct support",
          "disability care",
          "elder care"
        ]
      }
    ]
  },
  {
    "id": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Trades, Building, Repair & Outdoors",
    "examples": "Carpentry, electrical/plumbing, mechanics, welding/factory, landscaping, farming",
    "subAreas": [
      {
        "id": "sub_carpentry_building",
        "label": "Carpentry, Construction, Framing & Accessibility Ramps",
        "signalId": "skill_construction_framing",
        "extraSignalIds": [
          "skill_carpentry_grabbars"
        ],
        "defaultMastery": "worked_it",
        "keywords": [
          "construction",
          "carpenter",
          "carpentry",
          "framing",
          "remodel",
          "drywall",
          "roofer",
          "roofing",
          "mason",
          "concrete",
          "deck",
          "general contractor",
          "handyman",
          "cabinet"
        ]
      },
      {
        "id": "sub_mep_appliance",
        "label": "Electrical, Plumbing, HVAC & Appliance Repair",
        "signalId": "skill_electrical_plumbing_hvac",
        "defaultMastery": "certified",
        "keywords": [
          "electrician",
          "electrical",
          "plumber",
          "plumbing",
          "pipefitter",
          "hvac",
          "furnace",
          "boiler",
          "air conditioning",
          "appliance repair",
          "lineman"
        ]
      },
      {
        "id": "sub_auto_diesel",
        "label": "Auto, Diesel, Small-Engine & Equipment Mechanics",
        "signalId": "skill_auto_brakes_battery",
        "defaultMastery": "worked_it",
        "keywords": [
          "mechanic",
          "automotive",
          "auto repair",
          "diesel",
          "brakes",
          "alternator",
          "small engine",
          "tractor repair",
          "body shop",
          "tire"
        ]
      },
      {
        "id": "sub_welding_mfg",
        "label": "Manufacturing, Machining, Welding & Fabrication",
        "signalId": "skill_welding_machining_mfg",
        "defaultMastery": "worked_it",
        "keywords": [
          "welder",
          "welding",
          "machinist",
          "cnc",
          "millwright",
          "tool and die",
          "fabrication",
          "factory",
          "manufacturing",
          "assembly",
          "plant operator",
          "industrial"
        ]
      },
      {
        "id": "sub_landscaping_grounds",
        "label": "Landscaping, Tree Work, Grounds & Snow Equipment",
        "signalId": "skill_landscaping_grading",
        "extraSignalIds": [
          "heavy_outdoor_lifting"
        ],
        "defaultMastery": "worked_it",
        "keywords": [
          "landscaping",
          "landscaper",
          "arborist",
          "tree work",
          "chainsaw",
          "grounds",
          "lawn",
          "irrigation",
          "grading",
          "snowplow",
          "snowblower",
          "excavation",
          "forestry"
        ]
      },
      {
        "id": "sub_farming_gardening",
        "label": "Farming, Gardening, Produce & Livestock Care",
        "signalId": "skill_farming_gardening_ag",
        "defaultMastery": "worked_it",
        "keywords": [
          "farmer",
          "farming",
          "dairy",
          "ranch",
          "livestock",
          "agriculture",
          "agronomy",
          "gardener",
          "gardening",
          "master gardener",
          "orchard",
          "homestead",
          "canning",
          "beekeeping"
        ]
      }
    ]
  },
  {
    "id": "dom_military_responders_transport",
    "icon": "🚒",
    "label": "Military, First Responders & Transport",
    "examples": "All military branches & specialties, fire/law enforcement, CDL/trucking, aviation",
    "subAreas": [
      {
        "id": "sub_military_service",
        "label": "Military & Veteran Service (All Branches & Specialties)",
        "signalId": "work_veteran_vso_bridge",
        "defaultMastery": "worked_it",
        "keywords": [
          "military",
          "veteran",
          "marine",
          "usmc",
          "army",
          "navy",
          "air force",
          "coast guard",
          "space force",
          "national guard",
          "reservist",
          "deployed",
          "mos",
          "afsc"
        ],
        "militaryBranches": [
          {
            "id": "mil_b_med",
            "label": "Medical, Corpsman, Medic & Behavioral Health",
            "signalId": "mil_medical_corpsman",
            "keywords": [
              "corpsman",
              "combat medic",
              "68w",
              "field med"
            ]
          },
          {
            "id": "mil_b_log",
            "label": "Logistics, Supply Chain, Motor-T & Quartermaster",
            "signalId": "mil_logistics_supply_fleet",
            "keywords": [
              "logistics",
              "supply",
              "motor-t",
              "motor transport",
              "quartermaster",
              "loadmaster",
              "embark"
            ]
          },
          {
            "id": "mil_b_avi",
            "label": "Aviation, Airframes, Marine & Heavy Maintenance",
            "signalId": "mil_aviation_mech_maint",
            "keywords": [
              "aviation mechanic",
              "airframe",
              "avionics",
              "ordnance",
              "aircraft maintenance",
              "hull tech",
              "machinist mate"
            ]
          },
          {
            "id": "mil_b_eng",
            "label": "Combat/Civil Engineering, Seabees, Power & Utilities",
            "signalId": "mil_engineering_utilities",
            "keywords": [
              "seabee",
              "combat engineer",
              "civil engineer corps",
              "prime beef",
              "red horse",
              "generator tech"
            ]
          },
          {
            "id": "mil_b_com",
            "label": "Comms, Signals, Cyber, Radio & Intelligence",
            "signalId": "shed_radio_comms_chief",
            "keywords": [
              "radio",
              "comms",
              "signal corps",
              "communications",
              "cyber",
              "cryptologic",
              "intel",
              "ham radio",
              "gmrs"
            ]
          },
          {
            "id": "mil_b_ldr",
            "label": "Combat Arms, Security, Instruction & Administration",
            "signalId": "mil_leadership_admin_combat",
            "keywords": [
              "infantry",
              "artillery",
              "armor",
              "mp",
              "security forces",
              "drill instructor",
              "gunnery",
              "first sergeant",
              "command",
              "yeoman",
              "adjutant"
            ]
          }
        ]
      },
      {
        "id": "sub_fire_le_cert",
        "label": "Fire, Rescue, Law Enforcement & Disaster Coordination",
        "signalId": "skill_fire_police_emergency_mgmt",
        "defaultMastery": "certified",
        "keywords": [
          "firefighter",
          "fire dept",
          "police",
          "sheriff",
          "deputy",
          "trooper",
          "law enforcement",
          "search and rescue",
          "cert",
          "emergency management",
          "dispatcher"
        ]
      },
      {
        "id": "sub_cdl_trucking",
        "label": "Commercial Driving (CDL), Trucking, Buses & Trailers",
        "signalId": "veh_cdl_heavy_driver",
        "extraSignalIds": [
          "veh_pickup_truck"
        ],
        "defaultMastery": "certified",
        "keywords": [
          "truck driver",
          "trucking",
          "cdl",
          "semi",
          "freight",
          "box truck",
          "school bus",
          "transit driver",
          "heavy trailer",
          "hauling",
          "mover",
          "delivery driver"
        ]
      },
      {
        "id": "sub_aviation_maritime",
        "label": "Aviation, Maritime, Rail & Fleet Operations",
        "signalId": "skill_aviation_maritime_rail",
        "defaultMastery": "certified",
        "keywords": [
          "pilot",
          "aviation",
          "air traffic",
          "flight attendant",
          "railroad",
          "locomotive",
          "maritime",
          "captain",
          "coast",
          "fleet manager"
        ]
      }
    ]
  },
  {
    "id": "dom_business_legal_finance",
    "icon": "💼",
    "label": "Business, Office, Legal & Finance",
    "examples": "Accounting/tax, HR/recruiting, benefits/insurance, legal/notary, small business/retail",
    "subAreas": [
      {
        "id": "sub_accounting_budget",
        "label": "Accounting, Bookkeeping, Tax Prep & Household Budgeting",
        "signalId": "work_vita_escrow_budget",
        "defaultMastery": "worked_it",
        "keywords": [
          "accountant",
          "accounting",
          "cpa",
          "bookkeeper",
          "bookkeeping",
          "tax",
          "auditor",
          "finance",
          "banker",
          "banking",
          "credit union",
          "financial planner",
          "budget",
          "payroll"
        ]
      },
      {
        "id": "sub_hr_recruiting",
        "label": "HR, Recruiting, Resume Review & Job-Search Coaching",
        "signalId": "work_recruiter_resume_coach",
        "extraSignalIds": [
          "work_layoff_referral"
        ],
        "defaultMastery": "worked_it",
        "keywords": [
          "recruiter",
          "recruiting",
          "human resources",
          "hr",
          "hiring manager",
          "talent acquisition",
          "career coach",
          "resume",
          "staffing",
          "interview"
        ]
      },
      {
        "id": "sub_claims_benefits",
        "label": "Insurance, Medical Billing, VA/Public Benefits & Forms",
        "signalId": "work_claims_benefits_nav",
        "extraSignalIds": [
          "work_501r_charity_care"
        ],
        "defaultMastery": "worked_it",
        "keywords": [
          "claims",
          "rvsr",
          "rater",
          "vso",
          "benefits",
          "insurance",
          "underwriter",
          "adjuster",
          "medicare",
          "medicaid",
          "social security",
          "medical billing",
          "coding"
        ]
      },
      {
        "id": "sub_legal_notary_housing",
        "label": "Legal, Notary, Real Estate & Housing Navigation",
        "signalId": "work_notary_legal_aid",
        "defaultMastery": "certified",
        "keywords": [
          "attorney",
          "lawyer",
          "paralegal",
          "legal",
          "notary",
          "real estate",
          "realtor",
          "title",
          "escrow",
          "mortgage",
          "property manager",
          "housing"
        ]
      },
      {
        "id": "sub_small_biz_office",
        "label": "Small Business, Retail, Hospitality & Office Operations",
        "signalId": "skill_small_biz_admin_ops",
        "defaultMastery": "worked_it",
        "keywords": [
          "small business",
          "business owner",
          "entrepreneur",
          "retail",
          "store manager",
          "customer service",
          "sales",
          "office manager",
          "executive assistant",
          "administrative",
          "receptionist",
          "operations",
          "project manager",
          "purchasing"
        ]
      }
    ]
  },
  {
    "id": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Home, Teaching, Hospitality & Youth",
    "examples": "Parenting/homemaking, teaching/tutoring, youth sports, cooking/baking, hosting",
    "subAreas": [
      {
        "id": "sub_homemaking_parenting",
        "label": "Raising Kids, Homemaking & Household Organization",
        "signalId": "skill_parenting_homemaking",
        "defaultMastery": "personal",
        "keywords": [
          "stay at home",
          "stay-at-home",
          "homemaker",
          "homemaking",
          "mom",
          "dad",
          "parenting",
          "foster parent",
          "adoption",
          "homeschool",
          "declutter",
          "home organization"
        ]
      },
      {
        "id": "sub_teaching_tutoring",
        "label": "Teaching, Tutoring, Reading, Special Ed (IEP) & ESL",
        "signalId": "work_tutor_iep_sped",
        "defaultMastery": "certified",
        "keywords": [
          "teacher",
          "teaching",
          "educator",
          "principal",
          "professor",
          "tutor",
          "tutoring",
          "reading specialist",
          "special ed",
          "iep",
          "paraprofessional",
          "esl",
          "librarian"
        ]
      },
      {
        "id": "sub_youth_sports",
        "label": "Youth Mentoring, Childcare & Youth Sports Coaching",
        "signalId": "skill_youth_mentoring_sports",
        "extraSignalIds": [
          "kid_friendly_serve"
        ],
        "defaultMastery": "personal",
        "keywords": [
          "youth",
          "childcare",
          "daycare",
          "preschool",
          "sunday school",
          "scouts",
          "4-h",
          "baseball coach",
          "soccer coach",
          "basketball coach",
          "hockey coach",
          "youth coach",
          "camp counselor"
        ]
      },
      {
        "id": "sub_cooking_food",
        "label": "Cooking, Baking, Food Service & Allergy-Safe Meals",
        "signalId": "kitchen_batch_meals",
        "extraSignalIds": [
          "kitchen_allergy_safe"
        ],
        "defaultMastery": "personal",
        "keywords": [
          "cook",
          "cooking",
          "chef",
          "baker",
          "baking",
          "catering",
          "restaurant",
          "barista",
          "food service",
          "cafeteria",
          "butcher",
          "meal prep",
          "soup"
        ]
      },
      {
        "id": "sub_hosting_welcome",
        "label": "Event Hosting, Welcoming Guests & Community Dinners",
        "signalId": "table_shared_host",
        "extraSignalIds": [
          "face_to_face_visits"
        ],
        "defaultMastery": "personal",
        "keywords": [
          "event planner",
          "hospitality",
          "welcoming",
          "greeter",
          "dinner host",
          "wedding coordinator",
          "community organizer",
          "volunteer coordinator"
        ]
      }
    ]
  },
  {
    "id": "dom_tech_engineering_science",
    "icon": "💻",
    "label": "Tech, Engineering & Science",
    "examples": "Phone/computer & scam help, software/IT/Wi-Fi, engineering/architecture, sciences",
    "subAreas": [
      {
        "id": "sub_everyday_tech_scam",
        "label": "Everyday Phone/Computer Help & Senior Scam Protection",
        "signalId": "work_scam_portal_tech",
        "defaultMastery": "personal",
        "keywords": [
          "tech help",
          "help desk",
          "iphone help",
          "computer setup",
          "printer",
          "scam",
          "fraud prevention",
          "geek squad",
          "digital literacy"
        ]
      },
      {
        "id": "sub_software_it_net",
        "label": "Software, Web, Data, Wi-Fi Networking & Cybersecurity",
        "signalId": "skill_software_it_networking",
        "defaultMastery": "worked_it",
        "keywords": [
          "software",
          "developer",
          "programmer",
          "web",
          "data analyst",
          "it",
          "sysadmin",
          "network",
          "wi-fi",
          "cybersecurity",
          "cloud",
          "database",
          "qa"
        ]
      },
      {
        "id": "sub_engineering_arch",
        "label": "Civil, Mechanical or Electrical Engineering & Architecture",
        "signalId": "skill_engineering_architecture",
        "defaultMastery": "certified",
        "keywords": [
          "civil engineer",
          "mechanical engineer",
          "electrical engineer",
          "industrial engineer",
          "structural engineer",
          "architect",
          "architecture",
          "drafting",
          "cad",
          "surveyor",
          "urban planner"
        ]
      },
      {
        "id": "sub_science_env",
        "label": "Lab Sciences, Water/Soil Testing & Environmental Work",
        "signalId": "skill_science_lab_environment",
        "defaultMastery": "worked_it",
        "keywords": [
          "scientist",
          "chemist",
          "biologist",
          "lab tech",
          "laboratory",
          "water quality",
          "environmental",
          "geologist",
          "conservation",
          "meteorology"
        ]
      }
    ]
  },
  {
    "id": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Music, Media, Languages & Crafts",
    "examples": "ASL & spoken languages, music/choir, video/sound/photo, writing/design, sewing/woodwork",
    "subAreas": [
      {
        "id": "sub_languages_asl",
        "label": "Sign Language (ASL) & Spoken-Language Interpreting",
        "signalId": "lang_asl_interpreter",
        "defaultMastery": "certified",
        "keywords": [
          "asl",
          "sign language",
          "deaf",
          "interpreter",
          "interpreting",
          "translator",
          "translation",
          "bilingual",
          "spanish",
          "hmong",
          "somali",
          "korean",
          "arabic",
          "mandarin",
          "ukrainian"
        ]
      },
      {
        "id": "sub_music_worship",
        "label": "Vocal & Instrumental Music, Piano, Guitar & Choir",
        "signalId": "skill_music_vocal_worship",
        "defaultMastery": "personal",
        "keywords": [
          "music",
          "musician",
          "piano",
          "pianist",
          "organist",
          "guitar",
          "violin",
          "drums",
          "choir",
          "vocal",
          "singer",
          "worship",
          "band director",
          "song"
        ]
      },
      {
        "id": "sub_video_sound_photo",
        "label": "Sound Desk, Livestream, Video Editing & Photography",
        "signalId": "skill_video_audio_media",
        "defaultMastery": "worked_it",
        "keywords": [
          "video",
          "editor",
          "editing",
          "filmmaker",
          "videographer",
          "photographer",
          "photography",
          "sound desk",
          "audio engineer",
          "av",
          "livestream",
          "broadcast",
          "lighting"
        ]
      },
      {
        "id": "sub_writing_design",
        "label": "Writing, Editing, Graphic Design & Communications",
        "signalId": "skill_writing_design_comms",
        "defaultMastery": "worked_it",
        "keywords": [
          "writer",
          "writing",
          "editor",
          "journalist",
          "copywriter",
          "graphic design",
          "designer",
          "illustrator",
          "marketing",
          "public relations",
          "communications"
        ]
      },
      {
        "id": "sub_sewing_wood_crafts",
        "label": "Sewing, Quilting, Alterations, Woodworking & Crafts",
        "signalId": "skill_sewing_woodwork_crafts",
        "defaultMastery": "personal",
        "keywords": [
          "sewing",
          "seamstress",
          "tailor",
          "quilting",
          "quilter",
          "knitting",
          "crochet",
          "alterations",
          "upholstery",
          "woodworking",
          "woodworker",
          "furniture",
          "pottery",
          "crafts"
        ]
      }
    ]
  }
];
export const WHOLE_LIFE_CHAPTERS = [
  {
    "id": "sub_nursing_medical",
    "domainId": "dom_health_care",
    "icon": "🩺",
    "label": "Nursing, Medical, Dental & Pharmacy",
    "defaultMastery": "certified",
    "keywords": [
      "nurse",
      "rn",
      "lpn",
      "cna",
      "doctor",
      "physician",
      "md",
      "pa-c",
      "np",
      "dentist",
      "dental",
      "hygienist",
      "pharmacist",
      "pharmacy",
      "physical therapist",
      "pt",
      "occupational therapist",
      "clinic",
      "pediatric",
      "icu",
      "surgical",
      "hospital"
    ],
    "signalIds": [
      "work_rn_72h_discharge"
    ]
  },
  {
    "id": "sub_ems_first_aid",
    "domainId": "dom_health_care",
    "icon": "🩺",
    "label": "EMS, Paramedic, First Aid & Calm Urgent Response",
    "defaultMastery": "certified",
    "keywords": [
      "emt",
      "paramedic",
      "ems",
      "first aid",
      "cpr",
      "lifeguard",
      "ski patrol",
      "triage",
      "ambulance"
    ],
    "signalIds": [
      "skill_ems_first_aid_response"
    ]
  },
  {
    "id": "sub_counseling_social",
    "domainId": "dom_health_care",
    "icon": "🩺",
    "label": "Counseling, Social Work & Recovery Support",
    "defaultMastery": "certified",
    "keywords": [
      "counselor",
      "therapist",
      "social worker",
      "msw",
      "psychologist",
      "chaplain",
      "case manager",
      "recovery coach",
      "mental health"
    ],
    "signalIds": [
      "skill_counseling_social_recovery"
    ]
  },
  {
    "id": "sub_fitness_wellness",
    "domainId": "dom_health_care",
    "icon": "🩺",
    "label": "Fitness, Strength, Nutrition & Healthy-Habit Coaching",
    "defaultMastery": "certified",
    "keywords": [
      "fitness",
      "personal trainer",
      "strength",
      "conditioning",
      "gym",
      "workout",
      "wellness",
      "dietitian",
      "nutrition",
      "pilates",
      "crossfit",
      "track coach",
      "athletic trainer"
    ],
    "signalIds": [
      "coach_fitness_strength",
      "coach_workout_walk_buddy",
      "coach_meal_prep_habits"
    ]
  },
  {
    "id": "sub_family_elder_care",
    "domainId": "dom_health_care",
    "icon": "🩺",
    "label": "Elder, Memory-Care, Disability & Respite Caregiving",
    "defaultMastery": "personal",
    "keywords": [
      "caregiver",
      "home health",
      "hospice",
      "dementia",
      "alzheimer",
      "respite",
      "direct support",
      "disability care",
      "elder care"
    ],
    "signalIds": [
      "skill_elder_special_needs_care",
      "work_501r_charity_care"
    ]
  },
  {
    "id": "sub_carpentry_building",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Carpentry, Construction, Framing & Accessibility Ramps",
    "defaultMastery": "worked_it",
    "keywords": [
      "construction",
      "carpenter",
      "carpentry",
      "framing",
      "remodel",
      "drywall",
      "roofer",
      "roofing",
      "mason",
      "concrete",
      "deck",
      "general contractor",
      "handyman",
      "cabinet"
    ],
    "signalIds": [
      "skill_construction_framing",
      "skill_carpentry_grabbars"
    ]
  },
  {
    "id": "sub_mep_appliance",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Electrical, Plumbing, HVAC & Appliance Repair",
    "defaultMastery": "certified",
    "keywords": [
      "electrician",
      "electrical",
      "plumber",
      "plumbing",
      "pipefitter",
      "hvac",
      "furnace",
      "boiler",
      "air conditioning",
      "appliance repair",
      "lineman"
    ],
    "signalIds": [
      "skill_electrical_plumbing_hvac"
    ]
  },
  {
    "id": "sub_auto_diesel",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Auto, Diesel, Small-Engine & Equipment Mechanics",
    "defaultMastery": "worked_it",
    "keywords": [
      "mechanic",
      "automotive",
      "auto repair",
      "diesel",
      "brakes",
      "alternator",
      "small engine",
      "tractor repair",
      "body shop",
      "tire"
    ],
    "signalIds": [
      "skill_auto_brakes_battery"
    ]
  },
  {
    "id": "sub_welding_mfg",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Manufacturing, Machining, Welding & Fabrication",
    "defaultMastery": "worked_it",
    "keywords": [
      "welder",
      "welding",
      "machinist",
      "cnc",
      "millwright",
      "tool and die",
      "fabrication",
      "factory",
      "manufacturing",
      "assembly",
      "plant operator",
      "industrial"
    ],
    "signalIds": [
      "skill_welding_machining_mfg"
    ]
  },
  {
    "id": "sub_landscaping_grounds",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Landscaping, Tree Work, Grounds & Snow Equipment",
    "defaultMastery": "worked_it",
    "keywords": [
      "landscaping",
      "landscaper",
      "arborist",
      "tree work",
      "chainsaw",
      "grounds",
      "lawn",
      "irrigation",
      "grading",
      "snowplow",
      "snowblower",
      "excavation",
      "forestry"
    ],
    "signalIds": [
      "skill_landscaping_grading",
      "heavy_outdoor_lifting"
    ]
  },
  {
    "id": "sub_farming_gardening",
    "domainId": "dom_trades_outdoors",
    "icon": "🔨",
    "label": "Farming, Gardening, Produce & Livestock Care",
    "defaultMastery": "worked_it",
    "keywords": [
      "farmer",
      "farming",
      "dairy",
      "ranch",
      "livestock",
      "agriculture",
      "agronomy",
      "gardener",
      "gardening",
      "master gardener",
      "orchard",
      "homestead",
      "canning",
      "beekeeping"
    ],
    "signalIds": [
      "skill_farming_gardening_ag"
    ]
  },
  {
    "id": "sub_military_service",
    "domainId": "dom_military_responders_transport",
    "icon": "🚒",
    "label": "Military & Veteran Service (All Branches & Specialties)",
    "defaultMastery": "worked_it",
    "keywords": [
      "military",
      "veteran",
      "marine",
      "usmc",
      "army",
      "navy",
      "air force",
      "coast guard",
      "space force",
      "national guard",
      "reservist",
      "deployed",
      "mos",
      "afsc"
    ],
    "signalIds": [
      "work_veteran_vso_bridge"
    ]
  },
  {
    "id": "sub_fire_le_cert",
    "domainId": "dom_military_responders_transport",
    "icon": "🚒",
    "label": "Fire, Rescue, Law Enforcement & Disaster Coordination",
    "defaultMastery": "certified",
    "keywords": [
      "firefighter",
      "fire dept",
      "police",
      "sheriff",
      "deputy",
      "trooper",
      "law enforcement",
      "search and rescue",
      "cert",
      "emergency management",
      "dispatcher"
    ],
    "signalIds": [
      "skill_fire_police_emergency_mgmt"
    ]
  },
  {
    "id": "sub_cdl_trucking",
    "domainId": "dom_military_responders_transport",
    "icon": "🚒",
    "label": "Commercial Driving (CDL), Trucking, Buses & Trailers",
    "defaultMastery": "certified",
    "keywords": [
      "truck driver",
      "trucking",
      "cdl",
      "semi",
      "freight",
      "box truck",
      "school bus",
      "transit driver",
      "heavy trailer",
      "hauling",
      "mover",
      "delivery driver"
    ],
    "signalIds": [
      "veh_cdl_heavy_driver",
      "veh_pickup_truck"
    ]
  },
  {
    "id": "sub_aviation_maritime",
    "domainId": "dom_military_responders_transport",
    "icon": "🚒",
    "label": "Aviation, Maritime, Rail & Fleet Operations",
    "defaultMastery": "certified",
    "keywords": [
      "pilot",
      "aviation",
      "air traffic",
      "flight attendant",
      "railroad",
      "locomotive",
      "maritime",
      "captain",
      "coast",
      "fleet manager"
    ],
    "signalIds": [
      "skill_aviation_maritime_rail"
    ]
  },
  {
    "id": "sub_accounting_budget",
    "domainId": "dom_business_legal_finance",
    "icon": "💼",
    "label": "Accounting, Bookkeeping, Tax Prep & Household Budgeting",
    "defaultMastery": "worked_it",
    "keywords": [
      "accountant",
      "accounting",
      "cpa",
      "bookkeeper",
      "bookkeeping",
      "tax",
      "auditor",
      "finance",
      "banker",
      "banking",
      "credit union",
      "financial planner",
      "budget",
      "payroll"
    ],
    "signalIds": [
      "work_vita_escrow_budget"
    ]
  },
  {
    "id": "sub_hr_recruiting",
    "domainId": "dom_business_legal_finance",
    "icon": "💼",
    "label": "HR, Recruiting, Resume Review & Job-Search Coaching",
    "defaultMastery": "worked_it",
    "keywords": [
      "recruiter",
      "recruiting",
      "human resources",
      "hr",
      "hiring manager",
      "talent acquisition",
      "career coach",
      "resume",
      "staffing",
      "interview"
    ],
    "signalIds": [
      "work_recruiter_resume_coach",
      "work_layoff_referral"
    ]
  },
  {
    "id": "sub_claims_benefits",
    "domainId": "dom_business_legal_finance",
    "icon": "💼",
    "label": "Insurance, Medical Billing, VA/Public Benefits & Forms",
    "defaultMastery": "worked_it",
    "keywords": [
      "claims",
      "rvsr",
      "rater",
      "vso",
      "benefits",
      "insurance",
      "underwriter",
      "adjuster",
      "medicare",
      "medicaid",
      "social security",
      "medical billing",
      "coding"
    ],
    "signalIds": [
      "work_claims_benefits_nav",
      "work_501r_charity_care"
    ]
  },
  {
    "id": "sub_legal_notary_housing",
    "domainId": "dom_business_legal_finance",
    "icon": "💼",
    "label": "Legal, Notary, Real Estate & Housing Navigation",
    "defaultMastery": "certified",
    "keywords": [
      "attorney",
      "lawyer",
      "paralegal",
      "legal",
      "notary",
      "real estate",
      "realtor",
      "title",
      "escrow",
      "mortgage",
      "property manager",
      "housing"
    ],
    "signalIds": [
      "work_notary_legal_aid"
    ]
  },
  {
    "id": "sub_small_biz_office",
    "domainId": "dom_business_legal_finance",
    "icon": "💼",
    "label": "Small Business, Retail, Hospitality & Office Operations",
    "defaultMastery": "worked_it",
    "keywords": [
      "small business",
      "business owner",
      "entrepreneur",
      "retail",
      "store manager",
      "customer service",
      "sales",
      "office manager",
      "executive assistant",
      "administrative",
      "receptionist",
      "operations",
      "project manager",
      "purchasing"
    ],
    "signalIds": [
      "skill_small_biz_admin_ops"
    ]
  },
  {
    "id": "sub_homemaking_parenting",
    "domainId": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Raising Kids, Homemaking & Household Organization",
    "defaultMastery": "personal",
    "keywords": [
      "stay at home",
      "stay-at-home",
      "homemaker",
      "homemaking",
      "mom",
      "dad",
      "parenting",
      "foster parent",
      "adoption",
      "homeschool",
      "declutter",
      "home organization"
    ],
    "signalIds": [
      "skill_parenting_homemaking"
    ]
  },
  {
    "id": "sub_teaching_tutoring",
    "domainId": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Teaching, Tutoring, Reading, Special Ed (IEP) & ESL",
    "defaultMastery": "certified",
    "keywords": [
      "teacher",
      "teaching",
      "educator",
      "principal",
      "professor",
      "tutor",
      "tutoring",
      "reading specialist",
      "special ed",
      "iep",
      "paraprofessional",
      "esl",
      "librarian"
    ],
    "signalIds": [
      "work_tutor_iep_sped"
    ]
  },
  {
    "id": "sub_youth_sports",
    "domainId": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Youth Mentoring, Childcare & Youth Sports Coaching",
    "defaultMastery": "personal",
    "keywords": [
      "youth",
      "childcare",
      "daycare",
      "preschool",
      "sunday school",
      "scouts",
      "4-h",
      "baseball coach",
      "soccer coach",
      "basketball coach",
      "hockey coach",
      "youth coach",
      "camp counselor"
    ],
    "signalIds": [
      "skill_youth_mentoring_sports",
      "kid_friendly_serve"
    ]
  },
  {
    "id": "sub_cooking_food",
    "domainId": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Cooking, Baking, Food Service & Allergy-Safe Meals",
    "defaultMastery": "personal",
    "keywords": [
      "cook",
      "cooking",
      "chef",
      "baker",
      "baking",
      "catering",
      "restaurant",
      "barista",
      "food service",
      "cafeteria",
      "butcher",
      "meal prep",
      "soup"
    ],
    "signalIds": [
      "kitchen_batch_meals",
      "kitchen_allergy_safe"
    ]
  },
  {
    "id": "sub_hosting_welcome",
    "domainId": "dom_home_teaching_hospitality",
    "icon": "📚",
    "label": "Event Hosting, Welcoming Guests & Community Dinners",
    "defaultMastery": "personal",
    "keywords": [
      "event planner",
      "hospitality",
      "welcoming",
      "greeter",
      "dinner host",
      "wedding coordinator",
      "community organizer",
      "volunteer coordinator"
    ],
    "signalIds": [
      "table_shared_host",
      "face_to_face_visits"
    ]
  },
  {
    "id": "sub_everyday_tech_scam",
    "domainId": "dom_tech_engineering_science",
    "icon": "💻",
    "label": "Everyday Phone/Computer Help & Senior Scam Protection",
    "defaultMastery": "personal",
    "keywords": [
      "tech help",
      "help desk",
      "iphone help",
      "computer setup",
      "printer",
      "scam",
      "fraud prevention",
      "geek squad",
      "digital literacy"
    ],
    "signalIds": [
      "work_scam_portal_tech"
    ]
  },
  {
    "id": "sub_software_it_net",
    "domainId": "dom_tech_engineering_science",
    "icon": "💻",
    "label": "Software, Web, Data, Wi-Fi Networking & Cybersecurity",
    "defaultMastery": "worked_it",
    "keywords": [
      "software",
      "developer",
      "programmer",
      "web",
      "data analyst",
      "it",
      "sysadmin",
      "network",
      "wi-fi",
      "cybersecurity",
      "cloud",
      "database",
      "qa"
    ],
    "signalIds": [
      "skill_software_it_networking"
    ]
  },
  {
    "id": "sub_engineering_arch",
    "domainId": "dom_tech_engineering_science",
    "icon": "💻",
    "label": "Civil, Mechanical or Electrical Engineering & Architecture",
    "defaultMastery": "certified",
    "keywords": [
      "civil engineer",
      "mechanical engineer",
      "electrical engineer",
      "industrial engineer",
      "structural engineer",
      "architect",
      "architecture",
      "drafting",
      "cad",
      "surveyor",
      "urban planner"
    ],
    "signalIds": [
      "skill_engineering_architecture"
    ]
  },
  {
    "id": "sub_science_env",
    "domainId": "dom_tech_engineering_science",
    "icon": "💻",
    "label": "Lab Sciences, Water/Soil Testing & Environmental Work",
    "defaultMastery": "worked_it",
    "keywords": [
      "scientist",
      "chemist",
      "biologist",
      "lab tech",
      "laboratory",
      "water quality",
      "environmental",
      "geologist",
      "conservation",
      "meteorology"
    ],
    "signalIds": [
      "skill_science_lab_environment"
    ]
  },
  {
    "id": "sub_languages_asl",
    "domainId": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Sign Language (ASL) & Spoken-Language Interpreting",
    "defaultMastery": "certified",
    "keywords": [
      "asl",
      "sign language",
      "deaf",
      "interpreter",
      "interpreting",
      "translator",
      "translation",
      "bilingual",
      "spanish",
      "hmong",
      "somali",
      "korean",
      "arabic",
      "mandarin",
      "ukrainian"
    ],
    "signalIds": [
      "lang_asl_interpreter"
    ]
  },
  {
    "id": "sub_music_worship",
    "domainId": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Vocal & Instrumental Music, Piano, Guitar & Choir",
    "defaultMastery": "personal",
    "keywords": [
      "music",
      "musician",
      "piano",
      "pianist",
      "organist",
      "guitar",
      "violin",
      "drums",
      "choir",
      "vocal",
      "singer",
      "worship",
      "band director",
      "song"
    ],
    "signalIds": [
      "skill_music_vocal_worship"
    ]
  },
  {
    "id": "sub_video_sound_photo",
    "domainId": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Sound Desk, Livestream, Video Editing & Photography",
    "defaultMastery": "worked_it",
    "keywords": [
      "video",
      "editor",
      "editing",
      "filmmaker",
      "videographer",
      "photographer",
      "photography",
      "sound desk",
      "audio engineer",
      "av",
      "livestream",
      "broadcast",
      "lighting"
    ],
    "signalIds": [
      "skill_video_audio_media"
    ]
  },
  {
    "id": "sub_writing_design",
    "domainId": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Writing, Editing, Graphic Design & Communications",
    "defaultMastery": "worked_it",
    "keywords": [
      "writer",
      "writing",
      "editor",
      "journalist",
      "copywriter",
      "graphic design",
      "designer",
      "illustrator",
      "marketing",
      "public relations",
      "communications"
    ],
    "signalIds": [
      "skill_writing_design_comms"
    ]
  },
  {
    "id": "sub_sewing_wood_crafts",
    "domainId": "dom_arts_media_languages_crafts",
    "icon": "🎨",
    "label": "Sewing, Quilting, Alterations, Woodworking & Crafts",
    "defaultMastery": "personal",
    "keywords": [
      "sewing",
      "seamstress",
      "tailor",
      "quilting",
      "quilter",
      "knitting",
      "crochet",
      "alterations",
      "upholstery",
      "woodworking",
      "woodworker",
      "furniture",
      "pottery",
      "crafts"
    ],
    "signalIds": [
      "skill_sewing_woodwork_crafts"
    ]
  }
];

export function unfoldWholeLifeStory(rawText = "", taxonomy = null) {
  const text = String(rawText || "").toLowerCase();
  if (!text.trim()) return { matchedDomains: [], matchedChapters: [], unpackedSignals: [] };
  const hasCertWord = /\b(certified|licensed|credential|accredited|interpreter|rn|lpn|md|cpa|cdl|notary|emt|paramedic|pe|trainer|specialist)\b/i.test(text);
  const sigMap = new Map((taxonomy?.signals || []).map(s => [s.id, s]));
  const matchedDomains = [];
  const matchedChapters = [];
  const unpackedById = new Map();

  const addSig = (sid, domainLabel, defaultMastery) => {
    if (!sid || unpackedById.has(sid)) return;
    const s = sigMap.get(sid);
    const mastery = (defaultMastery === "certified" && hasCertWord) ? "certified" : (defaultMastery === "certified" ? "worked_it" : defaultMastery);
    unpackedById.set(sid, {
      signalId: sid,
      title: s?.title || s?.label || sid,
      chapterLabel: domainLabel,
      mastery: hasCertWord && defaultMastery === "certified" ? "certified" : mastery,
      energy: "love"
    });
  };

  for (const dom of UNIVERSAL_LIFE_DOMAINS) {
    let domHit = false;
    for (const sub of dom.subAreas) {
      const subHit = sub.keywords.some(kw => text.includes(kw));
      let milBranchHit = false;
      if (Array.isArray(sub.militaryBranches)) {
        for (const mb of sub.militaryBranches) {
          if (mb.keywords.some(kw => text.includes(kw))) {
            milBranchHit = true;
            addSig(mb.signalId, dom.label, "worked_it");
          }
        }
      }
      if (subHit || milBranchHit) {
        domHit = true;
        matchedChapters.push({ id: sub.id, label: sub.label, domainId: dom.id });
        const certMatch = sub.defaultMastery === "certified" && (hasCertWord || /\b(rn|nurse|cpa|cdl|emt|paramedic|notary|attorney|electrician|plumber|interpreter)\b/i.test(text));
        addSig(sub.signalId, dom.label, certMatch ? "certified" : sub.defaultMastery);
        if (certMatch && unpackedById.has(sub.signalId)) unpackedById.get(sub.signalId).mastery = "certified";
        for (const ex of (sub.extraSignalIds || [])) addSig(ex, dom.label, "personal");
      }
    }
    if (domHit) matchedDomains.push({ id: dom.id, label: dom.label, icon: dom.icon });
  }
  return { matchedDomains, matchedChapters, unpackedSignals: [...unpackedById.values()] };
}
