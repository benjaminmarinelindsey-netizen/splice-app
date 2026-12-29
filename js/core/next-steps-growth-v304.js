import { resolveRegionalSeedPack } from './church-dna.js';
import { getAidPartners } from './bus.js';
/**
 * Splice™ v30.4.2 — Porch Next Steps & Growth, 4 Branching/Chaining Tracks,
 * Crisis Resource Library (3-Horizon Slider), 3-State Oscillation Engine (Active / Co-Walking / Shelter + Heavy Wave),
 * Tender Dates & Holiday Soft Landing, and Pastor-Only AI Crisis Resource Library + Sunday-to-Monday Sermon Bridge.
 * Zero inline styles (strict CSP), zero member-facing AI counseling, 100% device-local crisis browsing.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getConfig, getChurchDNA } from './state.js';
import { EXTRA_CRISIS_PLAYBOOKS_8, SIX_RECOVERY_PHASES, renderPlaybookWaveBEnhancements } from './playbooks-resilience-wave-b-v3051.js';
import { findExistingFaqMatch } from './intelligence-trust-wave-d-v306.js';

const GROWTH_STATE_KEY = 'splice_v3042_growth_state_v1';
const SHEPHERD_SHELF_KEY = 'splice_v3042_shepherd_shelf_v1';
const SERMON_BRIDGE_KEY = 'splice_v3042_sermon_bridge_v1';
const PRAYER_WATCH_KEY = 'splice_v3042_prayer_watch_v1';

export const CRISIS_CLUSTERS = [
  { id: 'loss', label: '1. Loss, Grief & Memorial' },
  { id: 'health', label: '2. Health, Diagnosis & Caregiving' },
  { id: 'family', label: '3. Marriage, Parenting & Family' },
  { id: 'work', label: '4. Work, Finances, Legal & Home' },
  { id: 'service', label: '5. Responders, Military, Recovery & Storms' }
];

const SENSITIVE_CRISIS_IDS = new Set(['dv', 'marriage', 'youth_sh', 'addiction_family', 'legal_wrongful_storm', 'sports_betting_ruin', 'leader_moral_failure', 'suicide_postvention', 'breadwinner_detention']);

const CRISIS_ALIASES = {
  death_widow: 'widowhood',
  sudden_loss: 'grief',
  hospital_icu: 'icu',
  hospice_end_of_life: 'hospice_funeral_watch',
  new_cancer_diagnosis: 'cancer_chronic',
  miscarriage_infant_loss: 'child_miscarriage_loss',
  newborn_nicu: 'nicu_living_loss',
  dv_crisis: 'dv',
  domestic_safety: 'dv',
  layoff: 'financial',
  job_financial: 'financial',
  utility_shutoff: 'financial',
  eviction_housing: 'housing_cliff_72h',
  fire_evacuation: 'housing_cliff_72h',
  small_business_farm: 'business_bankruptcy',
  caregiver_burnout: 'caregiver',
  marriage_separation: 'divorce_single_parent',
  special_needs_crisis: 'special_needs_parent',
  deployment_family: 'deployment_reintegration',
  incarcerated_loved_one: 'incarcerated_family',
  youth_crisis: 'youth_sh',
  overdose_narcan: 'addiction_family',
  addiction: 'addiction_family',
  first_responder_stress: 'leo_stress',
  storm_property: 'storm',
  heat_power_outage: 'storm'
};

export const CRISIS_PLAYBOOKS_32 = [
  // Cluster 1: Loss, Grief & Memorial (6)
  { id: 'grief', cluster: 'loss', label: 'Grief & Sudden Loss', ref: 'Psalm 34:18', resources: [{ title: 'GriefShare Support Groups', url: 'https://www.griefshare.org', kind: 'Group' }, { title: 'Dark Clouds, Deep Mercy (Vroegop)', url: 'https://www.crossway.org', kind: 'Book' }, { title: 'Walking With God Through Pain & Suffering', url: 'https://www.timothykeller.com', kind: 'Book' }] },
  { id: 'widowhood', cluster: 'loss', label: 'Loss of a Spouse (Widow / Widower)', ref: 'Psalm 68:5', resources: [{ title: 'Modern Widows Club (Faith & Community)', url: 'https://modernwidowsclub.org', kind: 'Ministry' }, { title: 'GriefShare — Loss of a Spouse', url: 'https://www.griefshare.org/loss', kind: 'Guide' }, { title: 'A Grace Disguised (Sittser)', url: 'https://www.zondervan.com', kind: 'Book' }] },
  { id: 'child_miscarriage_loss', cluster: 'loss', label: 'Miscarriage, Infertility or Loss of a Child', ref: 'Psalm 56:8', resources: [{ title: 'Hope Mommies (Biblical Loss Support)', url: 'https://hopemommies.org', kind: 'Ministry' }, { title: 'M.E.N.D. (Mommies Enduring Neonatal Death)', url: 'https://www.mend.org', kind: 'Ministry' }, { title: 'While We Wait (Bereaved Parents)', url: 'https://www.whilewewait.org', kind: 'Retreat' }] },
  { id: 'gold_star', cluster: 'loss', label: 'Gold Star Loss or Veteran Suicide Bereavement', ref: 'Psalm 23:4', resources: [{ title: 'TAPS (Tragedy Assistance Program for Survivors)', url: 'https://www.taps.org', kind: 'Peer Care' }, { title: 'REBOOT Recovery', url: 'https://rebootrecovery.com', kind: 'Faith Course' }, { title: 'Veterans Crisis Line (988 Press 1)', url: 'https://www.veteranscrisisline.net', kind: '24/7 Support' }] },
  { id: 'medical_outcome_grief', cluster: 'loss', label: 'Clinical Moral Distress or Traumatic Patient Loss', ref: 'Psalm 62:8', resources: [{ title: 'Christian Medical & Dental Associations Care', url: 'https://cmda.org', kind: 'Peer Network' }, { title: 'Nurses Christian Fellowship', url: 'https://ncf-jcn.org', kind: 'Community' }, { title: 'Lamentations 3 Quiet Reset', url: 'https://www.biblegateway.com', kind: 'Scripture' }] },
  { id: 'churchhurt', cluster: 'loss', label: 'Church Hurt & Spiritual Doubt', ref: 'Psalm 42:5', resources: [{ title: 'A Church Called Tov (McKnight & Barringer)', url: 'https://www.tyndale.com', kind: 'Book' }, { title: 'Gentle & Lowly (Ortlund)', url: 'https://www.crossway.org', kind: 'Book' }, { title: 'Honest Lament Journal Prompts', url: 'https://www.biblegateway.com', kind: 'Guide' }] },

  // Cluster 2: Health, Diagnosis & Caregiving (6)
  { id: 'icu', cluster: 'health', label: 'Sudden ICU / Hospitalization', ref: 'Psalm 46:1', resources: [{ title: 'Hospital-to-Home Family Checklist', url: 'https://www.ahrq.gov', kind: 'Checklist' }, { title: 'CaringBridge Family Updates', url: 'https://www.caringbridge.org', kind: 'Tool' }, { title: 'Psalms for the Waiting Room', url: 'https://www.biblegateway.com', kind: 'Scripture' }] },
  { id: 'cancer_chronic', cluster: 'health', label: 'Cancer Treatment or Chronic Disabling Illness', ref: '2 Corinthians 12:9', resources: [{ title: 'Joni and Friends (Disability & Chronic Care)', url: 'https://www.joniandfriends.org', kind: 'Ministry' }, { title: 'Our Journey of Hope (Cancer Care)', url: 'https://www.ourjourneyofhope.com', kind: 'Ministry' }, { title: 'Hope When It Hurts (Wetherell & Walton)', url: 'https://www.thegoodbook.com', kind: 'Book' }] },
  { id: 'caregiver', cluster: 'health', label: 'Caregiver Exhaustion / Postpartum', ref: 'Matthew 11:28', resources: [{ title: 'Caregiver Action Network', url: 'https://www.caregiveraction.org', kind: 'Toolbox' }, { title: 'Postpartum Support International', url: 'https://www.postpartum.net', kind: 'Support' }, { title: 'Respite & Meal-Tide Planning', url: 'https://www.aarp.org/caregiving', kind: 'Guide' }] },
  { id: 'dementia_caregiving', cluster: 'health', label: 'Dementia / Alzheimer’s or Long-Term Caregiving', ref: 'Isaiah 46:4', resources: [{ title: 'Alzheimer’s Association 24/7 Helpline', url: 'https://www.alz.org', kind: 'Helpline' }, { title: 'Finding Sanctuary in Dementia Care', url: 'https://www.joniandfriends.org', kind: 'Guide' }, { title: 'Family Caregiver Alliance', url: 'https://www.caregiver.org', kind: 'Toolbox' }] },
  { id: 'special_needs_parent', cluster: 'health', label: 'Medically Fragile or Special-Needs Parenting', ref: 'Psalm 139:14', resources: [{ title: 'Joni and Friends Family Retreats', url: 'https://www.joniandfriends.org', kind: 'Ministry' }, { title: 'Key Ministry (Special-Needs Church Support)', url: 'https://www.keyministry.org', kind: 'Ministry' }, { title: 'Nathaniel’s Hope', url: 'https://www.nathanielshope.org', kind: 'Respite' }] },
  { id: 'er_icu_burnout', cluster: 'health', label: 'ER / ICU / NICU / Hospice Compassion Fatigue', ref: 'Psalm 23:2-3', resources: [{ title: 'REBOOT First Responders & Healthcare', url: 'https://rebootrecovery.com', kind: 'Course' }, { title: 'CMDA Center for Well-Being', url: 'https://cmda.org', kind: 'Peer Care' }, { title: '24-Hour Post-Shift Decompression Guide', url: 'https://www.cdc.gov', kind: 'Checklist' }] },

  // Cluster 3: Marriage, Parenting & Family Strain (6)
  { id: 'marriage', cluster: 'family', label: 'Marriage Strain & Conflict', ref: 'Ephesians 4:32', resources: [{ title: 're|engage Marriage Ministry', url: 'https://www.reengage.org', kind: 'Ministry' }, { title: 'Focus on the Family Hope Restored', url: 'https://hoperestored.focusonthefamily.com', kind: 'Intensive' }, { title: 'Find a Licensed Christian Counselor (AACC)', url: 'https://www.aacc.net', kind: 'Directory' }] },
  { id: 'dv', cluster: 'family', label: 'Domestic Safety (Zero Couples Counseling)', ref: 'Psalm 9:9', resources: [{ title: 'National Domestic Violence Hotline (800-799-7233)', url: 'https://www.thehotline.org', kind: '24/7 Safety' }, { title: 'Called to Peace Ministries (Faith Advocacy)', url: 'https://calledtopeace.org', kind: 'Ministry' }, { title: 'Safety Planning Checklist', url: 'https://www.thehotline.org/plan-for-safety', kind: 'Checklist' }] },
  { id: 'divorce_single_parent', cluster: 'family', label: 'Divorce Recovery & Sudden Single Parenting', ref: 'Isaiah 41:10', resources: [{ title: 'DivorceCare Support Groups', url: 'https://www.divorcecare.org', kind: 'Group' }, { title: 'Single & Parenting Ministry', url: 'https://www.singleandparenting.org', kind: 'Group' }, { title: 'Legal Aid & Family Budgeting Basics', url: 'https://www.lawhelp.org', kind: 'Aid' }] },
  { id: 'estranged_family', cluster: 'family', label: 'Estranged Adult Child or Fractured Family', ref: 'Luke 15:20', resources: [{ title: 'Prodigal Prayers & Healthy Boundaries', url: 'https://www.boundariesbooks.com', kind: 'Book' }, { title: 'Focus on the Family Prodigal Support', url: 'https://www.focusonthefamily.com', kind: 'Guide' }, { title: 'Psalm 130 Waiting-in-Hope Anchor', url: 'https://www.biblegateway.com', kind: 'Scripture' }] },
  { id: 'foster_adopt_trauma', cluster: 'family', label: 'Foster / Adoptive Attachment & Secondary Trauma', ref: 'James 1:27', resources: [{ title: 'CAFO (Christian Alliance for Orphans)', url: 'https://cafo.org', kind: 'Network' }, { title: 'Empowered to Connect (TBRI Care)', url: 'https://empoweredtoconnect.org', kind: 'Training' }, { title: 'CarePortal Local Family Support', url: 'https://www.careportal.org', kind: 'Resource' }] },
  { id: 'youth_sh', cluster: 'family', label: 'Youth Self-Harm / Acute Mental Health', ref: 'Psalm 121:1-2', resources: [{ title: '988 Suicide & Crisis Lifeline (Call/Text 988)', url: 'https://988lifeline.org', kind: '24/7 Crisis' }, { title: 'Fresh Hope for Mental Health (Faith-Based)', url: 'https://freshhope.us', kind: 'Ministry' }, { title: 'NAMI Family-to-Family Support', url: 'https://www.nami.org', kind: 'Support' }] },

  // Cluster 4: Work, Finances, Legal & Home (7)
  { id: 'financial', cluster: 'work', label: 'Financial Fear, Job Loss & Utility Shutoff', ref: 'Philippians 4:19', resources: [{ title: '211 Local Utility & Rent Assistance', url: 'https://www.211.org', kind: 'Local Aid' }, { title: 'Crossroads Career Network (Faith Job Search)', url: 'https://crossroadscareer.org', kind: 'Ministry' }, { title: 'CFPB Emergency Budget Worksheet', url: 'https://www.consumerfinance.gov', kind: 'Worksheet' }] },
  { id: 'business_bankruptcy', cluster: 'work', label: 'Small Business Closure, Layoff or Bankruptcy', ref: 'Proverbs 16:9', resources: [{ title: 'SCORE Free Small-Business Mentors', url: 'https://www.score.org', kind: 'Mentoring' }, { title: 'Crown Financial Ministries', url: 'https://www.crown.org', kind: 'Faith Guide' }, { title: 'NFCC Nonprofit Credit Counseling', url: 'https://www.nfcc.org', kind: 'Counseling' }] },
  { id: 'farm_ag_crisis', cluster: 'work', label: 'Farm / Agricultural Financial or Succession Crisis', ref: 'Galatians 6:9', resources: [{ title: 'Farm Aid Farmer Hotline (800-327-6243)', url: 'https://www.farmaid.org', kind: 'Helpline' }, { title: 'AgriSafe Rural Health & Stress Support', url: 'https://www.agrisafe.org', kind: 'Support' }, { title: 'USDA Farm Service Agency Relief', url: 'https://www.fsa.usda.gov', kind: 'Relief' }] },
  { id: 'career_ending_injury', cluster: 'work', label: 'Sudden Career-Ending Injury or Disability', ref: 'Jeremiah 29:11', resources: [{ title: 'Joni and Friends — Life After Injury', url: 'https://www.joniandfriends.org', kind: 'Ministry' }, { title: 'Job Accommodation Network (JAN)', url: 'https://askjan.org', kind: 'Career Aid' }, { title: 'Vocational Rehab & Benefits Navigation', url: 'https://www.usa.gov/disability-services', kind: 'Benefits' }] },
  { id: 'legal_wrongful_storm', cluster: 'work', label: 'High-Conflict Legal Storm or Wrongful Accusation', ref: 'Psalm 37:5-6', resources: [{ title: 'Christian Legal Society Referral Info', url: 'https://www.christianlegalsociety.org', kind: 'Directory' }, { title: 'LawHelp Free Civil Legal Aid', url: 'https://www.lawhelp.org', kind: 'Legal Aid' }, { title: 'Peacemaker Ministries Conflict Resources', url: 'https://www.peacemakerministries.org', kind: 'Guide' }] },
  { id: 'incarcerated_family', cluster: 'work', label: 'Incarcerated Spouse, Child or Loved One', ref: 'Hebrews 13:3', resources: [{ title: 'Prison Fellowship Family Support', url: 'https://www.prisonfellowship.org', kind: 'Ministry' }, { title: 'Angel Tree & Family Resources', url: 'https://www.prisonfellowship.org/about/angel-tree', kind: 'Family' }, { title: 'National Resource Center on Children of the Incarcerated', url: 'https://nrccfi.camden.rutgers.edu', kind: 'Guide' }] },
  { id: 'reentry_fresh_start', cluster: 'work', label: 'Returning Home After Incarceration (Fresh Start)', ref: '2 Corinthians 5:17', resources: [{ title: 'Prison Fellowship Reentry Resources', url: 'https://www.prisonfellowship.org', kind: 'Ministry' }, { title: '211 Reentry Housing & Jobs', url: 'https://www.211.org', kind: 'Local Aid' }, { title: 'Honest-Work Resume & Interview Prep', url: 'https://www.careeronestop.org', kind: 'Career' }] },

  // Cluster 5: Responders, Military, Addiction & Storms (7)
  { id: 'leo_stress', cluster: 'service', label: 'Law Enforcement / Corrections Critical-Incident Stress', ref: 'Psalm 91:1-2', resources: [{ title: 'CopLine (24/7 Confidential Officer Peer Line)', url: 'https://www.copline.org', kind: 'Peer Line' }, { title: 'REBOOT First Responders', url: 'https://rebootrecovery.com/responders', kind: 'Faith Course' }, { title: 'Fellowship of Christian Peace Officers', url: 'https://www.fcpo.org', kind: 'Ministry' }] },
  { id: 'fire_ems_dispatch', cluster: 'service', label: 'Fire, EMS & 911 Dispatch Trauma / Shift-Work Strain', ref: 'Psalm 121:7-8', resources: [{ title: 'Safe Call Now (First Responder Line)', url: 'https://www.safecallnowusa.org', kind: '24/7 Line' }, { title: 'REBOOT First Responders', url: 'https://rebootrecovery.com/responders', kind: 'Faith Course' }, { title: 'Code Green Campaign', url: 'https://www.codegreencampaign.org', kind: 'Peer Aid' }] },
  { id: 'line_of_duty', cluster: 'service', label: 'Line-of-Duty Injury, Scrutiny or First-Responder Spouse Road', ref: 'Isaiah 43:2', resources: [{ title: 'Concerns of Police Survivors (C.O.P.S.)', url: 'https://www.concernsofpolicesurvivors.org', kind: 'Peer Care' }, { title: 'National Fallen Firefighters Foundation', url: 'https://www.firehero.org', kind: 'Family' }, { title: 'First Responder Spouse Peer Circles', url: 'https://rebootrecovery.com', kind: 'Community' }] },
  { id: 'combat_moral_injury', cluster: 'service', label: 'Combat Trauma, Moral Injury & Veteran Transition', ref: 'Psalm 147:3', resources: [{ title: 'REBOOT Combat Recovery (Faith-Based)', url: 'https://rebootrecovery.com/military', kind: 'Faith Course' }, { title: 'Mighty Oaks Foundation', url: 'https://www.mightyoaksprograms.org', kind: 'Ministry' }, { title: 'VA Vet Centers (Confidential Counseling)', url: 'https://www.vetcenter.va.gov', kind: 'Support' }] },
  { id: 'deployment_reintegration', cluster: 'service', label: 'Military Deployment, Reintegration & VA Navigation', ref: 'Joshua 1:9', resources: [{ title: 'Military OneSource (24/7 Family Support)', url: 'https://www.militaryonesource.mil', kind: 'Family' }, { title: 'Cru Military Family Resources', url: 'https://www.crumilitary.org', kind: 'Ministry' }, { title: 'VA Accredited VSO Finder', url: 'https://www.va.gov/get-help-from-accredited-representative', kind: 'Benefits' }] },
  { id: 'addiction_family', cluster: 'service', label: 'Addiction Recovery or Loving Someone in Addiction', ref: 'Psalm 40:1-2', resources: [{ title: 'Celebrate Recovery (Christ-Centered Groups)', url: 'https://www.celebraterecovery.com', kind: 'Group' }, { title: 'SAMHSA National Helpline (800-662-4357)', url: 'https://www.samhsa.gov', kind: '24/7 Line' }, { title: 'Al-Anon / Families Anonymous Support', url: 'https://al-anon.org', kind: 'Family' }] },
  { id: 'storm', cluster: 'service', label: 'Severe Storm / Power or Heat Outage', ref: 'Psalm 46:1-3', resources: [{ title: 'Samaritan’s Purse U.S. Disaster Relief', url: 'https://www.samaritanspurse.org', kind: 'Relief' }, { title: 'Ready.gov Power & Storm Recovery', url: 'https://www.ready.gov', kind: 'Checklist' }, { title: '211 Emergency Shelter & Cooling/Warming Centers', url: 'https://www.211.org', kind: 'Local Aid' }] },
  ...EXTRA_CRISIS_PLAYBOOKS_8
];
export const CRISIS_PLAYBOOKS_40 = CRISIS_PLAYBOOKS_32;

const GROWTH_BRANCHES = [
  { id: 'first_steps', label: '1. First Steps', subtitle: 'New to faith, returning, or exploring', chainTo: 'daily_walk', chainLabel: 'Ready for a Daily Walk rhythm? →' },
  { id: 'daily_walk', label: '2. Daily Walk', subtitle: 'Monday–Saturday prayer & Scripture rhythm', chainTo: 'prayer_watch', chainLabel: 'Step into Prayer Watch intercession? →' },
  { id: 'prayer_watch', label: '3. Prayer Watch', subtitle: 'Interceding by first name for church needs', chainTo: 'experienced_hands', chainLabel: 'Ready to pour into someone else? →' },
  { id: 'experienced_hands', label: '4. Experienced Hands', subtitle: '21-Day Walking Partner Sprint & Mentoring', chainTo: '', chainLabel: '' }
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

export function resolveCrisisPlaybook(id) {
  const canonical = CRISIS_ALIASES[id] || id;
  return CRISIS_PLAYBOOKS_32.find(c => c.id === canonical) || CRISIS_PLAYBOOKS_32[0];
}

export function getGrowthState() {
  const base = {
    mode: 'growth', // 'growth' | 'cowalking' | 'shelter'
    activeBranch: 'daily_walk',
    bookmarkedBranch: 'daily_walk',
    activeCrisisId: 'grief',
    horizon: 'valley', // 'just_hit' | 'valley' | 'footing'
    heavyWaveUntil: 0,
    softenMajorHolidays: true,
    sprintStartedAt: 0,
    sprintPartnerName: '',
    walkedRoadOptInPending: false
  };
  const saved = readJson(GROWTH_STATE_KEY, {});
  return { ...base, ...(saved && typeof saved === 'object' ? saved : {}) };
}

export function saveGrowthState(patch) {
  const next = { ...getGrowthState(), ...patch };
  writeJson(GROWTH_STATE_KEY, next);
  return next;
}

export function getShepherdShelfStore() {
  return readJson(SHEPHERD_SHELF_KEY, { approvedByCrisis: {}, pendingDrafts: [] });
}

export function saveShepherdShelfStore(next) {
  writeJson(SHEPHERD_SHELF_KEY, next);
  return next;
}

export function getSermonBridgeStore() {
  return readJson(SERMON_BRIDGE_KEY, {
    title: 'Carrying One Another’s Burdens',
    scripture: 'Galatians 6:2',
    approved: true,
    steps: [
      'Monday: Pause 3 minutes to thank God for one neighbor who showed up for you.',
      'Wednesday: Pray by first name for two households carrying a heavy week.',
      'Friday: Send one no-reply-needed encouragement text or claim a 15-minute neighbor favor.'
    ]
  });
}

function isHolidaySoftLandingActive(gs) {
  if (!gs.softenMajorHolidays) return false;
  const now = new Date();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  // Thanksgiving week (Nov 20-30), Christmas/Longest Night (Dec 18-28), Mother's/Father's Day windows
  return (m === 11 && d >= 20 && d <= 30) || (m === 12 && d >= 18 && d <= 28) || (m === 5 && d >= 8 && d <= 16) || (m === 6 && d >= 14 && d <= 22);
}

function speakTextCalmly(text) {
  try {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9;
      window.speechSynthesis.speak(u);
      showToast('Reading aloud calmly — tap again to stop.');
    }
  } catch { /* ignore */ }
}

export function renderPorchGrowthDoor(container, { onOpenHub } = {}) {
  if (!container) return;
  const cfg = getConfig();
  const gs = getGrowthState();
  const doorLabel = cfg.terminologyOverrides?.growthDoor || 'Next Steps & Growth';
  const waveActive = Boolean(gs.heavyWaveUntil && Date.now() < gs.heavyWaveUntil);
  const isShelter = gs.mode === 'shelter';

  const statusBadge = isShelter
    ? el('span', { class: 'badge badge-amber', text: 'Shelter Mode · Track Safely Held' })
    : waveActive
      ? el('span', { class: 'badge badge-amber', text: '🌊 Heavy Wave Quiet Window Active' })
      : gs.mode === 'cowalking'
        ? el('span', { class: 'badge badge-harbor', text: 'Co-Walking · Growth + Care Side-by-Side' })
        : el('span', { class: 'badge badge-emerald', text: 'Monday–Saturday Walk' });

  const trackChips = isShelter
    ? ['Sanctuary View', 'Hard Seasons', 'Biblical Lament', 'Zero Lost Progress']
    : ['First Steps', 'Daily Walk', 'Prayer Watch', 'Hard Seasons'];

  const card = el('section', {
    class: 'card card-spaced v3042-growth-door' + (isShelter ? ' v3042-sanctuary-card' : ''),
    id: 'l1-porch-growth',
    'aria-label': doorLabel
  }, [
    el('div', { class: 'v3043-growth-head' }, [
      el('div', { class: 'v3043-growth-lead' }, [
        el('span', { class: 'v3043-growth-icon-well', 'aria-hidden': 'true', text: isShelter ? '🕊️' : '🧭' }),
        el('div', {}, [
          statusBadge,
          el('h2', { class: 'block-gap-xs', text: isShelter ? 'Catch Your Breath & Heal' : doorLabel }),
          el('p', {
            class: 'muted',
            text: isShelter
              ? 'Your growth track is safely paused with zero lost progress. Open Walking Through Hard Seasons whenever you have bandwidth.'
              : 'Four unhurried Monday–Saturday tracks, Honest Questions for your pastor, and Walking Through Hard Seasons when life hits hard.'
          }),
          el('div', { class: 'v3043-track-chips' }, trackChips.map(lbl => el('button', {
            type: 'button',
            class: 'v3043-track-chip',
            text: lbl,
            onClick: (ev) => {
              ev.stopPropagation();
              const y = typeof window !== 'undefined' ? window.scrollY : 0;
              const target = /Crisis|Sanctuary|Lament|Hard Seasons/i.test(lbl)
                ? { view: 'heal' }
                : /First Steps/i.test(lbl)
                  ? { view: 'growth', branch: 'first_steps' }
                  : /Daily Walk/i.test(lbl)
                    ? { view: 'growth', branch: 'daily_walk' }
                    : /Prayer Watch/i.test(lbl)
                      ? { view: 'growth', branch: 'prayer_watch' }
                      : {};
              if (typeof onOpenHub === 'function') onOpenHub(target);
              if (typeof window !== 'undefined') requestAnimationFrame(() => window.scrollTo(0, y));
            }
          })))
        ])
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          id: 'v3042-open-growth-btn',
          class: isShelter ? 'btn btn-amber btn-sm' : 'btn v3043-growth-cta btn-sm',
          text: isShelter ? 'Open Sanctuary →' : ('Open ' + doorLabel + ' →'),
          onClick: () => {
            const y = typeof window !== 'undefined' ? window.scrollY : 0;
            if (typeof onOpenHub === 'function') onOpenHub({});
            if (typeof window !== 'undefined') requestAnimationFrame(() => window.scrollTo(0, y));
          }
        })
      ])
    ])
  ]);

  // Lift Next Steps & Growth directly above the collapsed "More in Porch" drawer
  const moreSummary = [...container.querySelectorAll('summary')].find(sm => /More in Porch/i.test(sm.textContent || ''));
  const moreDetails = moreSummary ? moreSummary.closest('details') : null;
  if (moreDetails && moreDetails.parentNode) {
    const targetNode = (moreDetails.parentNode.classList?.contains('card') && moreDetails.parentNode.parentNode === container)
      ? moreDetails.parentNode
      : moreDetails;
    targetNode.parentNode.insertBefore(card, targetNode);
  } else {
    container.appendChild(card);
  }
}

export function renderNextStepsGrowthHub(container, { onOpen7StepWalk = null, onOpenSayThanks = null, onOpenWalkingPartner = null, onOpenPastorTalk = null, initialView = null, initialBranch = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const dna = getChurchDNA();
  const churchName = tenant?.name || dna.churchName || 'Your Church';
  const churchWebsite = tenant?.websiteUrl || cfg.websiteUrl || '';
  const host = el('div', { class: 'data-list', id: 'v3042-growth-hub' });

  if (initialBranch) saveGrowthState({ activeBranch: initialBranch });
  let activeView = initialView || (getGrowthState().mode === 'shelter' ? 'heal' : 'growth');
  let activeCluster = 'all';
  let crisisQuery = '';
  let timerSecondsLeft = 0;
  let timerHandle = null;

  const stopTimer = () => {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  };

  const renderCrisisPlaybookPanel = (crisis, gs, draw) => {
    const shelf = getShepherdShelfStore();
    const approvedExtra = shelf.approvedByCrisis?.[crisis.id] || [];
    const allResources = [...approvedExtra, ...(crisis.resources || [])].slice(0, 4);
    const isSensitive = SENSITIVE_CRISIS_IDS.has(crisis.id);

    const isDvGuide = crisis.id === 'dv';
    const isSvcGuide = crisis.cluster === 'service' && crisis.id !== 'storm' && crisis.id !== 'addiction_family';
    const isWorkGuide = crisis.cluster === 'work' || crisis.id === 'sports_betting_ruin';
    const isHealthGuide = crisis.cluster === 'health';

    const phaseMap = {
      just_hit: {
        title: '0–72 Hours (Just Hit) — Immediate Grounding',
        prompt: isDvGuide
          ? 'Physical safety comes first. Use Quick Exit anytime, skip joint couples counseling, and reach 911, a 24/7 DV advocate, or an Ordained Pastor privately.'
          : isSvcGuide
            ? 'Decompress before making big decisions: hydrate, eat something simple, protect sleep, and reach a confidential peer line or pastor if the weight spikes.'
            : isWorkGuide
              ? 'Protect basic household essentials first (food, utilities, housing, work transport) and bring the pressure to one trusted leader—zero shame.'
              : 'Turn to God honestly—even a three-word prayer counts. Drink water, eat something simple, and let one trusted person handle updates today.'
      },
      valley: {
        title: 'Weeks 2–3 (After the Dust Settles) — Honest Lament',
        prompt: isDvGuide
          ? 'Move at a safe, steady pace—secure vital IDs, keys, and private contact channels alongside a trained advocate (' + crisis.ref + ').'
          : isSvcGuide
            ? 'Delayed adrenaline crashes and rough sleep often hit 2–3 weeks after a heavy incident. Stay close to peers who get the job (' + crisis.ref + ').'
            : isWorkGuide
              ? 'Map a simple 1-page list of due dates, check 211/county relief, and tap a Neighbor Pro for resume or budget backup (' + crisis.ref + ').'
              : isHealthGuide
                ? 'As care shifts into a marathon, let one trusted point-person field updates and accept sealed groceries, rides, or respite breaks (' + crisis.ref + ').'
                : 'Initial adrenaline fades right as outreach quiets down. Bring raw fatigue honestly to God without forcing cheerfulness (' + crisis.ref + ').'
      },
      week6_crash: {
        title: 'Weeks 6–8 (Second Wave) — When Others Move On',
        prompt: 'Weeks 6–8 often feel heavier than Week 1 because the outside world assumes life is back to normal. Pace yourself and lean on steady peer or counselor support.'
      },
      footing: {
        title: 'Months 3–6 (Rebuilding) — One Rhythm at a Time',
        prompt: 'Good weeks and sudden heavy waves both belong here. Tackle paperwork one small call at a time and rebuild one unhurried weekly rhythm.'
      },
      anniversary_wall: {
        title: 'Months 11–12 (First Year) — Tender Dates & Holidays',
        prompt: 'The weeks leading up to anniversaries, birthdays, or holidays often stir body-level stress before the date arrives. Keep those weeks light with an easy exit plan.'
      },
      year2_endurance: {
        title: 'Year 2+ (Long Walk) — Steady Endurance',
        prompt: 'Long-haul seasons carry quieter, real weight after most people stop asking. Honor your actual bandwidth and walk at a sustainable pace (' + crisis.ref + ').'
      }
    };
    const activePhaseMeta = phaseMap[gs.horizon] || phaseMap.valley;
    const horizonCopy = { title: activePhaseMeta.title, prompt: activePhaseMeta.prompt, steps: [] };

    const nomTitle = el('input', { class: 'input', maxlength: '70', placeholder: 'Book, ministry, or podcast that carried you' });
    const nomUrl = el('input', { class: 'input', maxlength: '140', placeholder: 'Optional https:// link (reviewed by pastor before publishing)' });

    const box = el('div', { class: 'card' + (gs.mode === 'shelter' ? ' v3042-sanctuary-card' : ''), id: 'v3042-active-playbook' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'r3-quiet-status', text: '100% Device-Local · Zero Auto-Alert' }),
          el('h3', { class: 'block-gap-xs', text: crisis.label })
        ]),
        el('div', { class: 'stack-row' }, [
          isSensitive ? el('button', {
            type: 'button',
            id: 'v3042-quick-exit-btn',
            class: 'btn btn-rose btn-sm',
            text: 'Quick Exit ×',
            onClick: () => {
              saveGrowthState({ activeCrisisId: 'grief' });
              crisisQuery = '';
              activeView = 'growth';
              showToast('Recent crisis view cleared from screen ✓');
              draw();
            }
          }) : null
        ].filter(Boolean))
      ]),

      // 6-Phase Recovery Cliff Slider
      el('div', { class: 'v3042-horizon-bar block-gap-sm', id: 'v3042-horizon-slider' }, SIX_RECOVERY_PHASES.map(h => el('button', {
        type: 'button',
        'data-horizon': h.k,
        class: gs.horizon === h.k ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: h.l,
        onClick: () => { const sc = document.querySelector('.shell-body'); const top = sc ? sc.scrollTop : 0; saveGrowthState({ horizon: h.k }); draw(); if (sc) requestAnimationFrame(() => { sc.scrollTop = top; }); }
      }))),

      el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
        el('strong', { text: horizonCopy.title + ': ' }),
        el('span', { text: horizonCopy.prompt })
      ]),
      (() => { const mSlot = el('div', { id: 'v3051-matrix-host', class: 'block-gap-sm r3-flat-playbook-slot' }); renderPlaybookWaveBEnhancements(mSlot, crisis, { memberOnly: true }); return mSlot; })(),

      el('ul', { class: 'data-list block-gap-xs' }, horizonCopy.steps.map(st => el('li', { class: 'muted', text: st }))),

      (() => {
        const pack = resolveRegionalSeedPack(getChurchDNA(), getConfig(), getTenant());
        const tagText = String((crisis.id || "") + " " + (crisis.label || "") + " " + (crisis.cluster || ""));
        const isFinancial = crisis.cluster === "financial" || /job|layoff|utility|housing|debt|financial/i.test(tagText);
        const isServiceTrauma = crisis.cluster === "service" || /law|police|correction|fire|ems|responder|critical|combat|veteran|military|gold_star|moral_injury|trauma|storm/i.test(tagText);
        const isSafetyDv = /dv|domestic|abuse|safety|violence/i.test(tagText);
        const isHealthCare = crisis.cluster === "health" || /dementia|caregiver|aging|senior|hospital|cancer|diagnosis/i.test(tagText);
        const isMn = (getTenant()?.stateCode || pack?.stateCode || "MN") === "MN";
        const livePartners = isFinancial ? getAidPartners(getChurchDNA()).slice(0, 3) : [];
        const stateLinks = [
          ...(isServiceTrauma ? [
            { title: "Safe Call Now (206-459-3020)", kind: "24/7 First-Responder Peer Crisis Line", url: "tel:2064593020" },
            { title: "Copline (1-800-267-5463)", kind: "24/7 Confidential Law Enforcement Peer Line", url: "tel:18002675463" },
            { title: "Frontline Helpline (1-866-676-7500)", kind: "24/7 Responder & Family Peer Support", url: "tel:18666767500" },
            { title: "Veterans Crisis Line (988, Press 1)", kind: "24/7 Confidential Veteran Support (Text 838255)", url: "tel:988" },
            ...(isMn ? [
              { title: "MN Metro CISM Team (612-347-5710)", kind: "24/7 Critical-Incident Peer Debriefing", url: "tel:6123475710" },
              { title: "MnFIRE Helpline (888-784-6634)", kind: "24/7 Minnesota Firefighter Peer Support", url: "tel:8887846634" }
            ] : []),
            { title: "Disaster Distress Helpline (1-800-985-5990)", kind: "24/7 Traumatic-Event Call/Text Support", url: "tel:18009855990" }
          ] : []),
          ...(isSafetyDv ? [
            { title: "National Domestic Violence Hotline (1-800-799-7233)", kind: "24/7 Confidential Safety Plan (Text START to 88788)", url: "tel:18007997233" },
            ...(isMn ? [{ title: "MN Day One Crisis Line (1-866-223-1111)", kind: "24/7 Minnesota Shelter & Safety Advocacy", url: "tel:18662231111" }] : [])
          ] : []),
          ...(isHealthCare ? [{ title: pack.stateAgingLabel, kind: "Local Respite, Caregiver & Mobility Support", url: pack.stateAgingUrl }] : []),
          ...(/combat|veteran|military|gold_star|moral_injury/i.test(tagText) ? [{ title: pack.stateVsoLabel, kind: "Accredited Veteran Benefits & Family Support", url: pack.stateVsoUrl }] : []),
          ...(isFinancial ? [
            { title: pack.state211Label, kind: "Local Food, Housing & Utility Directory", url: pack.state211Url },
            { title: pack.stateUtilityLabel, kind: "State Energy & Shutoff Protection", url: pack.stateUtilityUrl }
          ] : [{ title: pack.state211Label, kind: "Also need food, rent, or utility help? (211)", url: pack.state211Url }])
        ];
        const statusCls = { Open: "badge badge-emerald", Thin: "badge badge-amber", Full: "badge badge-rose" };
        return el("details", { class: "card v307-tool-drawer block-gap-sm", id: "v307-playbook-local-resources" }, [
          el("summary", { text: "\u{1F4CD} Local & " + pack.stateCode + " Resources (" + pack.cityLabel + ") \u25BE" }),
          el("div", { class: "data-list block-gap-xs" }, [
            ...livePartners.map(lp => el("div", { class: "data-row" }, [
              el("div", {}, [
                el("strong", { text: lp.name + " (" + lp.category + ")" }),
                el("p", { class: "muted", text: lp.note })
              ]),
              lp.url
                ? el("a", { class: "btn btn-neutral btn-sm", href: lp.url, target: "_blank", rel: "noopener noreferrer", text: "Open \u2197" })
                : el("span", { class: statusCls[lp.status] || "badge", text: lp.status === "Thin" ? "Capacity: Limited" : ("Capacity: " + lp.status) })
            ])),
            ...stateLinks.map(sl => el("div", { class: "data-row" }, [
              el("div", {}, [
                el("strong", { text: sl.title }),
                el("p", { class: "muted", text: sl.kind })
              ]),
              el("a", { class: "btn btn-harbor btn-sm", href: sl.url, target: "_blank", rel: "noopener noreferrer", text: "Local Portal \u2197" })
            ]))
          ])
        ]);
      })(),
      el("details", { class: "card v307-tool-drawer block-gap-sm" }, [
        el("summary", { text: "📚 Vetted Books & Articles (" + allResources.length + ") ▾" }),
        el('div', { class: 'data-list block-gap-xs' }, allResources.map(r => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: r.title }),
            el('p', { class: 'muted', text: r.kind || 'Vetted Resource' })
          ]),
          el('a', { class: 'btn btn-neutral btn-sm', href: r.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open ↗' })
        ])))
      ]),

      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: 'Let a Pastor / Care Lead Know (Optional)',
          onClick: () => { if (typeof onOpenPastorTalk === 'function') onOpenPastorTalk(); else showToast('Private Pastor Check-In ready on Porch.'); }
        })
      ]),

      el('details', { class: 'block-gap-sm' }, [
        el('summary', { class: 'v285-drawer-summary', text: 'Walked this road before? Privately nominate a helpful resource for ' + churchName }),
        el('div', { class: 'stack-row block-gap-xs' }, [nomTitle, nomUrl]),
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm block-gap-xs',
          text: 'Send to Pastor Approval Queue',
          onClick: () => {
            const t = nomTitle.value.trim();
            if (!t) { showToast('Enter a resource title first.'); return; }
            const u = nomUrl.value.trim();
            const safeUrl = /^https:\/\//i.test(u) ? u : 'https://www.aacc.net';
            const cur = getShepherdShelfStore();
            cur.pendingDrafts = [...(cur.pendingDrafts || []), { id: 'nom_' + Date.now(), crisisId: crisis.id, crisisLabel: crisis.label, title: t, url: safeUrl, kind: 'Member Nomination', source: 'member_nomination' }];
            saveShepherdShelfStore(cur);
            nomTitle.value = '';
            nomUrl.value = '';
            showToast('Sent privately to Pastor Approval Queue ✓');
          }
        })
      ]),

      el('div', { class: 'notice-bar block-gap-sm' }, [
        el('strong', { text: '988 / 911 & Clinical Boundary: ' }),
        el('span', { text: 'Walking through an acute mental-health or safety crisis? Call or text 988 or 911 right away—then let your pastor walk beside you in the days after. Splice offers pastoral care and vetted links, not clinical therapy.' })
      ])
    ]);
    return box;
  };

  const draw = () => {
    stopTimer();
    clear(host);
    const gs = getGrowthState();
    const waveActive = Boolean(gs.heavyWaveUntil && Date.now() < gs.heavyWaveUntil);
    const holidaySoft = isHolidaySoftLandingActive(gs);

    // Top 3-State Oscillation & Mode Switcher
    const modeBar = el('div', { class: 'card' + (gs.mode === 'shelter' ? ' v3042-sanctuary-card' : '') }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge ' + (gs.mode === 'shelter' ? 'badge-amber' : (gs.mode === 'cowalking' ? 'badge-harbor' : 'badge-emerald')), text: gs.mode === 'shelter' ? 'Shelter Mode (Sanctuary View)' : (gs.mode === 'cowalking' ? 'Co-Walking (Growth + Care)' : 'Active Growth') }),
          el('p', { class: 'muted block-gap-xs', text: gs.mode === 'shelter' ? ('Your ' + gs.bookmarkedBranch.replace('_', ' ') + ' track is safely held right where you left it.') : 'Good weeks and sudden heavy waves both belong here. Stepping into a wave never erases your growth.' })
        ]),
        el('div', { class: 'stack-row' }, [
          gs.mode !== 'shelter' ? el('button', {
            type: 'button',
            id: 'v3042-heavy-wave-btn',
            class: 'btn btn-amber btn-sm',
            text: waveActive ? '🌊 Heavy Wave Quiet Window (48h) ✓' : '🌊 Heavy Wave Today',
            onClick: () => {
              saveGrowthState({ heavyWaveUntil: Date.now() + 48 * 3600000 });
              activeView = 'wave';
              showToast('48-hour quiet wave window set — your Growth track is untouched ✓');
              draw();
            }
          }) : null,
          gs.mode !== 'shelter' ? el('button', {
            type: 'button',
            id: 'v3042-shelter-enter-btn',
            class: 'btn btn-neutral btn-sm',
            text: 'Life Hit Hard — Pause Track',
            onClick: () => {
              saveGrowthState({ mode: 'shelter', bookmarkedBranch: gs.activeBranch });
              activeView = 'heal';
              showToast('Shelter Mode active — growth safely held with zero lost progress ✓');
              draw();
            }
          }) : el('button', {
            type: 'button',
            id: 'v3042-step-back-in-btn',
            class: 'btn btn-emerald btn-sm',
            text: 'Step Back In (Co-Walking) →',
            onClick: () => {
              saveGrowthState({ mode: 'cowalking', activeBranch: gs.bookmarkedBranch || 'daily_walk' });
              activeView = 'growth';
              showToast('Co-Walking active — your Growth track & Care Shelf now sit side-by-side ✓');
              draw();
            }
          })
        ].filter(Boolean))
      ])
    ]);
    host.appendChild(modeBar);

    // Holiday & Tender-Date Soft Landing Banner
    if (holidaySoft || gs.mode !== 'growth') {
      const holBtn = el('button', {
        type: 'button',
        class: gs.softenMajorHolidays ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: gs.softenMajorHolidays ? '✓ Soften Major Holidays & Tender Dates: ON' : '○ Soften Major Holidays: OFF',
        onClick: () => { saveGrowthState({ softenMajorHolidays: !getGrowthState().softenMajorHolidays }); draw(); }
      });
      host.appendChild(el('div', { class: 'notice-bar' }, [
        el('strong', { text: holidaySoft ? '🕯️ Quiet Holiday / Longest Night Window: ' : '🕯️ Tender Dates & Holiday Soft Landing: ' }),
        el('span', { text: 'Heavy holidays and anniversaries automatically soften prompts and mute volunteer nudges. ' }),
        holBtn
      ]));
    }

    // Main View Tabs (kept calm in Shelter Mode)
    const viewTabs = el('div', { class: 'v307-seg-tabs' }, [
      el('button', {
        type: 'button',
        id: 'v3042-tab-growth',
        class: activeView === 'growth' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '🌱 Growth',
        onClick: () => { activeView = 'growth'; draw(); }
      }),
      el('button', {
        type: 'button',
        id: 'v3042-tab-heal',
        class: activeView === 'heal' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '🕊️ Crisis Guides',
        onClick: () => { activeView = 'heal'; draw(); }
      }),
      el('button', {
        type: 'button',
        id: 'v3043-tab-questions',
        class: activeView === 'questions' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '❓ Questions',
        onClick: () => { activeView = 'questions'; draw(); }
      }),
      waveActive ? el('button', {
        type: 'button',
        id: 'v3042-tab-wave',
        class: activeView === 'wave' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '🌊 Ride the Wave (3–5 Min)',
        onClick: () => { activeView = 'wave'; draw(); }
      }) : null
    ].filter(Boolean));
    host.appendChild(viewTabs);

    if (activeView === 'questions') {
      renderHonestQuestionsMemberPanel(host, { onOpenPastorTalk, redraw: draw });
      return;
    }

    if (activeView === 'wave') {
      const waveText = 'You are not going backward. Grief and heavy days come in waves. Take three slow breaths, read Psalm 34:18, and let serving wait for 48 hours.';
      host.appendChild(el('div', { class: 'card v3042-sanctuary-card', id: 'v3042-wave-screen' }, [
        el('h2', { text: '🌊 Ride the Wave (3–5 Minutes)' }),
        el('p', { class: 'block-gap-xs', text: waveText }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🔊 Read Aloud Calmly', onClick: () => speakTextCalmly(waveText) }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open My Crisis Guide →', onClick: () => { activeView = 'heal'; draw(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Back to Growth Rhythm', onClick: () => { activeView = 'growth'; draw(); } })
        ])
      ]));
      return;
    }

    if (activeView === 'heal') {
      const searchIn = el('input', {
        class: 'input',
        id: 'v3042-crisis-search',
        value: crisisQuery,
        placeholder: 'Search crisis guides (e.g., grief, caregiving, layoff, storm)...'
      });
      const CAT_VISUALS = [
        { id: CRISIS_CLUSTERS[0]?.id || 'loss', ico: '🕊️', title: 'Loss & Grief', hint: 'Bereavement, widowhood, miscarriage' },
        { id: CRISIS_CLUSTERS[1]?.id || 'health', ico: '🩺', title: 'Health & Caregiving', hint: 'Diagnosis, hospital, dementia' },
        { id: CRISIS_CLUSTERS[2]?.id || 'family', ico: '🏡', title: 'Family & Home', hint: 'Marriage, safety, parenting, foster' },
        { id: CRISIS_CLUSTERS[3]?.id || 'financial', ico: '💼', title: 'Work & Stability', hint: 'Job loss, bills, legal, housing' },
        { id: CRISIS_CLUSTERS[4]?.id || 'service', ico: '🛡️', title: 'Trauma, Service & Storms', hint: 'Responders, veterans, recovery' }
      ];
      const gridHost = el('div', { class: 'v3042-crisis-grid block-gap-sm', id: 'v3042-crisis-grid' });
      const drawCrisisGrid = () => {
        clear(gridHost);
        const hasFilter = activeCluster !== 'all' || Boolean(crisisQuery);
        if (!hasFilter) {
          gridHost.appendChild(el('div', { class: 'v307-cat-grid' }, CAT_VISUALS.map(cv => el('button', {
            type: 'button',
            class: 'v307-cat-tile',
            onClick: () => { activeCluster = cv.id; drawCrisisGrid(); }
          }, [
            el('span', { class: 'v307-cat-ico', text: cv.ico }),
            el('span', { class: 'v307-cat-title', text: cv.title }),
            el('span', { class: 'v307-cat-hint', text: cv.hint })
          ]))));
          return;
        }
        if (activeCluster !== 'all') {
          const curCat = CAT_VISUALS.find(x => x.id === activeCluster);
          gridHost.appendChild(el('div', { class: 'stack-row block-gap-xs' }, [
            el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '← All Categories', onClick: () => { activeCluster = 'all'; drawCrisisGrid(); } }),
            curCat ? el('strong', { text: curCat.ico + ' ' + curCat.title }) : null
          ].filter(Boolean)));
        }
        const filtered = CRISIS_PLAYBOOKS_32.filter(c => {
          if (activeCluster !== 'all' && c.cluster !== activeCluster) return false;
          if (crisisQuery && !(c.label.toLowerCase().includes(crisisQuery) || c.id.toLowerCase().includes(crisisQuery))) return false;
          return true;
        });
        filtered.forEach(c => {
          gridHost.appendChild(el('button', {
            type: 'button',
            'data-crisis-id': c.id,
            class: gs.activeCrisisId === c.id ? 'v307-guide-row is-active' : 'v307-guide-row',
            onClick: () => { saveGrowthState({ activeCrisisId: c.id }); draw(); requestAnimationFrame(() => { const elBox = document.getElementById('v3042-active-playbook'); if (elBox && typeof elBox.scrollIntoView === 'function') elBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); }); }
          }, [
            el('span', { text: c.label }),
            el('span', { class: 'muted', text: '›' })
          ]));
        });
      };
      searchIn.addEventListener('input', () => {
        crisisQuery = searchIn.value.trim().toLowerCase();
        drawCrisisGrid();
      });
      const clusterBar = el('div', { hidden: true });
      drawCrisisGrid();

      const activeCrisis = resolveCrisisPlaybook(gs.activeCrisisId);
      host.append(
        el('div', { class: 'card' }, [
          el('strong', { text: 'Walking Through Hard Seasons (Private, Calm, Self-Paced)' }),
          el('div', { class: 'block-gap-xs' }, [searchIn]),
          clusterBar,
          gridHost
        ]),
        renderCrisisPlaybookPanel(activeCrisis, gs, draw)
      );
      return;
    }

    // Active Growth View (4 Branching & Chaining Tracks)
    const branchBar = el('div', { class: 'stack-row', id: 'v3042-branch-bar' },
      GROWTH_BRANCHES.map(b => el('button', {
        type: 'button',
        'data-branch-id': b.id,
        class: gs.activeBranch === b.id ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: b.label,
        onClick: () => { const sc = document.querySelector('.shell-body'); const top = sc ? sc.scrollTop : 0; saveGrowthState({ activeBranch: b.id, bookmarkedBranch: b.id }); draw(); if (sc) requestAnimationFrame(() => { sc.scrollTop = top; }); }
      }))
    );
    host.appendChild(branchBar);

    const curBranch = GROWTH_BRANCHES.find(b => b.id === gs.activeBranch) || GROWTH_BRANCHES[1];
    const branchCard = el('div', { class: 'card', id: 'v3042-branch-content' });

    if (curBranch.id === 'first_steps') {
      branchCard.append(
        el('h3', { text: '1. First Steps — Rooted in Grace' }),
        el('p', { class: 'muted', text: 'Start with your own church’s pathway, then build a calm 5-minute daily Gospel reading rhythm.' }),
        el('div', { class: 'data-row block-gap-sm' }, [
          el('div', {}, [
            el('strong', { text: churchName + ' — Next Steps / Baptism / Groups' }),
            el('p', { class: 'muted', text: 'Slot #1 always points to your local church’s own pathway.' })
          ]),
          churchWebsite
            ? el('a', { class: 'btn btn-emerald btn-sm', href: churchWebsite, target: '_blank', rel: 'noopener noreferrer', text: 'Open Church Page ↗' })
            : el('span', { class: 'badge badge-emerald', text: 'Connected to ' + churchName })
        ]),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🤝 Request a 21-Day Walking Partner', onClick: () => { if (typeof onOpenWalkingPartner === 'function') onOpenWalkingPartner(); } })
        ])
      );
    } else if (curBranch.id === 'daily_walk') {
      const bridge = getSermonBridgeStore();
      const timerDisplay = el('strong', { id: 'v3042-timer-display', text: 'Pick 3, 5, or 10 minutes for distraction-free prayer' });
      const startTimer = mins => {
        stopTimer();
        timerSecondsLeft = mins * 60;
        const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
        timerDisplay.textContent = 'Quiet Prayer Timer: ' + fmt(timerSecondsLeft) + ' (Morning · Midday · Night)';
        timerHandle = setInterval(() => {
          timerSecondsLeft = Math.max(0, timerSecondsLeft - 1);
          timerDisplay.textContent = timerSecondsLeft > 0 ? ('Quiet Prayer Timer: ' + fmt(timerSecondsLeft)) : 'Amen — Quiet Prayer Complete ✓';
          if (timerSecondsLeft === 0) stopTimer();
        }, 1000);
      };

      branchCard.append(
        el('h3', { text: '2. Daily Walk — Monday–Saturday Rhythm' }),
        el('div', { class: 'card block-gap-sm' }, [
          el('strong', { text: '🙏 Quiet Prayer Timer' }),
          el('p', { class: 'muted block-gap-xs', text: 'Morning surrender · Midday intercession · Evening gratitude & reflection.' }),
          el('div', { class: 'stack-row block-gap-xs' }, [3, 5, 10].map(m => el('button', {
            type: 'button',
            class: 'chip-btn chip-compact',
            text: m + ' Min',
            onClick: () => startTimer(m)
          }))),
          el('div', { class: 'block-gap-xs' }, [timerDisplay])
        ]),
        el('div', { class: 'card block-gap-sm' }, [
          el('span', { class: 'badge badge-emerald', text: 'Sunday-to-Monday Bridge · Pastor-Approved' }),
          el('strong', { class: 'block-gap-xs', text: ' ' + bridge.title + ' (' + bridge.scripture + ')' }),
          el('ul', { class: 'data-list block-gap-xs' }, (bridge.steps || []).map(st => el('li', { class: 'muted', text: st })))
        ]),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '💌 Say Thanks (No Pressure)', onClick: () => { if (typeof onOpenSayThanks === 'function') onOpenSayThanks(); } })
        ])
      );
    } else if (curBranch.id === 'prayer_watch') {
      const watchItems = readJson(PRAYER_WATCH_KEY, [
        { id: 'pw1', firstName: 'Hannah', need: 'Peace before Thursday’s oncology follow-up', count: 2, prayed: false },
        { id: 'pw2', firstName: 'David', need: 'Wisdom during a sudden job transition', count: 5, prayed: false },
        { id: 'pw3', firstName: 'Answered Praise', need: 'Mrs. G. came home from rehab safely this week!', count: 9, prayed: false, answered: true }
      ]);

      branchCard.append(
        el('h3', { text: '3. Prayer Watch — First-Name Intercession' }),
        el('p', { class: 'muted', text: 'First names only. Coarse privacy bands prevent anyone from guessing who prayed until 3+ neighbors join in.' }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '🕊️ 2-Min Prayer Pause', onClick: () => { import('../layers/l1-porch-plus.js').then(m => m?.openTwoMinutePrayerPauseSheet?.()).catch(() => {}); } })
        ]),
        el('div', { class: 'data-list block-gap-sm', id: 'v3042-prayer-watch-list' }, watchItems.map((it, idx) => {
          const bandText = it.count >= 3 ? (it.count + ' neighbors prayed today') : 'Neighbors are praying today';
          return el('div', { class: 'data-row' }, [
            el('div', {}, [
              el('strong', { text: it.firstName + ' — ' + it.need }),
              el('p', { class: 'muted', text: (it.answered ? '✨ Answered Prayer · ' : '') + bandText })
            ]),
            el('button', {
              type: 'button',
              class: it.prayed ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
              text: it.prayed ? 'Prayed ✓' : 'I Prayed 🙏',
              onClick: () => {
                if (it.prayed) return;
                watchItems[idx].prayed = true;
                watchItems[idx].count = (watchItems[idx].count || 0) + 1;
                writeJson(PRAYER_WATCH_KEY, watchItems);
                showToast('Added your prayer silently ✓');
                draw();
              }
            })
          ]);
        }))
      );
    } else {
      branchCard.append(
        el('h3', { text: '4. Experienced Hands — Pouring Into Others' }),
        el('p', { class: 'muted', text: 'Time-boxed mentoring with clear finish lines—never an indefinite committee.' }),
        el('div', { class: 'card block-gap-sm' }, [
          el('strong', { text: '☕ 21-Day Walking Partner Sprint' }),
          el('p', { class: 'muted block-gap-xs', text: '3 coffees or 3 phone calls over 21 days with a newer believer—mutual opt-in to renew at Day 21.' }),
          el('button', {
            type: 'button',
            id: 'v3042-start-sprint-btn',
            class: gs.sprintStartedAt ? 'btn btn-emerald btn-sm' : 'btn btn-harbor btn-sm',
            text: gs.sprintStartedAt ? '21-Day Sprint Active ✓' : 'Start a 21-Day Sprint ✓',
            onClick: () => {
              saveGrowthState({ sprintStartedAt: Date.now() });
              showToast('21-Day Walking Partner Sprint logged ✓');
              draw();
            }
          })
        ]),
        el('div', { class: 'card block-gap-sm' }, [
          el('strong', { text: '🕊️ Walked-This-Road Peer Encourager (Pastor-Discerned)' }),
          el('p', { class: 'muted block-gap-xs', text: 'Have you walked through a hard road and feel genuinely ready to encourage someone else? Pastors always hold a brief, caring readiness chat first—zero rush.' }),
          el('button', {
            type: 'button',
            class: gs.walkedRoadOptInPending ? 'btn btn-neutral btn-sm' : 'btn btn-emerald btn-sm',
            text: gs.walkedRoadOptInPending ? 'Readiness Chat Requested ✓' : 'Raise Hand for Readiness Chat',
            onClick: () => {
              saveGrowthState({ walkedRoadOptInPending: true });
              showToast('Sent quietly to Care Desk for a warm readiness chat ✓');
              draw();
            }
          })
        ])
      );
    }

    if (curBranch.chainTo) {
      branchCard.appendChild(el('div', { class: 'block-gap-md' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-neutral btn-sm',
          text: curBranch.chainLabel,
          onClick: () => { saveGrowthState({ activeBranch: curBranch.chainTo, bookmarkedBranch: curBranch.chainTo }); draw(); }
        })
      ]));
    }

    host.appendChild(branchCard);

    // Co-Walking Side-by-Side Bookmark
    if (gs.mode === 'cowalking') {
      const bm = resolveCrisisPlaybook(gs.activeCrisisId);
      host.appendChild(el('div', { class: 'card', id: 'v3042-cowalking-dock' }, [
        el('div', { class: 'wp-hero-top' }, [
          el('div', {}, [
            el('span', { class: 'badge badge-harbor', text: 'Co-Walking Side Drawer' }),
            el('strong', { class: 'block-gap-xs', text: ' Bookmarked Road: ' + bm.label })
          ]),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open Playbook →', onClick: () => { activeView = 'heal'; draw(); } })
        ])
      ]));
    }
  };

  draw();
  container.appendChild(host);
}

export function renderCareDeskShepherdsShelfSheet(container) {
  if (!container) return;
  const dna = getChurchDNA();
  const host = el('div', { class: 'data-list', id: 'v3042-care-desk-shelf' });
  let selectedCrisisId = 'widowhood';

  const draw = () => {
    clear(host);
    const shelf = getShepherdShelfStore();
    const bridge = getSermonBridgeStore();

    const crisisSel = el('select', { class: 'input', id: 'v3042-desk-crisis-select' },
      CRISIS_PLAYBOOKS_32.map(c => el('option', { value: c.id, text: c.label, selected: c.id === selectedCrisisId ? '' : undefined }))
    );
    crisisSel.addEventListener('change', () => { selectedCrisisId = crisisSel.value; });

    const scoutBtn = el('button', {
      type: 'button',
      id: 'v3042-ai-scout-btn',
      class: 'btn btn-emerald btn-sm',
      text: '✨ Suggest Fresh Resources (AI Draft · Pastor Approval Required)',
      onClick: async () => {
        const crisis = resolveCrisisPlaybook(selectedCrisisId);
        scoutBtn.disabled = true;
        scoutBtn.textContent = 'Drafting for Pastor Review...';
        let drafts = [];
        try {
          const resp = await fetch('/api/ai/shepherd-shelf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ crisisId: crisis.id, crisisLabel: crisis.label, polity: dna.polity?.tradition || 'local church', language: 'en' })
          });
          if (resp.ok) {
            const j = await resp.json();
            if (Array.isArray(j.resources)) drafts = j.resources;
          }
        } catch { /* fallback below */ }
        if (!drafts.length) {
          drafts = [{ title: 'Local Pastor-Vetted Counselor & ' + crisis.label + ' Guide', url: 'https://www.aacc.net', kind: 'AI Draft · Needs Approval' }];
        }
        const cur = getShepherdShelfStore();
        const added = drafts.map((d, i) => ({
          id: 'ai_' + Date.now() + '_' + i,
          crisisId: crisis.id,
          crisisLabel: crisis.label,
          title: d.title,
          url: /^https:\/\//i.test(String(d.url || '')) ? d.url : 'https://www.aacc.net',
          kind: d.kind || 'AI Draft',
          source: 'workers_ai_draft'
        }));
        cur.pendingDrafts = [...added, ...(cur.pendingDrafts || [])];
        saveShepherdShelfStore(cur);
        showToast('Added ' + added.length + ' draft(s) to Needs Pastor Approval queue ✓');
        draw();
      }
    });

    const pendingNodes = (shelf.pendingDrafts || []).length
      ? shelf.pendingDrafts.map(d => el('div', { class: 'data-row' }, [
          el('div', {}, [
            el('strong', { text: d.title }),
            el('p', { class: 'muted', text: d.crisisLabel + ' · ' + d.kind + ' · Needs Pastor Approval' })
          ]),
          el('div', { class: 'stack-row' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-emerald btn-sm',
              text: 'Approve ✓',
              onClick: () => {
                const cur = getShepherdShelfStore();
                cur.approvedByCrisis = cur.approvedByCrisis || {};
                cur.approvedByCrisis[d.crisisId] = [{ title: d.title, url: d.url, kind: 'Pastor-Approved' }, ...(cur.approvedByCrisis[d.crisisId] || [])];
                cur.pendingDrafts = (cur.pendingDrafts || []).filter(x => x.id !== d.id);
                saveShepherdShelfStore(cur);
                showToast('Published to ' + d.crisisLabel + ' playbook ✓');
                draw();
              }
            }),
            el('button', {
              type: 'button',
              class: 'btn btn-neutral btn-sm',
              text: 'Dismiss',
              onClick: () => {
                const cur = getShepherdShelfStore();
                cur.pendingDrafts = (cur.pendingDrafts || []).filter(x => x.id !== d.id);
                saveShepherdShelfStore(cur);
                draw();
              }
            })
          ])
        ]))
      : [el('p', { class: 'muted', text: 'No pending drafts — pick any of the ' + CRISIS_PLAYBOOKS_32.length + ' crisis guides above to scout fresh resources.' })];

    // Sunday-to-Monday Sermon Auto-Bridge
    const sermonTitleIn = el('input', { class: 'input', id: 'v3042-sermon-title', value: bridge.title || '', placeholder: 'Sunday Sermon Title' });
    const sermonRefIn = el('input', { class: 'input', id: 'v3042-sermon-ref', value: bridge.scripture || '', placeholder: 'Scripture Reference (e.g., Psalm 23)' });
    const genBridgeBtn = el('button', {
      type: 'button',
      id: 'v3042-sermon-gen-btn',
      class: 'btn btn-harbor btn-sm',
      text: '✨ Draft 3 Monday–Saturday Steps',
      onClick: async () => {
        const title = sermonTitleIn.value.trim() || 'Sunday Message';
        const scripture = sermonRefIn.value.trim() || 'Galatians 6:2';
        let steps = [
          'Monday: Reflect 3 minutes on ' + scripture + ' and thank God for one neighbor.',
          'Wednesday: Pray by first name for two church households carrying a heavy week.',
          'Friday: Send one no-reply-needed encouragement text or claim a 15-min favor.'
        ];
        try {
          const resp = await fetch('/api/ai/sermon-to-street', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sermonTitle: title, themeText: scripture })
          });
          if (resp.ok) {
            const j = await resp.json();
            if (Array.isArray(j.steps) && j.steps.length >= 3) steps = j.steps.slice(0, 3);
          }
        } catch { /* fallback */ }
        writeJson(SERMON_BRIDGE_KEY, { title, scripture, approved: true, steps });
        showToast('Sunday-to-Monday Bridge published to Daily Walk ✓');
        draw();
      }
    });

    host.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: '🛡️ Pastor-Directed AI Guardrail: ' }),
        el('span', { text: 'Splice AI assists pastors with resource scouting and sermon bridges—never member-facing counseling. Zero PII is sent to the model, and nothing publishes without your Approve tap.' })
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '1. Walking Through Hard Seasons (Crisis Guides)' }),
        el('div', { class: 'stack-row block-gap-xs' }, [crisisSel, scoutBtn]),
        el('div', { class: 'data-list block-gap-sm' }, pendingNodes)
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '2. Sunday-to-Monday Sermon Auto-Bridge' }),
        el('div', { class: 'stack-row block-gap-xs' }, [sermonTitleIn, sermonRefIn, genBridgeBtn]),
        el('ul', { class: 'data-list block-gap-xs' }, (bridge.steps || []).map(st => el('li', { class: 'muted', text: st })))
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '3. Care-to-Community Rhythm & Milestone Pings' }),
        el('div', { class: 'data-list block-gap-xs' }, [
          el('div', { class: 'data-row' }, [
            el('div', {}, [el('strong', { text: 'Carried Right Now (Protected from Serving Asks)' }), el('p', { class: 'muted', text: 'Active Care Tides & Shelter Mode households automatically stay shielded from volunteer drafts.' })]),
            el('span', { class: 'badge badge-amber', text: 'Shield Active' })
          ]),
          el('div', { class: 'data-row' }, [
            el('div', {}, [el('strong', { text: '48-Hour Milestone Ping (Opt-In Tender Dates)' }), el('p', { class: 'muted', text: 'Suggested 1-line check-in: “Thinking of you and praying for you today, no need to reply.”' })]),
            el('span', { class: 'badge badge-emerald', text: 'Tactful Cadence' })
          ])
        ])
      ])
    );
  };

  draw();
  container.appendChild(host);
}


// === v30.4.3: HONEST QUESTIONS BOX (PASTOR FAQ + CRISIS TRIPWIRE) & SHEPHERD'S SHIELD (ECFA 2027 LEADER CARE) ===
const HONEST_Q_KEY = 'splice_v3043_honest_questions_v1';
const SHEPHERD_SHIELD_KEY = 'splice_v3043_shepherd_shield_v1';

const CRISIS_TRIPWIRE_PATTERNS = [
  'kill myself', 'end my life', 'suicide', 'suicidal', 'hurt myself', 'self-harm',
  'self harm', 'overdose', 'hitting me', 'beats me', 'domestic abuse', 'unsafe at home',
  'going to die', 'want to die'
];

export function detectHonestQuestionCrisis(text) {
  const low = String(text || '').toLowerCase();
  return CRISIS_TRIPWIRE_PATTERNS.some(p => low.includes(p));
}

export function getHonestQuestionsStore() {
  return readJson(HONEST_Q_KEY, {
    pending: [
      {
        id: 'hq_seed_1',
        question: 'How do I honor a difficult boss on Monday when they ask me to cut corners?',
        anonymous: true,
        senderName: '',
        createdAt: Date.now() - 86400000
      }
    ],
    publishedFaq: [
      {
        id: 'faq_seed_1',
        question: 'Is it okay to feel angry or numb toward God during grief?',
        answer: 'Yes. Over a third of the Psalms are honest laments—God invites our unfiltered sorrow rather than polished church answers (Psalm 34:18, Psalm 62:8).',
        publishedAt: Date.now() - 172800000
      }
    ]
  });
}

export function saveHonestQuestionsStore(next) {
  writeJson(HONEST_Q_KEY, next);
  return next;
}

export function getShepherdShieldStore() {
  return readJson(SHEPHERD_SHIELD_KEY, {
    leaderName: 'Lead Pastor',
    reviewQuarter: 'Q1 2027',
    lastVacation: '',
    nextPlannedRest: '',
    lifeGiving: '',
    draining: '',
    outsidePeers: '',
    offPlate: '',
    delegations: [
      { task: 'Weekly hospital & homebound visit coordination', owner: 'Care Lead', targetDate: '' },
      { task: 'Meal train & practical favor scheduling', owner: 'Deacon / Helper Lead', targetDate: '' },
      { task: 'First-time guest 6-week coffee follow-up', owner: 'Hospitality Lead', targetDate: '' }
    ],
    boardApprovedDate: ''
  });
}

export function saveShepherdShieldStore(next) {
  writeJson(SHEPHERD_SHIELD_KEY, next);
  return next;
}

function renderHonestQuestionsMemberPanel(host, { onOpenPastorTalk = null, redraw = null } = {}) {
  const store = getHonestQuestionsStore();
  const qInput = el('textarea', {
    class: 'input',
    id: 'v3043-hq-input',
    rows: '3',
    maxlength: '420',
    placeholder: 'Ask an honest Bible, sermon, or Monday-workplace question...'
  });
  const nameInput = el('input', {
    class: 'input',
    id: 'v3043-hq-name',
    maxlength: '50',
    placeholder: 'Optional first name (leave blank to stay 100% anonymous)'
  });
  const tripwireSlot = el('div', { id: 'v3043-hq-tripwire' });

  const submitBtn = el('button', {
    type: 'button',
    id: 'v3043-hq-submit-btn',
    class: 'btn btn-emerald btn-sm',
    text: 'Send to Pastor Box ✓',
    onClick: () => {
      clear(tripwireSlot);
      const q = qInput.value.trim();
      if (!q) { showToast('Write your question first.'); return; }
      if (detectHonestQuestionCrisis(q)) {
        tripwireSlot.appendChild(el('div', { class: 'notice-bar notice-rose block-gap-sm', id: 'v3043-crisis-tripwire-alert' }, [
          el('strong', { text: 'Immediate Support First (988 / 911): ' }),
          el('span', { text: 'It sounds like you or someone you love may be in urgent danger or deep distress. Please call or text 988 (or 911 for immediate danger) right now—do not wait in an anonymous Q&A queue.' }),
          el('div', { class: 'stack-row block-gap-xs' }, [
            el('button', {
              type: 'button',
              class: 'btn btn-amber btn-sm',
              text: 'Open Private Pastor Talk →',
              onClick: () => { if (typeof onOpenPastorTalk === 'function') onOpenPastorTalk(); }
            })
          ])
        ]));
        return;
      }
      const sender = nameInput.value.trim();
      const cur = getHonestQuestionsStore();
      cur.pending = [{
        id: 'hq_' + Date.now(),
        question: q,
        anonymous: !sender,
        senderName: sender,
        createdAt: Date.now()
      }, ...(cur.pending || [])];
      saveHonestQuestionsStore(cur);
      qInput.value = '';
      nameInput.value = '';
      showToast(sender ? 'Sent privately to your pastor ✓' : 'Sent anonymously to your pastor ✓');
      if (typeof redraw === 'function') redraw();
    }
  });

  host.append(
    el('div', { class: 'card', id: 'v3043-honest-questions-panel' }, [
      el('span', { class: 'badge badge-harbor', text: 'Zero-Shame Q&A · Human Pastor Only (Zero AI Doctrine)' }),
      el('h3', { class: 'block-gap-xs', text: '❓ Honest Questions Box' }),
      el('p', { class: 'muted', text: 'Ask about Sunday’s message, a tough Scripture passage, or a Monday workplace dilemma—anonymously or privately 1-on-1.' }),
      el('div', { class: 'block-gap-sm' }, [qInput]),
      el('div', { class: 'stack-row block-gap-xs' }, [nameInput, submitBtn]),
      tripwireSlot
    ]),
    el('div', { class: 'card', id: 'v3043-church-faq-shelf' }, [
      el('h3', { text: '📖 Pastor-Answered Church Q&A Shelf' }),
      el('div', { class: 'data-list block-gap-xs' },
        (store.publishedFaq || []).length
          ? store.publishedFaq.map(item => el('div', { class: 'data-row' }, [
              el('div', {}, [
                el('strong', { text: 'Q: ' + item.question }),
                el('p', { class: 'muted block-gap-xs', text: 'Pastor Answer: ' + item.answer })
              ])
            ]))
          : [el('p', { class: 'muted', text: 'Published pastor answers will appear here.' })]
      )
    ])
  );
}

export function renderCareDeskHonestQuestionsSheet(container) {
  if (!container) return;
  const host = el('div', { class: 'data-list', id: 'v3043-desk-hq' });

  const draw = () => {
    clear(host);
    const store = getHonestQuestionsStore();

    const pendingCards = (store.pending || []).length
      ? store.pending.map(q => {
          const ansIn = el('textarea', {
            class: 'input',
            rows: '2',
            'data-hq-answer-for': q.id,
            placeholder: 'Write a calm, pastoral answer in your own voice...'
          });
          return el('div', { class: 'card' }, [
            el('span', { class: 'badge badge-amber', text: q.anonymous ? 'Anonymous Question' : ('Private from ' + q.senderName) }),
            el('strong', { class: 'block-gap-xs', text: ' ' + q.question }),
            el('div', { class: 'block-gap-xs' }, [ansIn]),
            el('div', { class: 'stack-row block-gap-xs' }, [
              el('button', {
                type: 'button',
                class: 'btn btn-emerald btn-sm',
                'data-hq-publish-btn': q.id,
                text: 'Publish Anonymously to Church FAQ ✓',
                onClick: () => {
                  const ans = ansIn.value.trim();
                  if (!ans) { showToast('Write your answer first.'); return; }
                  const cur = getHonestQuestionsStore();
                  cur.publishedFaq = [{ id: 'faq_' + Date.now(), question: q.question, answer: ans, publishedAt: Date.now() }, ...(cur.publishedFaq || [])];
                  cur.pending = (cur.pending || []).filter(x => x.id !== q.id);
                  saveHonestQuestionsStore(cur);
                  showToast('Published anonymously to Church Q&A Shelf ✓');
                  draw();
                }
              }),
              el('button', {
                type: 'button',
                class: 'btn btn-neutral btn-sm',
                text: 'Mark Replied Privately',
                onClick: () => {
                  const cur = getHonestQuestionsStore();
                  cur.pending = (cur.pending || []).filter(x => x.id !== q.id);
                  saveHonestQuestionsStore(cur);
                  showToast('Marked replied privately ✓');
                  draw();
                }
              })
            ])
          ]);
        })
      : [el('p', { class: 'muted', text: 'No unanswered member questions in the queue right now.' })];

    host.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: 'Pastor Voice Only: ' }),
        el('span', { text: 'Members get answers in your church’s real pastoral voice rather than an AI chatbot. Publishing strips all sender names automatically.' })
      ]),
      el('h3', { text: 'Incoming Honest Questions (' + (store.pending || []).length + ')' }),
      ...pendingCards,
      el('div', { class: 'card' }, [
        el('h3', { text: 'Published Church FAQ (' + (store.publishedFaq || []).length + ')' }),
        el('div', { class: 'data-list block-gap-xs' }, (store.publishedFaq || []).map(f => el('div', { class: 'data-row' }, [
          el('div', {}, [el('strong', { text: f.question }), el('p', { class: 'muted', text: f.answer })])
        ])))
      ])
    );
  };

  draw();
  container.appendChild(host);
}

export function renderShepherdsShieldSheet(container) {
  if (!container) return;
  const tenant = getTenant();
  const churchName = tenant?.name || getChurchDNA().churchName || 'Our Church';
  const host = el('div', { class: 'data-list', id: 'v3043-shepherds-shield' });

  const draw = () => {
    clear(host);
    const data = getShepherdShieldStore();

    const mkField = (id, label, val, placeholder) => {
      const inp = el('input', { class: 'input', id, value: val || '', placeholder });
      return {
        node: el('div', { class: 'block-gap-xs' }, [el('label', { class: 'muted', for: id, text: label }), inp]),
        inp
      };
    };

    const _shieldPack = resolveRegionalSeedPack(getChurchDNA(), getConfig(), tenant);
    const _resolvedLeaderVal = (!data.leaderName || (data.leaderName === "Pastor Eli" && !_shieldPack.isBuiltInMnDemo)) ? _shieldPack.primaryLeader : data.leaderName;
    const fLeader = mkField("v3043-ss-leader", "Senior Leader / Pastor Name", _resolvedLeaderVal, "e.g., " + _shieldPack.primaryLeader);
    const fLife = mkField('v3043-ss-life', '1. Where are you finding life and joy in ministry right now?', data.lifeGiving, 'Teaching, discipling leaders, family rhythms...');
    const fDrain = mkField('v3043-ss-drain', '2. Where are you feeling drained or stretched thin?', data.draining, 'Admin bottlenecks, evening crises, unshared load...');
    const fRest = mkField('v3043-ss-rest', '3. Last real vacation & next protected week off / sabbatical target', data.nextPlannedRest, 'e.g., Last off: Oct 2026 · Next protected week: Mar 2027');
    const fPeers = mkField('v3043-ss-peers', '4. Who are your trusted peer pastors / mentors outside this church?', data.outsidePeers, 'Names or cohort for confidential peer accountability');
    const fOff = mkField('v3043-ss-off', '5. What needs to come off your plate this quarter?', data.offPlate, '3 recurring tasks or meetings to hand off');

    const delInputs = (data.delegations || []).slice(0, 3).map((d, idx) => {
      const tIn = el('input', { class: 'input', value: d.task || '', placeholder: 'Recurring task #' + (idx + 1) });
      const oIn = el('input', { class: 'input', value: d.owner || '', placeholder: 'Delegated to (Care Lead / Deacon)' });
      return { tIn, oIn, row: el('div', { class: 'stack-row block-gap-xs' }, [tIn, oIn]) };
    });

    const minutesPreview = el('div', { id: 'v3043-ss-minutes-slot' });

    const saveAll = (markApproved = false) => {
      const next = {
        ...data,
        leaderName: fLeader.inp.value.trim() || 'Lead Pastor',
        lifeGiving: fLife.inp.value.trim(),
        draining: fDrain.inp.value.trim(),
        nextPlannedRest: fRest.inp.value.trim(),
        outsidePeers: fPeers.inp.value.trim(),
        offPlate: fOff.inp.value.trim(),
        delegations: delInputs.map(d => ({ task: d.tIn.value.trim(), owner: d.oIn.value.trim(), targetDate: '' })),
        boardApprovedDate: markApproved ? new Date().toLocaleDateString() : data.boardApprovedDate
      };
      saveShepherdShieldStore(next);
      return next;
    };

    const renderMinutesCard = saved => {
      clear(minutesPreview);
      const delLines = (saved.delegations || []).filter(d => d.task).map(d => d.task + ' → ' + (d.owner || 'Care Team')).join(' | ');
      minutesPreview.appendChild(el('div', { class: 'card block-gap-sm', id: 'v3043-ecfa-minutes-card' }, [
        el('span', { class: 'badge badge-emerald', text: 'ECFA Standard 3 (Jan 1, 2027) · Board-Minutes Ready' }),
        el('h3', { class: 'block-gap-xs', text: churchName + ' — Annual Leader Care Plan Resolution' }),
        el('p', { class: 'muted', text: 'Leader: ' + saved.leaderName + ' · Review Date: ' + (saved.boardApprovedDate || new Date().toLocaleDateString()) }),
        el('p', { class: 'block-gap-xs', text: 'Protected Rest Rhythm: ' + (saved.nextPlannedRest || 'Scheduled with board approval') }),
        el('p', { class: 'block-gap-xs', text: 'Outside Peer Support: ' + (saved.outsidePeers || 'Confidential peer mentor designated') }),
        el('p', { class: 'block-gap-xs', text: '30-Day Bottleneck Delegations: ' + (delLines || '3 recurring tasks assigned to lay leaders') }),
        el('div', { class: 'stack-row block-gap-xs' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🖨️ Print for Board Minutes', onClick: () => { try { window.print(); } catch { /* ignore */ } } })
        ])
      ]));
    };

    host.append(
      el('div', { class: 'notice-bar notice-emerald' }, [
        el('strong', { text: 'ECFA Standard 3 (Excellence in Leader Care — Effective Jan 1, 2027): ' }),
        el('span', { text: 'Co-create a holistic Leader Care Plan with your board, review it quarterly, and record annual approval in board minutes.' })
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '1. Quarterly 5-Question Elder / Board Check-In' }),
        fLeader.node,
        fLife.node,
        fDrain.node,
        fRest.node,
        fPeers.node,
        fOff.node
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '2. 30-Day Bottleneck Delegation Audit (Hand Off 3 Tasks)' }),
        el('p', { class: 'muted', text: 'Name three recurring care or admin tasks to delegate to Care Leads or Deacons this month.' }),
        ...delInputs.map(d => d.row)
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          id: 'v3043-ss-save-btn',
          class: 'btn btn-harbor btn-sm',
          text: 'Save Leader Care Plan ✓',
          onClick: () => { saveAll(false); showToast('Leader Care Plan saved on this device ✓'); }
        }),
        el('button', {
          type: 'button',
          id: 'v3043-ss-minutes-btn',
          class: 'btn btn-emerald btn-sm',
          text: 'Generate Board-Minutes Summary (ECFA 2027)',
          onClick: () => { const saved = saveAll(true); renderMinutesCard(saved); showToast('Board-Minutes Leader Care Summary ready ✓'); }
        })
      ]),
      minutesPreview
    );

    if (data.boardApprovedDate) renderMinutesCard(data);
  };

  draw();
  
  host.appendChild(el('div', { class: 'card block-gap-sm', id: 'v3061-ecfa-board-card' }, [
    el('span', { class: 'badge badge-emerald', text: 'ECFA 2027 Leader Care Standard · Annual Board Approval' }),
    el('h3', { class: 'block-gap-xs', text: 'Board Minutes Resolution & 5-Point Annual Check' }),
    el('p', { class: 'muted', text: 'Covers collaborative care plan, healthy rhythms, external peer support outside the church, sabbatical schedule, and annual board review recorded in minutes.' }),
    el('button', {
      type: 'button',
      id: 'v3061-ecfa-minutes-btn',
      class: 'btn btn-emerald btn-sm block-gap-xs',
      text: 'Copy Board Minutes Approval Resolution ✓',
      onClick: async () => {
        const txt = 'RESOLVED: The Board reviewed and approved the annual Pastor & Leader Care Plan (including scheduled rest, external peer support, and family sustainability rhythms) for ' + new Date().getFullYear() + ', in alignment with ECFA Excellence in Leader Care standards.';
        try { await navigator.clipboard.writeText(txt); } catch {}
        showToast('Board minutes resolution copied ✓');
      }
    })
  ]));
  container.appendChild(host);
}
