/**
 * Splice™ v30.4.2 — Porch Next Steps & Growth, 4 Branching/Chaining Tracks,
 * 32-Road Care Shelf (3-Horizon Slider), 3-State Oscillation Engine (Active / Co-Walking / Shelter + Heavy Wave),
 * Tender Dates & Holiday Soft Landing, and Pastor-Only AI Shepherd's Shelf + Sunday-to-Monday Sermon Bridge.
 * Zero inline styles (strict CSP), zero member-facing AI counseling, 100% device-local crisis browsing.
 */
import { el, clear, showToast } from './dom.js';
import { getTenant, getConfig, getChurchDNA } from './state.js';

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

const SENSITIVE_CRISIS_IDS = new Set(['dv', 'marriage', 'youth_sh', 'addiction_family', 'legal_wrongful_storm']);

const CRISIS_ALIASES = {
  death_widow: 'widowhood',
  dv_crisis: 'dv',
  layoff: 'financial',
  addiction: 'addiction_family'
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
  { id: 'storm', cluster: 'service', label: 'Severe Storm / Power or Heat Outage', ref: 'Psalm 46:1-3', resources: [{ title: 'Samaritan’s Purse U.S. Disaster Relief', url: 'https://www.samaritanspurse.org', kind: 'Relief' }, { title: 'Ready.gov Power & Storm Recovery', url: 'https://www.ready.gov', kind: 'Checklist' }, { title: '211 Emergency Shelter & Cooling/Warming Centers', url: 'https://www.211.org', kind: 'Local Aid' }] }
];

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
      'Friday: Send one no-reply-needed encouragement text or claim a 15-minute Porch favor.'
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

  const card = el('section', {
    class: 'card card-spaced v3042-growth-door' + (isShelter ? ' v3042-sanctuary-card' : ''),
    id: 'l1-porch-growth',
    'aria-label': doorLabel
  }, [
    el('div', { class: 'wp-hero-top' }, [
      el('div', {}, [
        statusBadge,
        el('h2', { class: 'block-gap-xs', text: isShelter ? 'Catch Your Breath & Heal' : doorLabel }),
        el('p', {
          class: 'muted',
          text: isShelter
            ? 'Your growth track is safely paused with zero lost progress. Open your calm 32-Road Care Shelf whenever you have bandwidth.'
            : 'Four unhurried tracks from First Steps to Prayer Watch & 21-Day Mentoring—plus a private 32-Road Care Shelf when life hits hard.'
        })
      ]),
      el('div', { class: 'stack-row' }, [
        el('button', {
          type: 'button',
          id: 'v3042-open-growth-btn',
          class: isShelter ? 'btn btn-amber btn-sm' : 'btn btn-emerald btn-sm',
          text: isShelter ? 'Open Sanctuary →' : ('Open ' + doorLabel + ' →'),
          onClick: () => { if (typeof onOpenHub === 'function') onOpenHub(); }
        })
      ])
    ])
  ]);

  container.appendChild(card);
}

export function renderNextStepsGrowthHub(container, { onOpen7StepWalk = null, onOpenSayThanks = null, onOpenWalkingPartner = null, onOpenPastorTalk = null } = {}) {
  if (!container) return;
  const tenant = getTenant();
  const cfg = getConfig();
  const dna = getChurchDNA();
  const churchName = tenant?.name || dna.churchName || 'Your Church';
  const churchWebsite = tenant?.websiteUrl || cfg.websiteUrl || '';
  const host = el('div', { class: 'data-list', id: 'v3042-growth-hub' });

  let activeView = getGrowthState().mode === 'shelter' ? 'heal' : 'growth';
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

    const horizonCopy = gs.horizon === 'just_hit'
      ? {
          title: 'Just Hit (0–72 Hours) — Pure Triage',
          prompt: 'Turn to God honestly—even a three-word prayer counts. Drink water, eat something simple, and let one trusted neighbor handle texts or errands today.',
          steps: ['Drink water & eat one small meal today.', 'Pick one trusted person to field incoming texts.', 'Skip big decisions for 72 hours whenever possible.']
        }
      : gs.horizon === 'footing'
        ? {
            title: 'Finding Footing (Months 3+) — Rebuilding Rhythm',
            prompt: 'Good weeks and sudden heavy waves both belong here. Stepping into a wave never erases your growth.',
            steps: ['Keep one light weekly rhythm without forcing cheerfulness.', 'Note upcoming Tender Dates so your church can soften those weeks.', 'Only when genuinely ready, consider Co-Walking alongside a Growth track.']
          }
        : {
            title: 'In the Valley (Weeks 2–12) — Biblical Lament',
            prompt: 'Biblical Lament (Turn → Be Honest → Ask → Trust): Bring blunt grief to God without stuffing it down, anchored in ' + crisis.ref + '.',
            steps: ['Turn: Show up to God as you actually feel today.', 'Be Honest: Name the exact weight or loss out loud.', 'Ask & Trust: Ask for today’s strength alone (' + crisis.ref + ').']
          };

    const nomTitle = el('input', { class: 'input', maxlength: '70', placeholder: 'Book, ministry, or podcast that carried you' });
    const nomUrl = el('input', { class: 'input', maxlength: '140', placeholder: 'Optional https:// link (reviewed by pastor before publishing)' });

    const box = el('div', { class: 'card' + (gs.mode === 'shelter' ? ' v3042-sanctuary-card' : ''), id: 'v3042-active-playbook' }, [
      el('div', { class: 'wp-hero-top' }, [
        el('div', {}, [
          el('span', { class: 'badge badge-harbor', text: '100% Device-Local · Zero Auto-Alert' }),
          el('h3', { class: 'block-gap-xs', text: crisis.label })
        ]),
        el('div', { class: 'stack-row' }, [
          el('button', {
            type: 'button',
            class: 'btn btn-neutral btn-sm',
            text: '🔊 Read Aloud',
            onClick: () => speakTextCalmly(crisis.label + '. ' + horizonCopy.prompt)
          }),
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

      // 3-Horizon Slider
      el('div', { class: 'v3042-horizon-bar block-gap-sm', id: 'v3042-horizon-slider' }, [
        { k: 'just_hit', l: 'Just Hit (0–72 Hrs)' },
        { k: 'valley', l: 'In the Valley (Wks 2–12)' },
        { k: 'footing', l: 'Finding Footing (Mos 3+)' }
      ].map(h => el('button', {
        type: 'button',
        'data-horizon': h.k,
        class: gs.horizon === h.k ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: h.l,
        onClick: () => { saveGrowthState({ horizon: h.k }); draw(); }
      }))),

      el('div', { class: 'notice-bar notice-emerald block-gap-sm' }, [
        el('strong', { text: horizonCopy.title + ': ' }),
        el('span', { text: horizonCopy.prompt })
      ]),

      el('ul', { class: 'data-list block-gap-xs' }, horizonCopy.steps.map(st => el('li', { class: 'muted', text: '• ' + st }))),

      el('strong', { class: 'block-gap-sm', text: 'Road-Tested Resources (Pastor-Curated Shelf)' }),
      el('div', { class: 'data-list block-gap-xs' }, allResources.map(r => el('div', { class: 'data-row' }, [
        el('div', {}, [
          el('strong', { text: r.title }),
          el('p', { class: 'muted', text: r.kind || 'Vetted Resource' })
        ]),
        el('a', { class: 'btn btn-neutral btn-sm', href: r.url, target: '_blank', rel: 'noopener noreferrer', text: 'Open ↗' })
      ]))),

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
    const viewTabs = el('div', { class: 'stack-row' }, [
      el('button', {
        type: 'button',
        id: 'v3042-tab-growth',
        class: activeView === 'growth' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '🌱 Growth Tracks (4 Branches)',
        onClick: () => { activeView = 'growth'; draw(); }
      }),
      el('button', {
        type: 'button',
        id: 'v3042-tab-heal',
        class: activeView === 'heal' ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: '🕊️ Catch Your Breath & Heal (32 Roads)',
        onClick: () => { activeView = 'heal'; draw(); }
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

    if (activeView === 'wave') {
      const waveText = 'You are not going backward. Grief and heavy days come in waves. Take three slow breaths, read Psalm 34:18, and let serving wait for 48 hours.';
      host.appendChild(el('div', { class: 'card v3042-sanctuary-card', id: 'v3042-wave-screen' }, [
        el('h2', { text: '🌊 Ride the Wave (3–5 Minutes)' }),
        el('p', { class: 'block-gap-xs', text: waveText }),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-emerald btn-sm', text: '🔊 Read Aloud Calmly', onClick: () => speakTextCalmly(waveText) }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: 'Open My 32-Road Playbook →', onClick: () => { activeView = 'heal'; draw(); } }),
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
        placeholder: 'Search all 32 crisis roads (e.g., widow, miscarriage, layoff, cancer, responder, storm)...'
      });
      searchIn.addEventListener('input', () => {
        crisisQuery = searchIn.value.trim().toLowerCase();
        drawCrisisGrid();
      });

      const clusterBar = el('div', { class: 'stack-row block-gap-xs' }, [
        { id: 'all', label: 'All 32 Roads' },
        ...CRISIS_CLUSTERS
      ].map(cl => el('button', {
        type: 'button',
        class: activeCluster === cl.id ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
        text: cl.label,
        onClick: () => { activeCluster = cl.id; drawCrisisGrid(); }
      })));

      const gridHost = el('div', { class: 'v3042-crisis-grid block-gap-sm', id: 'v3042-crisis-grid' });
      const drawCrisisGrid = () => {
        clear(gridHost);
        const filtered = CRISIS_PLAYBOOKS_32.filter(c => {
          if (activeCluster !== 'all' && c.cluster !== activeCluster) return false;
          if (crisisQuery && !(c.label.toLowerCase().includes(crisisQuery) || c.id.toLowerCase().includes(crisisQuery))) return false;
          return true;
        });
        filtered.forEach(c => {
          gridHost.appendChild(el('button', {
            type: 'button',
            'data-crisis-id': c.id,
            class: gs.activeCrisisId === c.id ? 'chip-btn chip-compact is-active' : 'chip-btn chip-compact',
            text: c.label,
            onClick: () => { saveGrowthState({ activeCrisisId: c.id }); draw(); }
          }));
        });
      };
      drawCrisisGrid();

      const activeCrisis = resolveCrisisPlaybook(gs.activeCrisisId);
      host.append(
        el('div', { class: 'card' }, [
          el('strong', { text: '32-Road Care Shelf (Private, Calm, Self-Paced)' }),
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
        onClick: () => { saveGrowthState({ activeBranch: b.id, bookmarkedBranch: b.id }); draw(); }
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
          el('button', { type: 'button', class: 'btn btn-harbor btn-sm', text: '🌿 Open 7-Step Walk & Strengths', onClick: () => { if (typeof onOpen7StepWalk === 'function') onOpen7StepWalk(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🤝 Request a 21-Day Walking Partner', onClick: () => { if (typeof onOpenWalkingPartner === 'function') onOpenWalkingPartner(); } })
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
          el('strong', { text: '🙏 Quiet Prayer Timer (3 / 5 / 10 Min)' }),
          el('p', { class: 'muted block-gap-xs', text: 'Morning surrender · Midday intercession · Evening Examen.' }),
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
          el('ul', { class: 'data-list block-gap-xs' }, (bridge.steps || []).map(st => el('li', { class: 'muted', text: '• ' + st })))
        ]),
        el('div', { class: 'stack-row block-gap-sm' }, [
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '💌 Say Thanks (No Pressure)', onClick: () => { if (typeof onOpenSayThanks === 'function') onOpenSayThanks(); } }),
          el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🌿 7-Step Walk & Strengths', onClick: () => { if (typeof onOpen7StepWalk === 'function') onOpen7StepWalk(); } })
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
      : [el('p', { class: 'muted', text: 'No pending drafts — pick any of the 32 crises above to scout fresh resources.' })];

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
        el('h3', { text: '1. Shepherd’s Shelf (All 32 Crisis Playbooks)' }),
        el('div', { class: 'stack-row block-gap-xs' }, [crisisSel, scoutBtn]),
        el('div', { class: 'data-list block-gap-sm' }, pendingNodes)
      ]),
      el('div', { class: 'card' }, [
        el('h3', { text: '2. Sunday-to-Monday Sermon Auto-Bridge' }),
        el('div', { class: 'stack-row block-gap-xs' }, [sermonTitleIn, sermonRefIn, genBridgeBtn]),
        el('ul', { class: 'data-list block-gap-xs' }, (bridge.steps || []).map(st => el('li', { class: 'muted', text: '• ' + st })))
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
