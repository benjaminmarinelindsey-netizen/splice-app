
function formatServiceHoursHuman(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (!/\b(?:Mo|Tu|We|Th|Fr|Sa|Su)\s+\d{1,2}:\d{2}/i.test(s)) return s;
  const dayNames = { mo: 'Mon', tu: 'Tue', we: 'Wed', th: 'Thu', fr: 'Fri', sa: 'Sat', su: 'Sun' };
  const to12 = (hhmm) => {
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr || '0', 10);
    if (Number.isNaN(h)) return hhmm;
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return m ? `${h}:${String(m).padStart(2, '0')} ${ap}` : `${h} ${ap}`;
  };
  const entries = [];
  for (const part of s.split(/[,;\u00B7]+/)) {
    const m = part.trim().match(/^(Mo|Tu|We|Th|Fr|Sa|Su)\s+(\d{1,2}:\d{2})\s*[-\u2013]\s*(\d{1,2}:\d{2})$/i);
    if (!m) continue;
    const d = dayNames[m[1].toLowerCase()];
    const rng = `${to12(m[2])}\u2013${to12(m[3])}`;
    entries.push({ d, rng });
  }
  if (!entries.length) return s;
  const grouped = [];
  for (const e of entries) {
    const prev = grouped[grouped.length - 1];
    if (prev && prev.rng === e.rng) {
      prev.end = e.d;
    } else {
      grouped.push({ start: e.d, end: e.d, rng: e.rng });
    }
  }
  return grouped.map(g => (g.start === g.end ? `${g.start} ${g.rng}` : `${g.start}\u2013${g.end} ${g.rng}`)).join(' \u00B7 ');
}
/**
 * Splice™ v25.1.0 (v25.0-A.1) — Semantic-Lossless Visual Micro-Sheets,
 * Container-Queried Sub-Windows (Zero Shrunk Cards, Zero Cut-Off Text),
 * 2-Tap Progressive Atomic 7-Deck Household Studio & 4-Tab Visual Together.
 * Zero innerHTML · Zero inline styles.
 */
import { el, clear, showToast } from '../core/dom.js';
import { state, UNIFIED_SPACES, getTenant, saveProfileSilent, setSpace, notify, getConfig } from '../core/state.js';
import { syncMemberAssets } from '../core/bus.js';
import { idbGet, idbSet } from '../core/storage-idb.js';
import { openSheet, closeShell } from '../core/shells.js';
import { TWENTY_EXACT_SUBROADS } from '../services/household-match-validator.js';

export const V25_SEVEN_DECKS_KEY = 'splice_v2500_seven_household_decks';
export const V25_ATOMIC_FACETS_KEY = 'splice_v2510_atomic_household_facets';

export const SEVEN_HOUSEHOLD_VISUAL_DECKS = Object.freeze([
  {
    id: 'business_hiring_leadership',
    icon: '🏢',
    title: 'Business & Hiring',
    hint: 'Share job openings or career advice',
    privacyBadge: '🔒 Pastor & Care Lead Only · Zero Fundraising',
    shieldNote: 'Visible strictly to Pastors & Care Leads for warm peer introductions — never published in a directory, never used for fundraising, and standard employer hiring rules always apply.',
    chips: [
      { id: 'biz_owner', icon: '🏢', label: 'Business, Shop or Franchise Owner', subPrompt: 'Primary Sector', subOptions: ['Trades & Construction', 'Healthcare & Clinic', 'Manufacturing & Fleet', 'Office, Finance & Tech', 'Retail, Hospitality & Food', 'Ag, Auto & Equipment'] },
      { id: 'hiring_mgr', icon: '💼', label: 'Hiring Manager / Entry-Level Job Leads', subPrompt: 'Hiring Scope', subOptions: ['Entry-Level Openings', 'Skilled Trades / CDL', 'Part-Time / Flexible Shift', 'Remote / Office'] },
      { id: 'fair_chance_emp', icon: '🔓', label: 'Second-Chance / Re-Entry Open Employer' },
      { id: 'career_shadow', icon: '🎓', label: 'Resume Prep & 2–4 Hr Career Shadow Host', subPrompt: 'Age Scope', subOptions: ['Young Adults (18+)', 'Veterans & Career Changers', 'Youth (Parent or 2 Screened Adults)'] },
      { id: 'crew_qb', icon: '🧭', label: 'Crew / Project Quarterback (Organize Move or Tide)' },
      { id: 'comm_fleet_space', icon: '🚐', label: 'Commercial Van, Box Truck or Meeting Room' },
      { id: 'lodging_relief', icon: '🏨', label: 'Lodging / Motel or Discounted Trade Relief' }
    ]
  },
  {
    id: 'trades_pro_advice',
    icon: '🛠️',
    title: 'Trades & Practical Skills',
    hint: 'Hands-on repairs or practical know-how',
    privacyBadge: '🛡️ Double-Blind · No Sales Pitches',
    shieldNote: 'Separates friendly DIY upkeep from licensed trades so permitted electrical, gas, or structural hazards only route to licensed pros.',
    chips: [
      { id: 'carpentry_grab', icon: '🔨', label: 'Carpentry, Steps, Ramps & Grab-Bars', subPrompt: 'Credential Level', subOptions: ['🔧 Handy DIY Neighbor', '🪪 Licensed / Insured Pro'] },
      { id: 'plumb_elec_hvac', icon: '⚡', label: 'Plumbing, Electrical or HVAC Diagnostic', subPrompt: 'Credential Level', subOptions: ['🔧 Basic DIY Filter/Faucet', '🪪 Licensed HVAC / Plumber / Electrician'] },
      { id: 'auto_diag', icon: '🚗', label: 'Auto Check, Battery, Brakes & Diagnostics', subPrompt: 'Credential Level', subOptions: ['🔧 Everyday DIY Jump/Scan', '🪪 Certified Mechanic / Shop'] },
      { id: 'rn_clinic_prep', icon: '🩺', label: 'RN / EMT / Hospital Discharge & Bill Prep', subPrompt: 'Focus (Non-Clinical Orientation)', subOptions: ['72-Hr Home Discharge Setup', '501(r) Hospital Bill-Relief Forms', 'Dementia / Home-Care Navigation'] },
      { id: 'budget_tax', icon: '📊', label: 'Budget, Mortgage, Veteran Benefits & Tax Prep' },
      { id: 'senior_tech', icon: '💻', label: 'Wi-Fi, Printer & Scam-Shield Tech Help' },
      { id: 'tutor_iep', icon: '📚', label: 'Reading/Math Tutoring & Special-Ed IEP Guide' },
      { id: 'legal_lease_20m', icon: '⚖️', label: '20-Min Legal, Notary or Lease Orientation' },
      { id: 'batch_cooking', icon: '🍲', label: 'Batch Soups, Freezer Meals & Baking' }
    ]
  },
  {
    id: 'vehicles_storm_gear',
    icon: '🧰',
    title: 'Vehicles & Storm Gear',
    hint: 'Ride space and standby storm gear',
    privacyBadge: '🔒 Stays in Your Garage Until Asked',
    shieldNote: 'Matches exact wheelchair/walker trunk fit and driver lifting comfort so no ride or move ever misfires at the curb.',
    chips: [
      { id: 'veh_sedan_walker', icon: '🚗', label: 'Sedan / Car (Trunk Fits Folding Walker)', subPrompt: 'Lifting Comfort', subOptions: ['🪶 Driver Only — No Heavy Lifting', '💪 Can Assist / Lift 40+ lbs'] },
      { id: 'veh_suv_van', icon: '🚙', label: 'Minivan / SUV (Easy Step-In & Collapsible Chair)', subPrompt: 'Lifting Comfort', subOptions: ['🪶 Driver Only — No Heavy Lifting', '💪 Can Lift 40+ lbs'] },
      { id: 'veh_ramp_lift', icon: '♿', label: 'Wheelchair Ramp or Lift Van (Rigid / Power Chair)' },
      { id: 'veh_pickup', icon: '🚚', label: 'Pickup Truck or Utility Trailer Hauling', subPrompt: 'Lifting Comfort', subOptions: ['💪 Heavy Crew (40+ lbs)', '🪶 Truck Driver Only — Crew Loads'] },
      { id: 'gear_ramp', icon: '🪜', label: 'Portable Wheelchair Ramp or Recovery Gear' },
      { id: 'gear_snow', icon: '🧰', label: 'Seasonal Storm & Recovery Gear (HEPA / Fans / Power / Tools)' },
      { id: 'gear_gen', icon: '⚡', label: 'Portable Generator (Outage Standby)' },
      { id: 'gear_sump', icon: '💧', label: 'Sump Pump / Wet-Dry Shop Vac' }
    ]
  },
  {
    id: 'languages_civic_bridges',
    icon: '🌍',
    title: 'Languages & Community Ties',
    hint: 'Languages spoken and local bridges',
    privacyBadge: '🌍 Monthly Cap Protected · Exact Language Match',
    shieldNote: 'Each language stores its own fluency/certification tier so bilingual members are never over-tapped or placed in clinical/legal roles without credentials.',
    chips: [
      { id: 'lang_es', icon: '🗣️', label: 'Spanish (Español)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Meal Welcome', '🗣️ Fluent Care Visits', '🏥 Certified Medical (CCHI/NBCMI)', '⚖️ Certified Court/Legal'] },
      { id: 'lang_asl', icon: '🤟', label: 'ASL (American Sign Language)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Signing Welcome', '🪪 Certified RID / NIC / BEI Interpreter'] },
      { id: 'lang_hmn', icon: '🌏', label: 'Hmong (Hmoob)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'lang_so', icon: '🌏', label: 'Somali (Soomaali)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'lang_vi', icon: '🌏', label: 'Vietnamese (Tiếng Việt)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'lang_ar', icon: '🌏', label: 'Arabic (العربية)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'lang_ru', icon: '🌏', label: 'Russian / Ukrainian', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'lang_zh', icon: '🌏', label: 'Mandarin / Cantonese (中文)', subPrompt: 'Comfort & Credential Tier', subOptions: ['👋 Everyday Welcome', '🗣️ Fluent Visits', '🏥 Certified Medical / Legal'] },
      { id: 'bridge_mil_vso', icon: '🎖️', label: 'Military, Veteran & First-Responder Bridge' },
      { id: 'obs_school_bus', icon: '🚌', label: 'Public School Staff, Para-Educator or Bus Driver' },
      { id: 'obs_health_pharm', icon: '💊', label: 'Pharmacist, Nurse, PT or Home-Health Aide' },
      { id: 'obs_housing_mgr', icon: '🏢', label: 'Apartment Property Manager, Realtor or Housing Liaison' },
      { id: 'obs_civic_frontline', icon: '📬', label: 'Postal/Utility Crew, Librarian, Barber or Credit Union' }
    ]
  },
  {
    id: 'roads_walked_peers',
    icon: '🕯️',
    title: 'Roads Walked (23 Exact)',
    hint: 'Walk beside someone in a hard season',
    privacyBadge: '🔒 Pastor Eyes Only · Explicit Opt-In',
    shieldNote: 'Matches 1-to-1 with lived-experience crises. Marking "Walking Through Now" alerts your pastor quietly for care while blocking mentor requests.',
    isSubRoadDeck: true,
    chips: TWENTY_EXACT_SUBROADS.map(sr => ({
      id: sr.id,
      icon: sr.group === 'grief' ? '🕯️' : (sr.group === 'medical' ? '🏥' : (sr.group === 'caregiving' ? '🧓' : (sr.group === 'family' ? '🏡' : (sr.group === 'recovery' ? '🌱' : '🎖️')))),
      label: sr.label,
      subPrompt: 'Current Season Readiness',
      subOptions: ['🌱 Steady Season (2+ Yrs — Open to 1-on-1 Intro)', '🛡️ Walking Through Now (Care Only — Do Not Match)']
    }))
  },
  {
    id: 'hosting_commute_routes',
    icon: '🍲',
    title: 'Hosting & Daily Routes',
    hint: 'Open a dinner chair or commute drop',
    privacyBadge: '☕ Low-Pressure Hospitality',
    shieldNote: 'Matches 15-minute drops along corridors you already drive and pairs exact clean-kitchen prep with household diets.',
    chips: [
      { id: 'host_table_4_6', icon: '🪑', label: 'Host a Casual 4–6 Person Shared Table' },
      { id: 'cook_anaphylaxis_safe', icon: '🧼', label: 'Clean-Pan Anaphylaxis-Safe Cook', subPrompt: 'Allergens I Can Safely Prep Free Of', subOptions: ['Peanut-Free', 'Tree-Nut-Free', 'Celiac Gluten-Free', 'Dairy-Free', 'Egg-Free', 'Shellfish-Free'] },
      { id: 'cook_medical_gentle', icon: '🥣', label: 'Medical & Recovery Prep Cook', subPrompt: 'Prep Styles', subOptions: ['Low-Sodium Heart/Renal', 'Soft / Easy-Swallow', 'Mild / Chemo-Safe', 'Diabetic / Low-Sugar'] },
      { id: 'extra_freezer', icon: '❄️', label: 'Spare Freezer Space for Recovery Meals' },
      { id: 'warm_room_72h', icon: '🔥', label: '72-Hr Outage Warm Room (Known Neighbors)' },
      { id: 'route_central_local', icon: '📍', label: 'Drive Central / Local Town Area Daily' },
      { id: 'route_east_west_hwy', icon: '🛣️', label: 'Commute East / West Highway Corridor' },
      { id: 'route_wfh_daytime', icon: '🏠', label: 'Work From Home (Flexible 15-Min Daytime Drop)' }
    ]
  },
  {
    id: 'doorstep_diet_access',
    icon: '🏡',
    title: 'Doorstep & Access Needs',
    hint: 'Porch drop height and Sunday seating',
    privacyBadge: '🛡️ Shared Only With Matched Helper',
    shieldNote: 'Separates every allergy, medical texture, porch reach height, and Sunday disability/ASL accommodation into exact mismatch-proof signals.',
    chips: [
      { id: 'drop_chair_24in', icon: '🪑', label: 'Place Drops 24"+ Off Ground (Chair/Bench — Never Floor)' },
      { id: 'drop_cooler_quiet', icon: '🧊', label: 'Porch Cooler — Text Only, Do Not Knock or Ring' },
      { id: 'drop_storm_door', icon: '↔️', label: 'Keep Outward Storm Door Clear + Service Dog Inside' },
      { id: 'diet_anaphylaxis', icon: '🚨', label: 'Life-Threatening Anaphylaxis in Our Home', subPrompt: 'Select Exact Allergens (Triggers 3-Tap Kitchen Lock)', subOptions: ['Peanut', 'Tree Nut', 'Celiac / Gluten', 'Dairy', 'Egg', 'Shellfish'] },
      { id: 'diet_medical_texture', icon: '🥣', label: 'Medical or Recovery Meal Texture / Prep', subPrompt: 'Select Household Prep Needs', subOptions: ['Low-Sodium Heart/Renal', 'Soft / Easy-Swallow', 'Mild / Low-Odor Chemo-Safe', 'Diabetic / Low-Sugar'] },
      { id: 'acc_sighted_guide', icon: '🦯', label: 'Blind / Low-Vision: Sighted-Guide Arm & Clock-Face Drop Note' },
      { id: 'acc_large_print', icon: '🔠', label: '18pt+ Large-Print or Screen-Reader Digital Bulletin' },
      { id: 'acc_wheelchair_step', icon: '♿', label: 'Zero-Step Wheelchair Seating & Ramp Entry' },
      { id: 'acc_hearing_loop', icon: '🦻', label: 'Hearing Loop / T-Coil Sanctuary Seating' },
      { id: 'acc_asl_text_only', icon: '🤟', label: 'Deaf / ASL-First: Text or Video-Relay Only (No Voice Calls)' },
      { id: 'acc_quiet_sensory', icon: '🎧', label: 'Quiet Low-Light Sensory Seating & Easy Step-Out' }
    ]
  }
]);

export function readSevenDecksState() {
  const saved = idbGet(V25_SEVEN_DECKS_KEY, null);
  if (saved && typeof saved === 'object') return saved;
  const seed = {};
  if (state.profile?.businessOwner) seed.business_hiring_leadership = ['biz_owner'];
  if (Array.isArray(state.profile?.disabilityAccessTags) && state.profile.disabilityAccessTags.length) {
    seed.doorstep_diet_access = ['acc_large_print'];
  }
  return seed;
}

export function readAtomicFacetDetails() {
  const raw = idbGet(V25_ATOMIC_FACETS_KEY, null);
  return (raw && typeof raw === 'object') ? raw : {};
}

export function toggleAtomicSubFacet(chipId, subLabel, singleSelect = false) {
  const cur = { ...readAtomicFacetDetails() };
  const existing = Array.isArray(cur[chipId]) ? cur[chipId] : [];
  if (singleSelect) {
    cur[chipId] = existing.includes(subLabel) ? [] : [subLabel];
  } else {
    const s = new Set(existing);
    if (s.has(subLabel)) s.delete(subLabel); else s.add(subLabel);
    cur[chipId] = [...s];
  }
  idbSet(V25_ATOMIC_FACETS_KEY, cur);
  state.profile.atomicHouseholdFacets = cur;
  saveProfileSilent();
  return cur;
}

export function toggleDeckChipSelection(deckId, chipId) {
  const cur = { ...readSevenDecksState() };
  const set = new Set(Array.isArray(cur[deckId]) ? cur[deckId] : []);
  if (set.has(chipId)) set.delete(chipId);
  else set.add(chipId);
  cur[deckId] = [...set];
  idbSet(V25_SEVEN_DECKS_KEY, cur);

  // Sync bi-directionally to canonical profile, Whole-Person mosaicSignals & leader asset summary
  const bizSet = new Set(cur.business_hiring_leadership || []);
  state.profile.businessOwner = bizSet.has('biz_owner') || bizSet.has('hiring_mgr');
  state.profile.fairChanceHiring = bizSet.has('fair_chance_emp') || bizSet.has('hiring_mgr');
  state.profile.motelOwner = bizSet.has('lodging_relief');

  const accSet = new Set(cur.doorstep_diet_access || []);
  const tagMap = [
    ['acc_sighted_guide', 'blind_sighted_guide'],
    ['acc_large_print', 'blind_large_print_digital'],
    ['acc_wheelchair_step', 'wheelchair_zero_step'],
    ['acc_hearing_loop', 'hearing_loop_tcoil'],
    ['acc_asl_text_only', 'deaf_asl_text_only'],
    ['acc_quiet_sensory', 'sensory_quiet_entry']
  ];
  const nextDis = new Set(state.profile.disabilityAccessTags || []);
  for (const [cid, tag] of tagMap) {
    if (accSet.has(cid)) nextDis.add(tag);
  }
  state.profile.disabilityAccessTags = [...nextDis];
  state.profile.textOnlyNoVoiceCalls = accSet.has('acc_asl_text_only');
  state.profile.mosaicSignals = state.profile.mosaicSignals || {};
  state.profile.mosaicSignals.sevenDeckAtomic = cur;

  saveProfileSilent();
  try {
    syncMemberAssets({
      motelOwners: bizSet.has('lodging_relief') ? 2 : 1,
      businessLeaders: bizSet.size
    });
  } catch {}
  return cur;
}

// ============================================================================
// 1. Sub-Window Container-Query Frame, "Safe to Explore" + "⤢ Wider View" Bar,
//    and Accessible "Read full details ▾" / "🔊 Listen" Expanders (Zero Cut-Off Text!)
// ============================================================================
function speakTextCalmly(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    showToast('Screen reader / device audio not available in this browser.');
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text || '').slice(0, 600));
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch {}
}

export function attachSubWindowToolbarAndExpanders(mountNode) {
  if (!mountNode) return;
  const panel = mountNode.closest?.('.shell-panel');
  if (panel && !panel.querySelector?.('.vms-safe-explore-bar')) {
    let wide = panel.classList?.contains?.('is-wide-view');
    const wideBtn = el('button', {
      type: 'button',
      class: 'vms-wide-toggle-btn',
      'aria-pressed': String(Boolean(wide)),
      text: wide ? '⤡ Compact View' : '⤢ Wider View',
      onClick: () => {
        wide = !wide;
        panel.classList?.toggle?.('is-wide-view', wide);
        wideBtn.setAttribute('aria-pressed', String(wide));
        wideBtn.textContent = wide ? '⤡ Compact View' : '⤢ Wider View';
      }
    });
    const safeBar = el('div', { class: 'vms-safe-explore-bar' }, [
      el('span', { class: 'vms-safe-explore-tag', text: '🛡️ Safe to explore — nothing sends until you confirm' }),
      wideBtn
    ]);
    mountNode.insertBefore?.(safeBar, mountNode.firstChild || null);
  }

  // Upgrade any paragraph > 26 words with an explicit, accessible "Read full details ▾" + "🔊 Listen" toggle (NEVER clip .notice-bar!)
  const paras = mountNode.querySelectorAll ? Array.from(mountNode.querySelectorAll('p.muted')) : [];
  for (const p of paras) {
    if (p.dataset?.vmsExpandWired === '1') continue;
    if (p.closest?.('.notice-bar, .predictability-box, .vms-shield-pill')) continue;
    const fullText = String(p.textContent || '').trim();
    if (fullText.split(/\s+/).length <= 26) continue;

    p.dataset.vmsExpandWired = '1';
    p.classList?.remove?.('vms-clamped-prose');
    p.classList?.add?.('vms-expandable-prose', 'is-collapsed');

    let expanded = false;
    const toggleBtn = el('button', {
      type: 'button',
      class: 'vms-read-more-btn',
      'aria-expanded': 'false',
      text: 'Read full details ▾',
      onClick: ev => {
        ev.stopPropagation();
        expanded = !expanded;
        p.classList?.toggle?.('is-collapsed', !expanded);
        toggleBtn.setAttribute('aria-expanded', String(expanded));
        toggleBtn.textContent = expanded ? 'Show less ▴' : 'Read full details ▾';
      }
    });
    p.addEventListener?.('click', () => toggleBtn.click?.());

    const listenBtn = el('button', {
      type: 'button',
      class: 'vms-read-more-btn',
      'aria-label': 'Read section aloud',
      text: '🔊 Listen',
      onClick: ev => {
        ev.stopPropagation();
        speakTextCalmly(fullText);
      }
    });

    const ctrlRow = el('div', { class: 'vms-prose-actions' }, [toggleBtn, listenBtn]);
    p.parentElement?.insertBefore?.(ctrlRow, p.nextSibling || null);
  }
}

export function openSegmentedVisualMicroSheet({
  title,
  tabs = [],
  shieldText = '',
  primaryAction = null
}) {
  if (!Array.isArray(tabs) || !tabs.length) return;
  let activeKey = tabs[0].key;
  const root = el('div', { class: 'vms-root' });

  const paint = () => {
    clear(root);
    if (tabs.length > 1) {
      const segBar = el('div', { class: 'vms-seg-bar', role: 'tablist' },
        tabs.slice(0, 5).map(tb => el('button', {
          type: 'button',
          role: 'tab',
          class: 'vms-seg-btn' + (tb.key === activeKey ? ' is-active' : ''),
          'aria-selected': String(tb.key === activeKey),
          onClick: () => { activeKey = tb.key; paint(); }
        }, [
          el('span', { class: 'vms-seg-icon', 'aria-hidden': 'true', text: tb.icon || '•' }),
          el('span', { class: 'vms-seg-lbl', text: tb.label })
        ]))
      );
      root.appendChild(segBar);
    }

    const activeTab = tabs.find(x => x.key === activeKey) || tabs[0];
    const stage = el('div', { class: 'vms-stage' });
    if (typeof activeTab.render === 'function') {
      activeTab.render(stage, paint);
    }
    root.appendChild(stage);

    if (shieldText) {
      root.appendChild(el('details', { class: 'vms-shield-pill' }, [
        el('summary', { text: '🛡️ Privacy & Boundary Details ▾' }),
        el('p', { class: 'muted', text: shieldText })
      ]));
    }
    attachSubWindowToolbarAndExpanders(root);
  };

  paint();
  const footer = [
    el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '← Close', onClick: () => closeShell(true) }),
    primaryAction
      ? el('button', {
          type: 'button',
          class: 'btn btn-amber btn-sm',
          text: primaryAction.label,
          onClick: primaryAction.onClick
        })
      : el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: 'Done ✓', onClick: () => closeShell(true) })
  ];
  openSheet({
    title,
    subtitle: '',
    detent: 'auto',
    bodyNodes: [root],
    footerNodes: footer
  });
  attachSubWindowToolbarAndExpanders(root);
}

/**
 * Smart Sub-Window Auto-Segmenter:
 * - Never turns .notice-bar banners into "Tab 1" (pins them cleanly above tabs)
 * - Uses 3-4 readable words on wrapping tab pills (zero clipped 2-word mysteries)
 * - Wires container-queried .vms-stage + accessible "Read full details ▾" toggles
 */
export function compactifySheetMountToVisualTabs(mountBox) {
  if (!mountBox || !mountBox.children) return;
  if (mountBox.dataset?.vmsSkipTabs === "1" || mountBox.getAttribute?.("data-vms-skip-tabs") === "1") {
    setTimeout(() => attachSubWindowToolbarAndExpanders(mountBox), 0);
    return;
  }
  const contentBox = mountBox.querySelector?.(".data-list") || mountBox;
  const rawChildren = Array.from(contentBox.children || []).filter(n => n && n.nodeType === 1 && !n.hidden);

  for (const blk of rawChildren) {
    if (blk.tagName === "DETAILS") blk.open = true;
  }

  const extractExplicitHeading = node => {
    const explicit = String(node.dataset?.vmsTab || "").trim();
    if (explicit) return explicit;
    const hNode = node.querySelector?.("h2, h3, summary strong");
    const txt = String(hNode?.textContent || "")
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}▾]/gu, "")
      .trim();
    return txt.length >= 4 ? txt.split(/\s+/).slice(0, 4).join(" ") : "";
  };

  const isPinnedTop = n => {
    const cls = String(n.className || "");
    return cls.includes("notice-bar") || cls.includes("predictability-box") || n.dataset?.vmsPin === "top" || !extractExplicitHeading(n);
  };

  const pinnedTop = rawChildren.filter(isPinnedTop);
  const namedCards = rawChildren.filter(n => !isPinnedTop(n));

  // Never chop single-tool views or views without >=2 explicit human headings (eliminates mystery "Tool 2" / "Section 2" tabs forever!)
  if (namedCards.length <= 1) {
    contentBox.classList?.add?.("vms-stage");
    setTimeout(() => attachSubWindowToolbarAndExpanders(mountBox), 0);
    return;
  }

  let activeIdx = 0;
  const icons = ["⚡", "🛠️", "📋", "🛡️", "📊"];
  const tabDefs = namedCards.slice(0, 5).map((node, idx) => ({
    idx,
    icon: icons[idx % icons.length],
    label: extractExplicitHeading(node),
    node
  }));

  const segHost = el("div", { class: "vms-seg-bar block-gap-end", role: "tablist" });
  const stageHost = el("div", { class: "vms-stage" });

  const syncTabs = () => {
    clear(segHost);
    for (const td of tabDefs) {
      segHost.appendChild(el("button", {
        type: "button",
        role: "tab",
        class: "vms-seg-btn" + (td.idx === activeIdx ? " is-active" : ""),
        "aria-selected": String(td.idx === activeIdx),
        onClick: () => { activeIdx = td.idx; syncTabs(); }
      }, [
        el("span", { class: "vms-seg-icon", "aria-hidden": "true", text: td.icon }),
        el("span", { class: "vms-seg-lbl", text: td.label })
      ]));
    }
    namedCards.forEach((n, i) => {
      n.hidden = i < tabDefs.length ? (i !== activeIdx) : false;
    });
  };

  syncTabs();
  clear(contentBox);
  for (const pin of pinnedTop) contentBox.appendChild(pin);
  stageHost.append(...namedCards);
  contentBox.append(segHost, stageHost);
  setTimeout(() => attachSubWindowToolbarAndExpanders(mountBox), 0);
}

// ============================================================================
// 2. 2-Tap Progressive Atomic 7-Deck Studio (Zero Clutter on Tap 1, Exact Atomic Precision on Tap 2)
// ============================================================================
export function openSingleHouseholdDeckMicroSheet(deckId, onSaved = null) {
  const deck = SEVEN_HOUSEHOLD_VISUAL_DECKS.find(d => d.id === deckId) || SEVEN_HOUSEHOLD_VISUAL_DECKS[0];
  openSegmentedVisualMicroSheet({
    title: `${deck.icon} ${deck.title}`,
    shieldText: deck.shieldNote,
    tabs: [
      {
        key: 'pick',
        icon: deck.icon,
        label: deck.title,
        render: (stage, repaint) => {
          const stateMap = readSevenDecksState();
          const facetMap = readAtomicFacetDetails();
          const picked = new Set(stateMap[deck.id] || []);

          stage.appendChild(el('div', { class: 'vms-badge-line' }, [
            el('span', { class: 'badge badge-emerald', text: deck.privacyBadge }),
            el('span', { class: 'badge', text: `${picked.size} Active` })
          ]));

          const chipGrid = el('div', { class: 'vms-visual-chip-grid' });
          for (const ch of deck.chips) {
            const on = picked.has(ch.id);
            const activeSubs = Array.isArray(facetMap[ch.id]) ? facetMap[ch.id] : [];
            const cellWrap = el('div', { class: 'vms-progressive-facet-cell' });

            cellWrap.appendChild(el('button', {
              type: 'button',
              class: 'vms-tap-chip' + (on ? ' is-selected' : ''),
              'aria-pressed': String(on),
              onClick: () => {
                toggleDeckChipSelection(deck.id, ch.id);
                if (!on && Array.isArray(ch.subOptions) && ch.subOptions.length && !activeSubs.length) {
                  toggleAtomicSubFacet(ch.id, ch.subOptions[0], Boolean(deck.isSubRoadDeck));
                }
                repaint();
                if (typeof onSaved === 'function') onSaved();
              }
            }, [
              el('span', { class: 'vms-tap-chip-icon', 'aria-hidden': 'true', text: ch.icon }),
              el('span', { class: 'vms-tap-chip-lbl', text: ch.label }),
              el('span', { class: 'vms-tap-chip-check', 'aria-hidden': 'true', text: on ? '✓' : '+' })
            ]));

            // Tap-2 Progressive Atomic Sub-Pills: only render when parent chip is selected!
            if (on && Array.isArray(ch.subOptions) && ch.subOptions.length) {
              const singleMode = Boolean(deck.isSubRoadDeck || /Credential|Comfort & Credential/i.test(ch.subPrompt || ''));
              const subBox = el('div', { class: 'vms-subfacet-drawer' }, [
                el('span', { class: 'vms-subfacet-label', text: ch.subPrompt || 'Exact Scope:' }),
                el('div', { class: 'vms-subfacet-pills' }, ch.subOptions.map(opt => {
                  const subOn = activeSubs.includes(opt);
                  return el('button', {
                    type: 'button',
                    class: 'vms-subfacet-pill' + (subOn ? ' is-on' : ''),
                    'aria-pressed': String(subOn),
                    text: opt,
                    onClick: () => {
                      toggleAtomicSubFacet(ch.id, opt, singleMode);
                      repaint();
                      if (typeof onSaved === 'function') onSaved();
                    }
                  });
                }))
              ]);
              cellWrap.appendChild(subBox);
            }
            chipGrid.appendChild(cellWrap);
          }
          stage.appendChild(chipGrid);
        }
      }
    ],
    primaryAction: {
      label: 'Save & Close ✓',
      onClick: () => {
        closeShell(true);
        notify();
        showToast(`${deck.title} saved ✓`);
      }
    }
  });
}

export function renderSevenDeckHouseholdVisualStudio(container) {
  if (!container) return;
  const wrap = el('section', { class: 'gui-tile-section', id: 'l1-seven-deck-visual-studio' });

  const draw = () => {
    clear(wrap);
    const saved = readSevenDecksState();
    const totalPicked = Object.values(saved).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0);

    wrap.appendChild(el('div', { class: 'gui-shelf-head' }, [
      el('h2', { class: 'gui-shelf-title', text: 'My Gifts, Skills & Access' }),
      el('span', { class: 'badge badge-emerald', text: `${totalPicked} Selected` })
    ]));

    const grid = el('div', { class: 'gui-tile-grid' });
    for (const d of SEVEN_HOUSEHOLD_VISUAL_DECKS) {
      const cnt = (saved[d.id] || []).length;
      grid.appendChild(el('div', { class: 'gui-tile-cell' }, [
        el('button', {
          type: 'button',
          class: 'gui-tile-btn',
          onClick: () => openSingleHouseholdDeckMicroSheet(d.id, draw)
        }, [
          el('div', { class: 'gui-tile-top' }, [
            el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: d.icon }),
            el('span', { class: cnt ? 'badge badge-emerald' : 'badge', text: cnt ? `${cnt} Active ✓` : `0/${d.chips.length}` })
          ]),
          el('strong', { class: 'gui-tile-title', text: d.title }),
          el('span', { class: 'gui-tile-hint', text: d.hint })
        ])
      ]));
    }
    wrap.appendChild(grid);
  };

  draw();
  container.appendChild(wrap);
}

// ============================================================================
// 3. 4-Tab Visual Together Workspace (1. Tables · 2. Care Tides · 3. This Sunday · 4. Circles & Mentoring)
// ============================================================================
export function renderVisualTogetherFourTabs(container, {
  activeSub = 'tables',
  onSelectSub,
  tables = [],
  onClaimTableSeat,
  onOpenHostTable,
  onOpenBlindTable,
  renderCareTidesFn,
  churchEvents = [],
  onAddEventIcs,
  onOpenWalkInDoor,
  onOpenQuietSensory,
  onOpenSundayRide,
  onOpenMentoring,
  onOpenCommonGround,
  onOpenParentBridge,
  onOpenBlockKit,
  onOpenRespite,
  onOpenGoodNews,
  onOpenPastorTalk
}) {
  const norm = (activeSub === 'weekend' || activeSub === 'tables')
    ? 'tables'
    : ((activeSub === 'groups' || activeSub === 'carepages' || activeSub === 'tides')
        ? 'tides'
        : (activeSub === 'sunday' ? 'sunday' : 'circles'));

  const tabBar = el('nav', { class: 'sub-bar sticky-sub-bar', 'aria-label': 'Together views' }, [
    { key: 'tables', icon: '☕', label: 'Tables' },
    { key: 'tides', icon: '🍲', label: 'Care Trains' },
    { key: 'sunday', icon: '⛪', label: 'Sunday' },
    { key: 'circles', icon: '🤝', label: '1-on-1' }
  ].map(tb => el('button', {
    type: 'button',
    class: 'sub-pill' + (norm === tb.key ? ' active is-active' : ''),
    'aria-current': norm === tb.key ? 'page' : null,
    text: `${tb.icon} ${tb.label}`,
    onClick: () => onSelectSub(tb.key)
  })));
  container.appendChild(tabBar);

  const safeHttps = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  function resolveChurchWebsiteAction(itemUrl, sectionUrl, siteUrl, specificLabel) {
    const isDeep = u => {
      try {
        const parsed = new URL(u);
        return Boolean(parsed.pathname && parsed.pathname !== '/');
      } catch {
        return false;
      }
    };
    const candItem = safeHttps(itemUrl);
    const candSec = safeHttps(sectionUrl);
    const candSite = safeHttps(siteUrl);
    if (candItem && isDeep(candItem)) return { href: candItem, label: specificLabel };
    if (candSec && isDeep(candSec)) return { href: candSec, label: specificLabel };
    const fallback = candItem || candSec || candSite;
    return fallback ? { href: fallback, label: 'Open Church Website ↗' } : null;
  }

  function openEventQuickSheet(ev) {
    const cfg = getConfig();
    const tenant = getTenant();
    const extLink = resolveChurchWebsiteAction(ev.url, cfg.importedSectionUrls?.events, cfg.churchWebsiteUrl, 'Event Details & Signup ↗');
    const bodyNodes = [
      el('div', { class: 'card card-harbor block-gap-end' }, [
        el('strong', { text: ev.whenLabel || ev.dateText || 'Upcoming Church Event' }),
        ev.locationLabel ? el('p', { class: 'muted block-gap-sm', text: `📍 ${ev.locationLabel}` }) : null,
        ev.source ? el('p', { class: 'muted block-gap-sm', text: `Source: ${ev.source} · ${tenant.name}` }) : null
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-emerald btn-sm',
          text: '📅 + Add to Phone (.ics)',
          onClick: () => { if (typeof onAddEventIcs === 'function') onAddEventIcs(ev); }
        }),
        typeof onOpenWalkInDoor === 'function'
          ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🪑 Meet at Door', onClick: () => { closeShell(true); onOpenWalkInDoor(); } })
          : null,
        typeof onOpenSundayRide === 'function'
          ? el('button', { type: 'button', class: 'btn btn-neutral btn-sm', text: '🚗 Need a Ride', onClick: () => { closeShell(true); onOpenSundayRide(); } })
          : null
      ].filter(Boolean))
    ];
    const footerNodes = [
      extLink ? el('a', { class: 'btn btn-harbor', href: extLink.href, target: '_blank', rel: 'noopener noreferrer', text: extLink.label }) : null,
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ].filter(Boolean);
    openSheet({
      title: ev.title || 'Church Event',
      subtitle: ev.whenLabel || 'Upcoming Schedule',
      bodyNodes,
      footerNodes
    });
  }

  function openStaffQuickSheet(st, buildAvatarFn) {
    const cfg = getConfig();
    const tenant = getTenant();
    const extLink = resolveChurchWebsiteAction(st.url, cfg.importedSectionUrls?.staff, cfg.churchWebsiteUrl, 'View Staff Page ↗');
    const bodyNodes = [
      el('div', { class: 'card card-harbor block-gap-end' }, [
        el('div', { class: 'staff-row-lead' }, [
          typeof buildAvatarFn === 'function' ? buildAvatarFn(st) : null,
          el('div', {}, [
            el('strong', { text: st.name }),
            el('p', { class: 'muted', text: `${st.roleTitle || 'Ministry Staff'} · ${tenant.name}` })
          ])
        ].filter(Boolean))
      ]),
      el('div', { class: 'stack-row block-gap-sm' }, [
        st.publicEmail
          ? el('a', { class: 'btn btn-emerald btn-sm', href: `mailto:${st.publicEmail}`, text: `✉️ Email ${st.name.split(/\s+/)[0]}` })
          : null,
        typeof onOpenPastorTalk === 'function'
          ? el('button', { type: 'button', class: 'btn btn-amber btn-sm', text: '💬 Request Private Pastor Talk', onClick: () => { closeShell(true); onOpenPastorTalk(); } })
          : null
      ].filter(Boolean))
    ];
    const footerNodes = [
      extLink ? el('a', { class: 'btn btn-harbor', href: extLink.href, target: '_blank', rel: 'noopener noreferrer', text: extLink.label }) : null,
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ].filter(Boolean);
    openSheet({
      title: st.name || 'Church Leadership',
      subtitle: st.roleTitle || 'Public Leadership Role',
      bodyNodes,
      footerNodes
    });
  }

  function openMinistryQuickSheet(m) {
    const cfg = getConfig();
    const tenant = getTenant();
    const extLink = resolveChurchWebsiteAction(
      m.url,
      cfg.importedSectionUrls?.ministries,
      cfg.churchWebsiteUrl,
      `Visit ${m.name || 'Ministry'} Page ↗`
    );
    const bodyNodes = [
      el('div', { class: 'card card-harbor block-gap-end' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: m.name || 'Church Ministry' }),
          el('span', { class: 'badge badge-harbor', text: (m.lane || 'groups').toUpperCase() })
        ]),
        m.schedule ? el('p', { class: 'block-gap-sm', text: `🕒 ${m.schedule}` }) : null,
        el('p', { class: 'muted block-gap-sm', text: m.summary || `Active ministry at ${tenant.name}.` })
      ])
    ];
    const footerNodes = [
      extLink ? el('a', { class: 'btn btn-harbor', href: extLink.href, target: '_blank', rel: 'noopener noreferrer', text: extLink.label }) : null,
      el('button', { type: 'button', class: 'btn btn-neutral', text: 'Close', onClick: () => closeShell(true) })
    ].filter(Boolean);
    openSheet({
      title: m.name || 'Church Ministry',
      subtitle: m.schedule || 'Church Ministry & Group',
      bodyNodes,
      footerNodes
    });
  }

  if (norm === 'tables') {
    let filterKey = 'all';
    const stage = el('div', { id: 'l1-gather-weekend' });
    const paintTables = () => {
      clear(stage);
      const pillRow = el('div', { class: 'wp-chip-grid block-gap-end' }, [
        ['all', '✨ All Tables'],
        ['quiet', '🌿 Quiet / Side-by-Side'],
        ['kids', '👶 Kids Welcome'],
        ['coffee', '☕ Out in Town']
      ].map(([k, lbl]) => el('button', {
        type: 'button',
        class: 'chip-btn chip-compact' + (filterKey === k ? ' is-active' : ''),
        'aria-pressed': String(filterKey === k),
        text: lbl,
        onClick: () => { filterKey = k; paintTables(); }
      })));
      stage.appendChild(pillRow);

      const filtered = tables.filter(t => {
        const blob = `${t.title || ''} ${t.vibe || ''} ${t.note || ''}`.toLowerCase();
        if (filterKey === 'quiet') return /walk|workbench|quiet|project|garden/i.test(blob);
        if (filterKey === 'kids') return Boolean(t.kidsWelcome) || /kid|family|park/i.test(blob);
        if (filterKey === 'coffee') return /coffee|counter|food hall|treat|diner|cafe|park|patio|walk|sit-down|sunday|hang|morning|out/i.test(blob);
        return true;
      });

      const grid = el('div', { class: 'gui-tile-grid r2-tables-stack block-gap-end' });
      for (const tb of filtered.slice(0, 6)) {
        const left = Math.max(0, Number(tb.seatsTotal || 6) - Number(tb.seatsTaken || 2));
        grid.appendChild(el('div', { class: 'vms-table-card' }, [
          el('div', { class: 'gui-tile-top' }, [
            el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: tb.kidsWelcome ? '🍲' : '☕' }),
            el('span', { class: left > 0 ? 'badge badge-emerald' : 'badge', text: left > 0 ? `🪑 ${left} Open` : 'Full' })
          ]),
          el('strong', { class: 'gui-tile-title', text: tb.title || 'Shared Table' }),
          el('span', { class: 'gui-tile-hint', text: `${tb.when || 'This Week'} · ${tb.area || 'Local Area'}` }),
          el('span', { class: 'vms-micro-promise', text: '🙌 No cooking needed — just come sit' }),
          el('button', {
            type: 'button',
            class: left > 0 ? 'btn btn-amber btn-sm' : 'btn btn-neutral btn-sm',
            disabled: left === 0,
            'aria-describedby': undefined,
            text: left > 0 ? 'Save Chair ✓' : 'Table Full',
            onClick: () => { if (typeof onClaimTableSeat === 'function') onClaimTableSeat(tb); }
          })
        ]));
      }
      stage.appendChild(grid);

      const quickLaunch = el('div', { class: 'gui-tile-grid' }, [
        { icon: '➕', title: 'Host a Table', hint: 'Open 4 to 6 casual chairs', fn: onOpenHostTable },
        { icon: '🍽️', title: 'Shared Supper Table (4–6)', hint: 'Meet new church neighbors over dinner', fn: onOpenBlindTable }
      ].map(q => el('div', { class: 'gui-tile-cell' }, [
        el('button', { type: 'button', class: 'gui-tile-btn', onClick: q.fn }, [
          el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: q.icon }),
          el('strong', { class: 'gui-tile-title', text: q.title }),
          el('span', { class: 'gui-tile-hint', text: q.hint })
        ])
      ])));
      stage.appendChild(quickLaunch);
    };
    paintTables();
    container.appendChild(stage);
    return;
  }

  if (norm === 'tides') {
    const tideWrap = el('div', { id: 'l1-gather-groups' });
    if (typeof renderCareTidesFn === 'function') renderCareTidesFn(tideWrap);
    container.appendChild(tideWrap);
    return;
  }

  if (norm === 'sunday') {
    const sunWrap = el('div', { id: 'l1-gather-sunday' });
    const cfg = getConfig();
    const tenant = getTenant();
    const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';

    // Populated Service Times, Livestream, Recent Sermons, Podcast & Giving Links
    const sermons = Array.isArray(cfg.recentSermons) ? cfg.recentSermons : [];
    const liveHref = safeUrl(cfg.livestreamUrl);
    const podHref = safeUrl(cfg.podcastFeedUrl);
    const giveHref = safeUrl(cfg.externalGivingUrl);
    const socials = (cfg.socialLinks && typeof cfg.socialLinks === 'object') ? cfg.socialLinks : {};
    const siteHref = safeUrl(cfg.churchWebsiteUrl);
    const officeEmail = String(cfg.publicOfficeEmail || '').trim();
    if (cfg.serviceTimesNote || liveHref || sermons.length || podHref || giveHref || siteHref || officeEmail) {
      const actionLinks = [
        officeEmail ? el('a', { class: 'btn btn-neutral btn-sm', href: `mailto:${officeEmail}`, text: '✉️ Email Church Office' }) : null,
        liveHref ? el('a', { class: 'btn btn-emerald btn-sm', href: liveHref, target: '_blank', rel: 'noopener noreferrer', text: '▶ Watch Live / Sermons' }) : null,
        podHref ? el('a', { class: 'btn btn-neutral btn-sm', href: podHref, target: '_blank', rel: 'noopener noreferrer', text: '🎙️ Sermon Podcast' }) : null,
        giveHref ? el('a', { class: 'btn btn-neutral btn-sm', href: giveHref, target: '_blank', rel: 'noopener noreferrer', text: '🤲 Church Giving' }) : null,
        safeUrl(socials.youtube) ? el('a', { class: 'btn btn-neutral btn-sm', href: safeUrl(socials.youtube), target: '_blank', rel: 'noopener noreferrer', text: 'YouTube' }) : null,
        safeUrl(socials.facebook) ? el('a', { class: 'btn btn-neutral btn-sm', href: safeUrl(socials.facebook), target: '_blank', rel: 'noopener noreferrer', text: 'Facebook' }) : null,
        siteHref ? el('a', { class: 'btn btn-neutral btn-sm', href: siteHref, target: '_blank', rel: 'noopener noreferrer', text: 'Church Website' }) : null
      ].filter(Boolean);

      const importedSundayRhythmCard = el('div', { class: 'card card-harbor block-gap-end' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: `⛪ This Sunday at ${tenant.name}` }),
          cfg.serviceTimesNote ? el('span', { class: 'badge badge-emerald', text: `🕒 ${formatServiceHoursHuman(cfg.serviceTimesNote)}` }) : null
        ]),
        actionLinks.length ? el('div', { class: 'stack-row block-gap-sm' }, actionLinks) : null,
        sermons.length
          ? el('div', { class: 'data-list block-gap-sm' }, sermons.slice(0, 3).map(sm =>
              el('a', {
                class: 'data-row',
                href: safeUrl(sm.url) || liveHref || '#',
                target: '_blank',
                rel: 'noopener noreferrer'
              }, [
                el('div', {}, [
                  el('strong', { text: sm.title || 'Recent Sunday Sermon' }),
                  el('p', { class: 'muted', text: sm.publishedAt ? `Sermon · ${sm.publishedAt}` : 'Recent Sermon' })
                ]),
                el('span', { class: 'badge badge-harbor', text: 'Watch →' })
              ])
            ))
          : null
      ]);
      sunWrap.appendChild(importedSundayRhythmCard);
    }
    const openSundayConnectCard = () => {
      const porchBtn = typeof document !== 'undefined' ? document.getElementById('v3050-porch-connect-btn') : null;
      if (porchBtn && typeof porchBtn.click === 'function') { porchBtn.click(); return; }
      import('../core/clean-fit-wave-a-v305.js').then((mod) => {
        if (typeof mod?.renderPewConnectCardSheet === 'function') {
          const host = el('div', { class: 'data-list' });
          mod.renderPewConnectCardSheet(host, { onDone: () => closeShell(true) });
          openSheet({ title: '\uD83D\uDC4B New Here? 30-Sec Connect Card', subtitle: 'Share just your first name \u2014 zero spam lists.', bodyNodes: [host] });
        }
      }).catch(() => {});
    };
    const sundayTiles = el('div', { class: 'gui-tile-grid block-gap-end' }, [
      { icon: '\uD83E\uDE91', title: 'Meet at Door', hint: 'Friendly greeter waiting at the door', fn: onOpenWalkInDoor },
      { icon: '\uD83D\uDE97', title: 'Sunday Ride', hint: 'Matched to walker or wheelchair space', fn: onOpenSundayRide },
      { icon: '\uD83C\uDFA7', title: 'Quiet / Sensory', hint: 'Calm low-light sanctuary seating', fn: onOpenQuietSensory },
      { icon: '\uD83D\uDC4B', title: 'New Here?', hint: '30-sec warm hello \u2014 zero spam', fn: openSundayConnectCard }
    ].map(item => el('div', { class: 'gui-tile-cell' }, [
      el('button', { type: 'button', class: 'gui-tile-btn', onClick: item.fn }, [
        el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: item.icon }),
        el('strong', { class: 'gui-tile-title', text: item.title }),
        el('span', { class: 'gui-tile-hint', text: item.hint })
      ])
    ])));
    sunWrap.appendChild(sundayTiles);

    if (churchEvents.length) {
      const calGroup = el('div', { class: 'gui-inset-group' }, [
        el('h2', { class: 'gui-shelf-title', text: 'Upcoming Church Schedule' }),
        el('div', { class: 'gui-row-list' }, churchEvents.slice(0, 5).map(ev =>
          el('button', {
            type: 'button',
            class: 'gui-two-line-row',
            onClick: () => openEventQuickSheet(ev)
          }, [
            el('span', { class: 'gui-row-icon', 'aria-hidden': 'true', text: '📅' }),
            el('span', { class: 'gui-row-main' }, [
              el('strong', { class: 'gui-row-title', text: ev.title }),
              el('span', { class: 'gui-row-meta', text: ev.whenLabel || 'This Week' })
            ]),
            el('span', { class: 'badge badge-harbor', text: 'Details ›' })
          ])
        ))
      ]);
      sunWrap.appendChild(calGroup);
    }
    const staffList = Array.isArray(cfg.importedStaff) ? cfg.importedStaff : [];
    if (staffList.length) {
      const staffInitials = name => {
        const parts = String(name || '')
          .replace(/\b(?:pastor|rev\.?|reverend|dr\.?|elder|deacon|minister|father|fr\.?)\b/gi, ' ')
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        if (!parts.length) return 'CH';
        return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      };
      const buildStaffAvatar = st => {
        const wrap = el('span', { class: 'staff-avatar-wrap', 'aria-hidden': 'true' });
        const mono = el('span', { class: 'staff-avatar-monogram', text: staffInitials(st.name) });
        const photoHref = safeUrl(st.photoUrl);
        if (photoHref) {
          const img = el('img', { class: 'staff-avatar-img', src: photoHref, alt: st.name || 'Church leader', loading: 'lazy' });
          img.referrerPolicy = 'no-referrer';
          img.addEventListener('error', () => {
            img.remove();
            if (!wrap.contains(mono)) wrap.appendChild(mono);
          });
          wrap.appendChild(img);
        } else {
          wrap.appendChild(mono);
        }
        return wrap;
      };
      const importedStaffCard = el('div', { class: 'card block-gap-sm' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: '👋 Pastors & Church Leadership' }),
          el('span', { class: 'badge badge-harbor', text: `${staffList.length} ${staffList.length === 1 ? 'role' : 'roles'}` })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, staffList.slice(0, 8).map(st =>
          el('button', {
            type: 'button',
            class: 'data-row data-row-btn',
            onClick: () => openStaffQuickSheet(st, buildStaffAvatar)
          }, [
            el('div', { class: 'staff-row-lead' }, [
              buildStaffAvatar(st),
              el('div', {}, [
                el('strong', { text: st.name }),
                el('p', { class: 'muted', text: st.roleTitle || 'Ministry Staff' })
              ])
            ]),
            el('span', { class: 'badge badge-harbor', text: 'Contact ›' })
          ])
        ))
      ]);
      sunWrap.appendChild(importedStaffCard);
    }

    const resList = Array.isArray(cfg.importedResources) ? cfg.importedResources : [];
    if (resList.length) {
      sunWrap.appendChild(el('div', { class: 'card block-gap-sm' }, [
        el('div', { class: 'card-head' }, [
          el('strong', { text: '📚 Church Resources & Next Steps' }),
          el('span', { class: 'badge badge-emerald', text: `${resList.length} links` })
        ]),
        el('div', { class: 'data-list block-gap-sm' }, resList.slice(0, 6).map(r => {
          const href = safeUrl(r.url);
          return href
            ? el('a', { class: 'data-row', href, target: '_blank', rel: 'noopener noreferrer' }, [
                el('strong', { text: r.title }),
                el('span', { class: 'badge badge-harbor', text: r.category || 'Open →' })
              ])
            : el('div', { class: 'data-row' }, [
                el('strong', { text: r.title }),
                el('span', { class: 'badge', text: r.category || 'Resource' })
              ]);
        }))
      ]));
    }

    container.appendChild(sunWrap);
    return;
  }

  // Populated Ministries & Groups (Kids, Youth, Small Groups, Care, Serve) at top of Circles & Mentoring
  const circlesCfg = getConfig();
  const minList = Array.isArray(circlesCfg.importedMinistries) ? circlesCfg.importedMinistries : [];
  if (minList.length) {
    const laneIcons = { kids: '🧒', youth: '🎒', groups: '🤝', care: '💛', serve: '🙌' };
    container.appendChild(el('div', { class: 'card card-harbor block-gap-end' }, [
      el('div', { class: 'card-head' }, [
        el('strong', { text: '🌱 Ministries, Kids, Youth & Groups' }),
        el('span', { class: 'badge badge-emerald', text: `${minList.length} active` })
      ]),
      el('div', { class: 'data-list block-gap-sm' }, minList.slice(0, 10).map(m =>
        el('button', {
          type: 'button',
          class: 'data-row data-row-btn',
          onClick: () => openMinistryQuickSheet(m)
        }, [
          el('div', {}, [
            el('strong', { text: `${laneIcons[m.lane] || '🌱'} ${m.name}` }),
            el('p', { class: 'muted', text: [m.schedule, m.summary].filter(Boolean).join(' · ') || 'Active church ministry' })
          ]),
          el('span', { class: 'badge badge-harbor', text: `${(m.lane || 'groups').toUpperCase()} ›` })
        ])
      ))
    ]));
  }

  const cirWrap = el('div', { id: 'l1-gather-bridges' });
  const circleGrid = el('div', { class: 'gui-tile-grid' }, [
    { icon: '🧭', title: '1-on-1 Mentoring', hint: '90-day coffee walking partner', fn: onOpenMentoring },
    { icon: '👋', title: 'Common Ground', hint: 'People like me in shared stages', fn: onOpenCommonGround },
    { icon: '👶', title: 'Parent Bridge', hint: 'Kids in same Sunday class', fn: onOpenParentBridge },
    { icon: '🏡', title: 'Block Neighbor Kit', hint: 'Meet your closest 5 homes', fn: onOpenBlockKit },
    { icon: '🛟', title: '2-Hr Caregiver Break', hint: 'Screened pair gives caregivers a break', fn: onOpenRespite },
    { icon: '🙌', title: 'Good News Wall', hint: 'Read answered prayers from neighbors', fn: onOpenGoodNews }
  ].map(c => el('div', { class: 'gui-tile-cell' }, [
    el('button', { type: 'button', class: 'gui-tile-btn', onClick: c.fn }, [
      el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: c.icon }),
      el('strong', { class: 'gui-tile-title', text: c.title }),
      el('span', { class: 'gui-tile-hint', text: c.hint })
    ])
  ])));
  cirWrap.appendChild(circleGrid);
  container.appendChild(cirWrap);
}

// ============================================================================
// 4. Floating Thumb-Zone [↑ Top · ☰ Switch · 🚨 988] Quick-Nav Pill (Supports Left/Right Handedness!)
// ============================================================================
export function mountFloatingQuickNavPill({ onOpenCrisisDoor, onOpenSafetyCard, onSelectSubView } = {}) {
  if (typeof document === 'undefined' || document.getElementById('floatingQuickNavPill')) return;

  if (state.profile?.leftHandedThumb) {
    document.documentElement.dataset.thumbHand = 'left';
  }

  const topBtn = el('button', {
    type: 'button',
    id: 'fqnTopBtn',
    class: 'fqn-btn fqn-btn-top',
    'aria-label': 'Scroll back to top',
    text: '\u2191 Top',
    hidden: true,
    onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' })
  });

  const pill = el('div', {
    id: 'floatingQuickNavPill',
    class: 'floating-quick-nav r5-fqn-compact'
  }, [
    topBtn,
    el('button', {
      type: 'button',
      class: 'fqn-btn fqn-btn-safety',
      id: 'fqnSafetyCardBtn',
      'aria-label': '1-Tap Emergency Safety and AED Card',
      text: '\u{1FA7A} Safety',
      onClick: () => { if (typeof onOpenSafetyCard === 'function') onOpenSafetyCard(); }
    }),
    el('button', {
      type: 'button',
      class: 'fqn-btn fqn-btn-urgent',
      'aria-label': 'Urgent Crisis and 988 Lifelines',
      text: '\u{1F6A8} 988',
      onClick: () => {
        if (typeof onOpenCrisisDoor === 'function') onOpenCrisisDoor();
      }
    })
  ]);

  document.body.appendChild(pill);

  const syncVisibility = () => {
    const shellOpen = document.body.classList?.contains?.('shell-open');
    const kbOpen = document.documentElement.classList?.contains?.('keyboard-open');
    pill.hidden = Boolean(shellOpen || kbOpen);
    topBtn.hidden = (window.scrollY || 0) < 600;
  };
  syncVisibility();
  window.addEventListener('scroll', syncVisibility, { passive: true });
  document.addEventListener('splice:shell-closed', syncVisibility);
  document.addEventListener('splice:open-quick-switcher', () => {
    openQuickSpaceAndTabSwitcherSheet({ onSelectSubView });
  });
}

function openQuickSpaceAndTabSwitcherSheet() {
  openSegmentedVisualMicroSheet({
    title: 'Jump to Any Space',
    tabs: [
      {
        key: 'spaces',
        icon: '🧭',
        label: 'All Spaces',
        render: stage => {
          const grid = el('div', { class: 'gui-tile-grid' }, UNIFIED_SPACES.map(sp =>
            el('div', { class: 'gui-tile-cell' }, [
              el('button', {
                type: 'button',
                class: 'gui-tile-btn',
                onClick: () => {
                  closeShell(true);
                  setSpace(sp.id);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }
              }, [
                el('span', { class: 'gui-tile-icon', 'aria-hidden': 'true', text: sp.icon }),
                el('strong', { class: 'gui-tile-title', text: sp.label }),
                el('span', { class: 'gui-tile-hint', text: sp.shortPurpose || '' })
              ])
            ])
          ));
          stage.appendChild(grid);
        }
      }
    ]
  });
}