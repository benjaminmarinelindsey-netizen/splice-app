import { getTenant, getConfig } from './state.js';

const cache = new Map();

const FALLBACKS = {
  quotes: [
    { text: 'Carry each other’s burdens with steady kindness and quiet faithfulness.', ref: 'Community Care Rhythm' },
    { text: 'No one in our neighborhood has to walk through a heavy season alone.', ref: 'Porch Care Promise' }
  ],
  needLadders: [
    { id: 'meals', group: '1. Everyday Care & Mobility', icon: '🍲', label: 'Meals & Porch Drops', tier: 'Porch Drop (No Entry Needed)', options: ['Porch dinner drop (Mon/Wed/Fri)', 'Breakfast & coffee basket', 'Allergy-safe family meal', 'Freezer meals for next week', 'Paper plates & pantry staples'] },
    { id: 'groceries', group: '1. Everyday Care & Mobility', icon: '🛒', label: 'Groceries & Pharmacy', tier: 'Porch Drop (No Entry Needed)', options: ['Weekly grocery store pickup', 'Pharmacy prescription run', 'Fresh produce & milk drop', 'Diapers & baby essentials', 'Post-office or dry-cleaning errand'] },
    { id: 'rides', group: '1. Everyday Care & Mobility', icon: '🚗', label: 'Rides to Appointments', tier: 'Vetted Church Driver', requiresHnoa: true, options: ['Medical appointment round-trip', 'Sunday service ride', 'Grocery store ride together', 'School pickup backup', 'Airport drop-off or pickup'] },
    { id: 'yard', group: '1. Everyday Care & Mobility', icon: '❄️', label: 'Yard, Snow & Exterior', tier: 'Outdoor Helper', options: ['Snow shoveling / driveway clear', 'Lawn mowing for 2–4 weeks', 'Leaf raking & gutter check', 'Trash bins to curb & back', 'Storm branch cleanup'] },
    { id: 'fixes', group: '2. Home, Lifting & Gear', icon: '🔧', label: 'Minor Home & Auto Fix', tier: 'Non-Licensed Practical Help', tradeGuard: true, options: ['20-min second opinion on a quote', 'Swap battery, wiper blades, or bulb', 'Unstick door, hinge, or faucet flapper', 'Assemble furniture or baby gear', 'Check furnace filter or thermostat'] },
    { id: 'newborn', group: '4. Family, Home & Companionship', icon: '👶', label: 'New Baby / Postpartum', tier: 'Porch Drop (No Entry Needed)', options: ['2-week porch meal train', 'Older sibling park or school run', 'Laundry fold & porch return', 'Quiet coffee & encouragement drop', 'Grocery restock on day 5'] },
    { id: 'childcare', group: '4. Family, Home & Companionship', icon: '🏡', label: 'Short-Term Childcare', tier: 'Cleared Care Helper', childcareGuard: true, options: ['Emergency ER/appointment coverage', '2-hour caregiver respite break', 'School pickup bridge this week', 'Study Table homework help', 'Sibling playdate during hospital visit'] },
    { id: 'moving', group: '2. Home, Lifting & Gear', icon: '📦', label: 'Moving & Heavy Lifting', tier: 'Outdoor Helper', options: ['Load or unload a moving truck', 'Move furniture to first-floor recovery', 'Install portable wheelchair ramp', 'Carry boxes from basement/attic', 'Haul away storm debris'] },
    { id: 'senior', group: '4. Family, Home & Companionship', icon: '☕', label: 'Check-In Visit & Friendly Companionship', tier: 'Care Helper', options: ['Unhurried 30-minute coffee and conversation visit', 'Weekly encouraging phone call on a predictable day', 'Short neighborhood walk or porch sit', 'Read Scripture, pray, or sing hymns together', 'Help connect with local senior support agencies'] },
    { id: 'pets', group: '4. Family, Home & Companionship', icon: '🐾', label: 'Pet Care During Emergencies', tier: 'Outdoor Helper', options: ['Twice-daily dog walk during hospital stay', 'Feed & check indoor pets', 'Short-term fostering (2–5 days)', 'Vet appointment transport', 'Yard cleanup while recovering'] },
    { id: 'finance', group: '3. Bills, Work & Paperwork', icon: '💛', label: 'Utility or Bill Gap', tier: 'Private Care Fund Review', options: ['Electric, gas, or water shutoff notice', 'Rent bridge (direct to landlord)', 'Urgent car repair for work commute', 'Grocery/fuel gap this week', 'Medical bill 501(r) hospital charity review'] },
    { id: 'other', group: '4. Family, Home & Companionship', icon: '🤝', label: 'Something Else Practical', tier: 'Care Team Triage', options: ['Help sorting out what we need first', 'Coordinate a Family Care Page', 'Borrow recovery gear (scooter/ramp)', 'Connect with a neighbor who walked this road', 'Quick 10-minute Care Team call'] }
  ],
  safeharbor: [
    { id: 'grief', label: '🕊️ Grief & Sudden Loss', steps: ['No pressure to talk — just a quiet pastor call', 'Memorial & house-sitting coordination', 'Help pacing the first 30 days of logistics', 'Quiet check-ins at Day 30, 90, and Year 1', 'Private connection with a peer who walked this road'] },
    { id: 'dv', label: '🛡️ Domestic Safety (Zero Couples Counseling)', dvLock: true, steps: ['Immediate safety planning (never couples counseling)', 'Safe contact: Do NOT call or text without your word', 'Direct connection to 24/7 DV Hotline (1-800-799-7233)', 'Safe temporary housing & legal aid warm handoff', 'Private pastoral support for you and your children'] },
    { id: 'marriage', label: '💔 Marriage Strain & Conflict', steps: ['Confidential 1-on-1 pastoral listening', 'Vetted Christian marriage counselor referrals', 'Short-term childcare so you can attend counseling', 'Quiet prayer cover without church gossip', 'Clear next steps at your own pace'] },
    { id: 'caregiver', label: '🌿 Caregiver Exhaustion / Postpartum', steps: ['Honest space to say you are running on empty', '2-hour weekly respite coverage', 'Porch meals so dinner is off your plate', 'Vetted postpartum or caregiver support referrals', 'Permission to step back from serving cleanly'] },
    { id: 'churchhurt', label: '🚪 Church Hurt & Spiritual Doubt', steps: ['Unhurried conversation with zero defensiveness', 'Safe pace with zero volunteer asks', 'Space to ask hard questions honestly', 'Option to meet at a neutral coffee shop', 'Confidential follow-up only if you invite it'] },
    { id: 'financial', label: '💼 Financial Fear & Job Loss', steps: ['Private pastoral & Care Team triage', 'Resume review and local network intros', 'Short-term utility/grocery bridge (direct to vendor)', 'Budget triage with a vetted neighbor pro', 'Dignified, zero-shame confidentiality'] },
    { id: 'addiction', label: '⚓ Addiction & Recovery', steps: ['Judgment-free ordained pastor conversation', 'Warm handoff to vetted recovery groups/clinicians', 'Support & safety plan for spouse and family', 'Accountability partner outside your social circle', 'Long-term restoration roadmap'] }
  ],
  crisisChecklists: [
    { id: 'death_widow', group: '2. Acute Medical & Loss', icon: '🕊️', label: 'Death of a Spouse or Loved One', uplGuard: true, steps: ['Locate will, life insurance, and request 10–15 certified death certificates', 'Assign one trusted Care Spokesperson to handle calls & house-sitting during services', 'Pause non-urgent financial decisions for 30 days; list recurring utility/auto-pay accounts', 'Set up porch meals and lawn/snow coverage for the first 30 days', 'Schedule Day 30, Day 90, and First Holiday quiet check-ins'] },
    { id: 'icu', group: '2. Acute Medical & Loss', icon: '🏥', label: 'Sudden ICU / Hospitalization', steps: ['Activate emergency childcare & pet care at home', 'Set up a 1-Post Family Update Bridge so you do not answer 40 texts', 'Assign porch meal drops and hospital parking/coffee runs', 'Prepare a 72-hour Hospital Discharge Kit before coming home', 'Request an Ordained Pastor hospital visit (if wanted)'] },
    { id: 'youth_sh', group: '1. Immediate Safety & Lifelines', icon: '🚨', label: 'Youth Self-Harm / Acute Mental Health', youthPin: true, steps: ['Call or text 988 immediately (or text HOME to 741741) — stay physically present', 'Secure medications, sharps, and firearms in the home immediately', 'Alert On-Call Pastor for immediate family support (suspected abuse must be reported directly to 911 or county protection)', 'Connect with pediatric/adolescent crisis triage or ER evaluation', 'Arrange sibling care and school counselor coordination'] },
    { id: 'dv_crisis', group: '1. Immediate Safety & Lifelines', icon: '🛡️', label: 'Immediate Domestic Safety Crisis', dvLock: true, steps: ['If in immediate danger, leave to a safe place and call 911', 'Call/Text National DV Hotline: 1-800-799-7233 (Text START to 88788)', 'Safe Contact defaults to Do NOT Call/Text — use Quick Exit above anytime', 'Zero couples counseling — private ordained pastor & shelter handoff only', 'Emergency bag, documents, and safe-location transport triage'] },
    { id: 'storm', group: '3. Urgent Home, Storm & Financial', icon: '⛈️', label: 'Severe Storm / Power or Heat Outage', steps: ['Confirm household warmth, medical power needs, and drinking water', 'Check on solo seniors and neighbors on your street', 'Request generator, chainsaw, or warming-station transport', 'Report downed lines to utility (never approach downed wires)', 'Log non-urgent exterior cleanup for Saturday crew'] },
    { id: 'layoff', group: '3. Urgent Home, Storm & Financial', icon: '💼', label: 'Sudden Job Loss / Utility Shutoff', steps: ['Request private Care Fund utility or grocery bridge before shutoff date', 'Review unemployment filing & COBRA/healthcare timeline', 'Connect with Neighbor Pro for resume & local hiring introductions', 'Apply for 501(r) hospital charity care if medical bills are involved', 'Keep household dignity protected — zero public broadcast'] }
  ],
  circles: [
    { id: 'c1', name: '🏡 Parents & Family Backup', tag: 'Family', bestFit: true, desc: 'Playdates, carpool swaps, and honest encouragement for parents in every season.' },
    { id: 'c2', name: '☕ Men’s Early-Morning Brotherhood', tag: 'Men', bestFit: true, desc: 'Coffee, Scripture, and practical accountability before work.' },
    { id: 'c3', name: '🍽️ Neighborhood Shared Tables', tag: 'Hospitality', bestFit: true, desc: 'Unrushed porch meals and firepit evenings open to newcomers, singles, couples, and families.' },
    { id: 'c4', name: '🛡️ Veterans & First Responders', tag: 'Service', bestFit: false, privateRoster: true, desc: 'Steady camaraderie for those who have carried heavy watches and their families.' },
    { id: 'c5', name: '🕊️ Grief & Loss Companions (Private Roster)', tag: 'Care', bestFit: false, privateRoster: true, desc: 'Quiet, confidential circle for walking through bereavement.' },
    { id: 'c6', name: '🌅 Divorce & Single-Parent Support (Private Roster)', tag: 'Care', bestFit: false, privateRoster: true, desc: 'Practical backup and zero-judgment community.' },
    { id: 'c7', name: '🌿 Caregivers & Respite Circle', tag: 'Care', bestFit: false, desc: 'Breathing room and wisdom for anyone caring for an aging parent, ill spouse, or medically fragile child.' },
    { id: 'c8', name: '🌟 Empty Nesters & Encore Season', tag: 'Life Stage', bestFit: false, desc: 'Mentoring, fellowship, and serving across generations.' },
    { id: 'c9', name: '☕ Seniors & Intergenerational Friends', tag: 'Life Stage', bestFit: false, desc: 'Midday gatherings, rides, and weekly neighbor check-ins.' },
    { id: 'c10', name: '🧭 Young Adults, College & Trades Launch', tag: 'Young Adults', bestFit: false, desc: 'Dinners, career mentors, and steady community.' },
    { id: 'c11', name: '🔧 Hands-On Fixers & Yard Crew', tag: 'Serving', bestFit: false, desc: 'Practical home, yard, snow, and minor car help for any neighbor walking through a tough season or needing an extra set of hands.' },
    { id: 'c12', name: '🚪 Quiet Re-Entry & Exploring Faith (Private)', tag: 'Welcome', bestFit: false, privateRoster: true, desc: 'Low-pressure space for questions after time away.' }
  ],
  reachPlaybooks: {
    communityIntelligence: { regionLabel: 'Local Community Baseline', updatedYear: '2026', indicators: [], local211Map: [] },
    outreachTemplates: [],
    gapBridgingPaths: [],
    institutionalHubs: [],
    commonsPlaybooks: [],
    missionCalendar: [],
    fieldBoards: [],
    restorationRoadmap: [],
    missionFieldCorridors: [],
    shepherdsWatchSeeds: [],
    zeroGuiltScripts: [],
    launchpadPhases: []
  },
  fieldManual: []
};

function hydrateText(str) {
  if (typeof str !== 'string') return str;
  const tenant = getTenant();
  const cfg = getConfig();
  const reportingRef = tenant.reportingRef || cfg?.reportingPolicy?.statuteRef || 'Mandatory reporting laws apply.';
  return str
    .replace(/\{church\}/g, tenant.name || 'Your Church')
    .replace(/\{carePhone\}/g, tenant.carePhone || '')
    .replace(/\{reportingRef\}/g, reportingRef)
    .replace(/\bUnite\b/g, 'Splice')
    .replace(/\bAnchor\b/g, 'Splice');
}

function hydrateDeep(val) {
  if (typeof val === 'string') return hydrateText(val);
  if (Array.isArray(val)) return val.map(hydrateDeep);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = hydrateDeep(v);
    return out;
  }
  return val;
}

async function fetchPack(filename) {
  if (cache.has(filename)) return cache.get(filename);
  try {
    const resp = await fetch(`/data/${filename}`, { cache: 'no-cache' });
    if (!resp.ok) throw new Error('missing');
    const raw = (await resp.text()).replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw);
    cache.set(filename, parsed);
    return parsed;
  } catch {
    cache.set(filename, null);
    return null;
  }
}

export async function loadQuotes() {
  const data = (await fetchPack('quotes_pool.json')) || (await fetchPack('quotes.json'));
  const list = Array.isArray(data) ? data : (Array.isArray(data?.quotes) ? data.quotes : null);
  return hydrateDeep(list && list.length ? list : FALLBACKS.quotes);
}

export async function loadNeedLadders() {
  const v19Data = await fetchPack('need_ladders.json');
  const legacyData = v19Data ? null : await fetchPack('care_catalog.json');
  const raw = Array.isArray(v19Data)
    ? v19Data
    : (legacyData?.need_ladders || legacyData?.ladders || legacyData?.needs);

  if (Array.isArray(raw) && raw.length) {
    return hydrateDeep(raw.map((item, idx) => ({
      id: item.id || `need_${idx}`,
      group: item.group || 'Practical Help',
      icon: item.icon || '',
      label: item.label || item.title || item.name || 'Practical Need',
      tier: item.tier || 'Porch Drop (No Entry Needed)',
      wheelhouseTier: item.wheelhouseTier || 'Tier 1 · Universal Wheelhouse',
      howGuideId: item.howGuideId || 'fm_basics',
      partnerFallback: item.partnerFallback || '',
      requiresHnoa: Boolean(item.requiresHnoa || /ride|driver/i.test(item.label || item.title || '')),
      tradeGuard: Boolean(item.tradeGuard || /home|auto|fix|plumb|electr/i.test(item.label || item.title || '')),
      childcareGuard: Boolean(item.childcareGuard || /child|baby|kid/i.test(item.label || item.title || '')),
      logisticsFields: Array.isArray(item.logisticsFields) ? item.logisticsFields : [],
      options: Array.isArray(item.options) ? item.options : (Array.isArray(item.steps) ? item.steps : [])
    })));
  }
  return hydrateDeep(FALLBACKS.needLadders);
}

export async function loadSafeHarbor() {
  const data = (await fetchPack('safeharbor_playbooks.json')) || (await fetchPack('safe_harbor.json'));
  let raw = null;
  if (Array.isArray(data)) {
    raw = data;
  } else if (data?.safeHarborPlaybooks && typeof data.safeHarborPlaybooks === 'object') {
    raw = Object.entries(data.safeHarborPlaybooks).map(([id, obj]) => ({ id, ...obj }));
  } else {
    raw = data?.playbooks || data?.roads || data?.items || null;
  }

  if (Array.isArray(raw) && raw.length) {
    return hydrateDeep(raw.map((item, idx) => ({
      id: item.id || `sh_${idx}`,
      icon: item.icon || '🛡️',
      label: item.label || item.title || item.name || 'Private Pastor Care',
      desc: item.desc || '',
      resource: item.resource || '',
      wheelhouseTier: item.wheelhouseTier || 'Tier 2 · Pastor-Led Care',
      howGuideId: item.howGuideId || 'fm_basics',
      dvLock: Boolean(item.dvLock || item.isSafety || /domestic|abuse|unsafe/i.test(item.label || item.title || '')),
      steps: (Array.isArray(item.steps) ? item.steps : (Array.isArray(item.options) ? item.options : [])).map(st => {
        if (typeof st === 'string') return st;
        if (st?.lvl && st?.txt) return `${st.lvl}: ${st.txt}`;
        return st?.label || st?.text || st?.txt || String(st);
      })
    })));
  }
  return hydrateDeep(FALLBACKS.safeharbor);
}

export async function loadCrisisChecklists() {
  const data = await fetchPack('crisis_checklists.json');
  const raw = Array.isArray(data) ? data : (data?.checklists || data?.crises || data?.items);
  if (Array.isArray(raw) && raw.length) {
    return hydrateDeep(raw.map((item, idx) => ({
      id: item.id || `cr_${idx}`,
      group: item.group || item.category || 'Care',
      icon: item.icon || '',
      label: item.label || item.title || item.name || 'Crisis Support',
      wheelhouseTier: item.wheelhouseTier || 'Tier 2 · Care Team + Pastor',
      howGuideId: item.howGuideId || 'fm_basics',
      dvLock: Boolean(item.dvLock || /domestic|stalking/i.test(item.label || item.title || '')),
      youthPin: Boolean(item.youthPin || /self-harm|youth|suicide/i.test(item.label || item.title || '')),
      uplGuard: Boolean(item.uplGuard || /death|widow|loss|estate|eviction|legal|shutoff|bill|scam|business|farm/i.test(item.label || item.title || '')),
      logisticsFields: Array.isArray(item.logisticsFields) ? item.logisticsFields : [],
      steps: Array.isArray(item.steps) ? item.steps : (Array.isArray(item.checklist) ? item.checklist : [])
    })));
  }
  return hydrateDeep(FALLBACKS.crisisChecklists);
}

export async function loadCircles() {
  const v19Data = await fetchPack('circles.json');
  const legacyData = v19Data ? null : await fetchPack('care_catalog.json');
  const raw = Array.isArray(v19Data)
    ? v19Data
    : (legacyData?.circles || legacyData?.pods || legacyData?.life_stage_pods);

  if (Array.isArray(raw) && raw.length) {
    return hydrateDeep(raw.map((c, idx) => ({
      id: c.id || `pod_${idx}`,
      name: c.name || c.title || 'Community Circle',
      tag: c.tag || c.category || 'Community',
      bestFit: Boolean(c.bestFit || idx < 3),
      privateRoster: Boolean(c.privateRoster || /private|grief|divorce|re-entry|responder/i.test(c.name || '')),
      desc: c.desc || c.description || 'Neighborhood fellowship and practical care.'
    })));
  }
  return hydrateDeep(FALLBACKS.circles);
}

export async function loadFaithShelf() {
  const data = await fetchPack('faith_shelf.json');
  return Array.isArray(data) ? hydrateDeep(data) : [];
}

export async function loadHelpCatalog() {
  const data = await fetchPack('help_catalog.json');
  return data && typeof data === 'object' ? hydrateDeep(data) : {};
}

export async function loadI18nPacks() {
  const data = await fetchPack('i18n_packs.json');
  return data && typeof data === 'object' ? data : { en: {} };
}

export async function loadReachPlaybooks() {
  const data = await fetchPack('reach_playbooks.json');
  return data && typeof data === 'object' ? hydrateDeep(data) : FALLBACKS.reachPlaybooks;
}

export async function loadFieldManual() {
  const data = await fetchPack('field_manual.json');
  return Array.isArray(data) ? hydrateDeep(data) : FALLBACKS.fieldManual;
}

export function getValleysCatalog() {
  return [
    { id: 'leo_stress', group: 'Public Safety & First Responders', icon: '🚔', label: 'Law Enforcement / Corrections Critical-Incident Stress' },
    { id: 'fire_ems_dispatch', group: 'Public Safety & First Responders', icon: '🚒', label: 'Fire, EMS & 911 Dispatch Trauma / Shift-Work Strain' },
    { id: 'line_of_duty', group: 'Public Safety & First Responders', icon: '🛡️', label: 'Line-of-Duty Injury, Scrutiny or First-Responder Spouse Road' },

    { id: 'combat_moral_injury', group: 'Military & Veteran Families', icon: '🇺🇸', label: 'Combat Trauma, Moral Injury & Veteran Transition' },
    { id: 'deployment_reintegration', group: 'Military & Veteran Families', icon: '🎖️', label: 'Military Deployment, Reintegration & VA Navigation' },
    { id: 'gold_star', group: 'Military & Veteran Families', icon: '⭐', label: 'Gold Star Loss or Veteran Suicide Bereavement' },

    { id: 'er_icu_burnout', group: 'Frontline Healthcare', icon: '🏥', label: 'ER / ICU / NICU / Hospice Compassion Fatigue' },
    { id: 'medical_outcome_grief', group: 'Frontline Healthcare', icon: '🩺', label: 'Clinical Moral Distress or Traumatic Patient Loss' },

    { id: 'widowhood', group: 'Grief & Complex Family Roads', icon: '🕊️', label: 'Loss of a Spouse (Widow / Widower)' },
    { id: 'child_miscarriage_loss', group: 'Grief & Complex Family Roads', icon: '🤍', label: 'Miscarriage, Infertility or Loss of a Child' },
    { id: 'special_needs_parent', group: 'Grief & Complex Family Roads', icon: '🧩', label: 'Medically Fragile or Special-Needs Parenting' },
    { id: 'dementia_caregiving', group: 'Grief & Complex Family Roads', icon: '🌿', label: 'Dementia / Alzheimer’s or Long-Term Caregiving' },
    { id: 'foster_adopt_trauma', group: 'Grief & Complex Family Roads', icon: '🏡', label: 'Foster / Adoptive Attachment & Secondary Trauma' },
    { id: 'estranged_family', group: 'Grief & Complex Family Roads', icon: '🚪', label: 'Estranged Adult Child or Fractured Family' },
    { id: 'divorce_single_parent', group: 'Grief & Complex Family Roads', icon: '🌅', label: 'Divorce Recovery & Sudden Single Parenting' },
    { id: 'cancer_chronic', group: 'Grief & Complex Family Roads', icon: '🎗️', label: 'Cancer Treatment or Chronic Disabling Illness' },

    { id: 'incarcerated_family', group: 'Justice, Reentry & Recovery', icon: '⚖️', label: 'Incarcerated Spouse, Child or Loved One' },
    { id: 'reentry_fresh_start', group: 'Justice, Reentry & Recovery', icon: '🔑', label: 'Returning Home After Incarceration (Fresh Start)' },
    { id: 'addiction_family', group: 'Justice, Reentry & Recovery', icon: '⚓', label: 'Long-Term Recovery or Loving Someone in Addiction' },
    { id: 'legal_wrongful_storm', group: 'Justice, Reentry & Recovery', icon: '📜', label: 'High-Conflict Legal Storm or Wrongful Accusation' },

    { id: 'business_bankruptcy', group: 'Economic & Vocational Collapse', icon: '💼', label: 'Small Business Closure, Layoff or Bankruptcy' },
    { id: 'farm_ag_crisis', group: 'Economic & Vocational Collapse', icon: '🌾', label: 'Farm / Agricultural Financial or Succession Crisis' },
    { id: 'career_ending_injury', group: 'Economic & Vocational Collapse', icon: '🩹', label: 'Sudden Career-Ending Injury or Disability' }
  ];
}

export function getLearningTracks() {
  return [
    { id: 'lt_hospital', group: 'Ministry Formation Tracks', label: 'Hospital, Hospice & Homebound Visitation' },
    { id: 'lt_crisis_listen', group: 'Ministry Formation Tracks', label: 'Calm Support in Urgent Moments' },
    { id: 'lt_open_table', group: 'Ministry Formation Tracks', label: 'Hosting an Shared Table or Small Group' },
    { id: 'lt_gospel_share', group: 'Ministry Formation Tracks', label: 'Sharing the Gospel Naturally in Everyday Life' },
    { id: 'lt_disability_buddy', group: 'Ministry Formation Tracks', label: '1:1 Disability & Sensory-Friendly Buddy Care' },
    { id: 'lt_intercession', group: 'Ministry Formation Tracks', label: 'Structured Prayer Intercession & Watch' },
    { id: 'lt_deacon_prep', group: 'Ministry Formation Tracks', label: 'Deacon / Care Team Leadership Preparation' },

    { id: 'lt_cpr_bleed', group: 'Instructor-Taught & Mentored Disciplines', label: 'CPR / AED & Stop-the-Bleed First Aid' },
    { id: 'lt_languages', group: 'Instructor-Taught & Mentored Disciplines', label: 'Conversational Ministry Languages & ASL' },
    { id: 'lt_auto_diag', group: 'Instructor-Taught & Mentored Disciplines', label: 'Automotive Diagnostics & Brake/Maintenance Mentorship' },
    { id: 'lt_home_trades', group: 'Instructor-Taught & Mentored Disciplines', label: 'Home Carpentry, Plumbing & Electrical Safety Basics' },
    { id: 'lt_av_booth', group: 'Instructor-Taught & Mentored Disciplines', label: 'Worship Audio, Video & Live-Caption Booth' },
    { id: 'lt_budget_coach', group: 'Instructor-Taught & Mentored Disciplines', label: 'Family Budget & Bill-Planning Help' },
    { id: 'lt_disaster_cert', group: 'Instructor-Taught & Mentored Disciplines', label: 'Certified Disaster & Chainsaw Response Team' }
  ];
}

export function getAskAProBenches() {
  return [
    { id: 'ap_scam', label: '🛡️ Check a Quote or Suspicious Call', detail: 'Free 15-min second pair of eyes on suspicious calls, contractor bids, roof/solar pitches, or urgent money requests.' },
    { id: 'ap_auto', label: '🚗 Auto Repair & Estimate Sanity Check', detail: 'Mechanic neighbor reviews repair quotes, warning lights, or used-car inspections.' },
    { id: 'ap_home', label: '🏠 Home Systems & Contractor Quote Check', detail: 'HVAC, roof, plumbing, and electrical bid second opinions before committing funds.' },
    { id: 'ap_budget', label: '📊 Household Budget & Bill Planning', detail: '30-minute coffee walkthrough to stabilize basic household bills and organize utility/bill priorities.' },
    { id: 'ap_career', label: '💼 Resume, Interview & Career Pivot', detail: 'Mock interviews, resume cleanup, and trade/hiring guidance during job transitions.' },
    { id: 'ap_medbill', label: '🧾 Hospital Bill-Relief Paperwork Help', detail: 'Help organizing itemized CPT bills, insurance appeals, and nonprofit charity-care forms (non-clinical).' },
    { id: 'ap_tech', label: '💻 Tech, Wi-Fi & Account Security Setup', detail: 'Password managers, scam-blocking phone settings, and printer/video-call setup.' },
    { id: 'ap_legal_nav', label: '⚖️ Plain-English Legal Resource Navigation', detail: 'Pointing families to vetted legal-aid hotlines (HOME Line, county VSO, free clinics) — never legal representation.' }
  ];
}
// ===== v21.0 DECLARATIVE ACTION-RECIPE CATALOG LOADER (WATCHTOWER PACK READY) =====
let cachedActionRecipesV21 = [];

export async function loadActionRecipesV21() {
  if (cachedActionRecipesV21.length) return cachedActionRecipesV21;
  try {
    const resp = await fetch('/data/action_recipes_v21.json');
    if (resp.ok) {
      const parsed = await resp.json();
      if (Array.isArray(parsed?.recipes)) cachedActionRecipesV21 = parsed.recipes;
    }
  } catch { /* offline precache or fallback */ }
  return cachedActionRecipesV21;
}

export function setSignedActionRecipesOverride(recipes = []) {
  if (Array.isArray(recipes) && recipes.length) cachedActionRecipesV21 = recipes;
}

export function getActionRecipesCatalog() {
  return cachedActionRecipesV21;
}

export function getActionRecipeById(recipeId) {
  return cachedActionRecipesV21.find(r => r.recipe_id === recipeId) || null;
}

const signedPackRegistry = { recipes: null, compliance: null, onet: null, taxonomy: null };

export function applySignedWatchtowerEnvelope(envelope) {
  if (!envelope || typeof envelope !== 'object' || envelope.releaseMode !== 'LIVE' || !envelope.signature) return false;
  const pType = envelope.packType;
  if (!Object.prototype.hasOwnProperty.call(signedPackRegistry, pType)) return false;
  signedPackRegistry[pType] = {
    version: String(envelope.version || '21.1.0'),
    issuedAt: String(envelope.issuedAt || ''),
    signaturePrefix: String(envelope.signature).slice(0, 12)
  };
  if (pType === 'recipes' && Array.isArray(envelope.payload?.recipes) && envelope.payload.recipes.length) {
    setSignedActionRecipesOverride(envelope.payload.recipes);
  }
  if (pType === 'taxonomy' && Array.isArray(envelope.payload?.signals) && envelope.payload.signals.length) {
    setSignedSignalTaxonomyOverride(envelope.payload);
  }
  return true;
}

export function getSignedPackStatus() {
  return { ...signedPackRegistry };
}

// ===== v22.0 DATA-DRIVEN PORCH SIGNAL TAXONOMY LOADER =====
let cachedSignalTaxonomyV22 = null;

export async function loadSignalTaxonomyV22() {
  if (cachedSignalTaxonomyV22) return cachedSignalTaxonomyV22;
  try {
    const resp = await fetch('/data/signal_taxonomy_v22.json');
    if (resp.ok) {
      const parsed = await resp.json();
      if (Array.isArray(parsed?.signals)) cachedSignalTaxonomyV22 = parsed;
    }
  } catch { /* offline fallback */ }
  return cachedSignalTaxonomyV22;
}

export function setSignedSignalTaxonomyOverride(taxPack) {
  if (taxPack && Array.isArray(taxPack.signals) && taxPack.signals.length) {
    cachedSignalTaxonomyV22 = taxPack;
  }
}

export function getSignalTaxonomyV22() {
  return cachedSignalTaxonomyV22;
}
