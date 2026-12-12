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
// v22.1.1: Whole-Life Multi-Career, Military & Side-Certification Unpacker
export const WHOLE_LIFE_CHAPTERS = [
  {
    "id": "chap_military_comms",
    "icon": "🎖️",
    "label": "Military, Veteran & Radio Comms",
    "defaultMastery": "worked_it",
    "keywords": [
      "marine",
      "usmc",
      "army",
      "navy",
      "air force",
      "coast guard",
      "national guard",
      "veteran",
      "military",
      "radio",
      "comms",
      "ham radio",
      "gmrs",
      "signal"
    ],
    "signalIds": [
      "work_veteran_vso_bridge",
      "shed_radio_comms_chief",
      "shed_generator"
    ]
  },
  {
    "id": "chap_recruiting_hr",
    "icon": "🤝",
    "label": "Recruiting, Hiring & Career Coaching",
    "defaultMastery": "worked_it",
    "keywords": [
      "recruiter",
      "recruiting",
      "talent",
      "hiring",
      "hr",
      "human resources",
      "resume",
      "headhunter",
      "interview"
    ],
    "signalIds": [
      "work_recruiter_resume_coach",
      "work_layoff_referral",
      "work_fair_chance_shadow"
    ]
  },
  {
    "id": "chap_finance_claims",
    "icon": "📊",
    "label": "Finance, Accounting & Claims / Benefits",
    "defaultMastery": "worked_it",
    "keywords": [
      "finance",
      "accounting",
      "accountant",
      "cpa",
      "bookkeeper",
      "claims",
      "rvsr",
      "rater",
      "benefits",
      "va claims",
      "budget",
      "tax",
      "audit",
      "escrow"
    ],
    "signalIds": [
      "work_claims_benefits_nav",
      "work_vita_escrow_budget",
      "work_501r_charity_care"
    ]
  },
  {
    "id": "chap_fitness_wellness",
    "icon": "💪",
    "label": "Fitness, Strength & Wellness Coaching",
    "defaultMastery": "certified",
    "keywords": [
      "fitness",
      "personal trainer",
      "strength",
      "coach",
      "gym",
      "lifting",
      "workout",
      "wellness",
      "nutrition",
      "athletic",
      "conditioning"
    ],
    "signalIds": [
      "coach_fitness_strength",
      "coach_workout_walk_buddy",
      "coach_meal_prep_habits"
    ]
  },
  {
    "id": "chap_asl_interpreting",
    "icon": "🤟",
    "label": "ASL & Language Interpreting",
    "defaultMastery": "certified",
    "keywords": [
      "asl",
      "sign language",
      "deaf",
      "interpreter",
      "interpreting",
      "bilingual",
      "translator"
    ],
    "signalIds": [
      "lang_asl_interpreter",
      "face_to_face_visits"
    ]
  },
  {
    "id": "chap_video_media",
    "icon": "🎬",
    "label": "Video Editing, Audio & Media",
    "defaultMastery": "worked_it",
    "keywords": [
      "video",
      "editor",
      "editing",
      "filmmaker",
      "camera",
      "audio",
      "sound desk",
      "media",
      "podcast",
      "production",
      "photography"
    ],
    "signalIds": [
      "skill_video_audio_media",
      "work_scam_portal_tech"
    ]
  },
  {
    "id": "chap_construction_trades",
    "icon": "🔨",
    "label": "Construction, Carpentry & Skilled Trades",
    "defaultMastery": "worked_it",
    "keywords": [
      "construction",
      "carpenter",
      "carpentry",
      "framing",
      "remodel",
      "roofer",
      "plumber",
      "plumbing",
      "electrician",
      "electrical",
      "hvac",
      "contractor",
      "handyman",
      "welder"
    ],
    "signalIds": [
      "skill_construction_framing",
      "skill_carpentry_grabbars",
      "place_garage_workshop"
    ]
  },
  {
    "id": "chap_landscaping_outdoor",
    "icon": "🌲",
    "label": "Landscaping, Grounds & Snow / Storm Gear",
    "defaultMastery": "worked_it",
    "keywords": [
      "landscaping",
      "landscaper",
      "grounds",
      "lawn",
      "tree",
      "chainsaw",
      "grading",
      "snowblower",
      "plow",
      "yard",
      "forestry",
      "farm"
    ],
    "signalIds": [
      "skill_landscaping_grading",
      "heavy_outdoor_lifting",
      "shed_generator"
    ]
  },
  {
    "id": "chap_cdl_driving",
    "icon": "🚛",
    "label": "CDL, Truck Driving & Heavy Hauling",
    "defaultMastery": "worked_it",
    "keywords": [
      "truck driver",
      "trucking",
      "cdl",
      "freight",
      "trailer",
      "hauling",
      "delivery driver",
      "bus driver",
      "pickup truck",
      "logistics"
    ],
    "signalIds": [
      "veh_cdl_heavy_driver",
      "veh_pickup_truck",
      "escort_sedation_ride"
    ]
  },
  {
    "id": "chap_healthcare_ems",
    "icon": "🩺",
    "label": "Nursing, Medical, EMS & Caregiving",
    "defaultMastery": "certified",
    "keywords": [
      "nurse",
      "rn",
      "lpn",
      "cna",
      "doctor",
      "emt",
      "paramedic",
      "medic",
      "clinic",
      "hospital",
      "physical therapy",
      "healthcare",
      "pharmacist"
    ],
    "signalIds": [
      "work_rn_72h_discharge",
      "work_501r_charity_care",
      "escort_sedation_ride"
    ]
  },
  {
    "id": "chap_auto_mechanical",
    "icon": "🔧",
    "label": "Auto Repair, Engines & Diagnostics",
    "defaultMastery": "worked_it",
    "keywords": [
      "mechanic",
      "automotive",
      "brakes",
      "alternator",
      "small engine",
      "diesel",
      "car repair",
      "shop"
    ],
    "signalIds": [
      "skill_auto_brakes_battery",
      "veh_pickup_truck"
    ]
  },
  {
    "id": "chap_teaching_youth",
    "icon": "📚",
    "label": "Teaching, Tutoring & Youth Coaching",
    "defaultMastery": "worked_it",
    "keywords": [
      "teacher",
      "teaching",
      "tutor",
      "professor",
      "coach",
      "youth",
      "baseball",
      "lacrosse",
      "special ed",
      "iep",
      "mentor",
      "instructor"
    ],
    "signalIds": [
      "work_tutor_iep_sped",
      "kid_friendly_serve",
      "table_wait_together_pact"
    ]
  },
  {
    "id": "chap_tech_cyber",
    "icon": "💻",
    "label": "IT, Software & Senior Scam Protection",
    "defaultMastery": "worked_it",
    "keywords": [
      "software",
      "developer",
      "engineer",
      "it support",
      "cyber",
      "tech",
      "computer",
      "network",
      "wi-fi"
    ],
    "signalIds": [
      "work_scam_portal_tech",
      "skill_video_audio_media"
    ]
  },
  {
    "id": "chap_legal_notary",
    "icon": "⚖️",
    "label": "Legal, Notary, Real Estate & Housing",
    "defaultMastery": "certified",
    "keywords": [
      "notary",
      "attorney",
      "lawyer",
      "paralegal",
      "real estate",
      "realtor",
      "title",
      "mortgage",
      "housing"
    ],
    "signalIds": [
      "work_notary_legal_aid",
      "work_vita_escrow_budget"
    ]
  },
  {
    "id": "chap_cooking_hospitality",
    "icon": "🍲",
    "label": "Cooking, Baking & Table Hospitality",
    "defaultMastery": "personal",
    "keywords": [
      "cook",
      "chef",
      "baker",
      "baking",
      "kitchen",
      "catering",
      "restaurant",
      "hosting",
      "meals",
      "hospitality",
      "food"
    ],
    "signalIds": [
      "kitchen_batch_meals",
      "kitchen_allergy_safe",
      "table_shared_host",
      "coach_meal_prep_habits"
    ]
  }
];

export function unfoldWholeLifeStory(rawText = "", taxonomy = null) {
  const text = String(rawText || "").toLowerCase();
  if (!text.trim()) return { matchedChapters: [], unpackedSignals: [] };
  const hasCertWord = /\b(certified|licensed|credential|accredited|interpreter|rn|cpa|cdl|notary|trainer)\b/i.test(text);
  const sigMap = new Map((taxonomy?.signals || []).map(s => [s.id, s]));
  const matchedChapters = [];
  const unpackedById = new Map();
  for (const ch of WHOLE_LIFE_CHAPTERS) {
    const hit = ch.keywords.some(kw => text.includes(kw));
    if (!hit) continue;
    matchedChapters.push(ch);
    for (const sid of ch.signalIds) {
      if (unpackedById.has(sid)) continue;
      const s = sigMap.get(sid);
      const mastery = (ch.defaultMastery === "certified" && hasCertWord) ? "certified" : ch.defaultMastery;
      unpackedById.set(sid, {
        signalId: sid,
        title: s?.title || s?.label || sid,
        chapterLabel: ch.label,
        mastery,
        energy: "love"
      });
    }
  }
  return { matchedChapters, unpackedSignals: [...unpackedById.values()] };
}
