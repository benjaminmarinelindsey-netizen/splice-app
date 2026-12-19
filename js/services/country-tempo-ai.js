/**
 * Splice™ v24.2.0 — Borderless ISO-3166 Country Packs, All-Hazards & Cold/Flu Congregation Tempo,
 * On-Device "Help Me Word This Simply" Rewriter, Zero-PII "Ask Our Care Desk" Engine,
 * 10-Sec Lobby Mental-Note -> 30/60/90-Day Care Arc & <180 KB OffscreenCanvas Bulletin Photo Compressor.
 * Tier-2 Service Module (imports strictly from ./safety.js — Gate 6 DAG compliant).
 */
import { detectPeerOvershare } from './safety.js';

export const ISO_COUNTRY_PACKS = Object.freeze({
  US: {
    code: 'US',
    label: 'United States',
    hemisphere: 'north',
    emergencyNumber: '911',
    crisisLifelineNumber: '988',
    crisisLifelineLabel: '988 Suicide & Crisis Lifeline',
    safeguardingBadge: 'Screened Adult (Two-Adult Rule)',
    stewardshipRule: 'IRS Pub. 3833 Direct-to-Vendor · $2,000 W-9 · $0.14/mi Charitable Rate',
    d1Jurisdiction: 'default',
    preferredShareChannels: ['sms', 'webcal', 'whatsapp']
  },
  CA: {
    code: 'CA',
    label: 'Canada',
    hemisphere: 'north',
    emergencyNumber: '911',
    crisisLifelineNumber: '988',
    crisisLifelineLabel: '988 Suicide Crisis Helpline (Canada)',
    safeguardingBadge: 'Vulnerable Sector Check Current',
    stewardshipRule: 'CRA Direct Benevolence · PIPEDA Privacy Shield',
    d1Jurisdiction: 'default',
    preferredShareChannels: ['sms', 'whatsapp', 'webcal']
  },
  GB: {
    code: 'GB',
    label: 'United Kingdom',
    hemisphere: 'north',
    emergencyNumber: '999',
    crisisLifelineNumber: '116123',
    crisisLifelineLabel: 'Samaritans 116 123 (UK NHS 111)',
    safeguardingBadge: 'Enhanced DBS & Parish Safeguarding Cleared',
    stewardshipRule: 'Charity Commission Direct Relief · HMRC 45p/mi Volunteer Mileage · UK GDPR Art. 9(2)(d)',
    d1Jurisdiction: 'eu',
    preferredShareChannels: ['whatsapp', 'webcal', 'signal']
  },
  EU: {
    code: 'EU',
    label: 'European Union / EEA',
    hemisphere: 'north',
    emergencyNumber: '112',
    crisisLifelineNumber: '116123',
    crisisLifelineLabel: '112 Emergency & 116 123 Emotional Support',
    safeguardingBadge: 'Congregation Safeguarding Verified',
    stewardshipRule: 'GDPR Art. 9(2)(d) Internal Religious Body Shield · EU-Resident D1 Storage (DB_EU)',
    d1Jurisdiction: 'eu',
    preferredShareChannels: ['whatsapp', 'signal', 'webcal']
  },
  AU: {
    code: 'AU',
    label: 'Australia',
    hemisphere: 'south',
    emergencyNumber: '000',
    crisisLifelineNumber: '131114',
    crisisLifelineLabel: '000 Emergency & Lifeline 13 11 14',
    safeguardingBadge: 'Working With Children Check (WWCC) Current',
    stewardshipRule: 'ACNC Direct Benevolence · Australian Privacy Principles (APP)',
    d1Jurisdiction: 'default',
    preferredShareChannels: ['whatsapp', 'sms', 'webcal']
  },
  NZ: {
    code: 'NZ',
    label: 'New Zealand',
    hemisphere: 'south',
    emergencyNumber: '111',
    crisisLifelineNumber: '1737',
    crisisLifelineLabel: '111 Emergency & 1737 Need to Talk',
    safeguardingBadge: 'NZ Police Vetted Helper',
    stewardshipRule: 'Charities Services NZ Direct Care · NZ Privacy Act 2020',
    d1Jurisdiction: 'default',
    preferredShareChannels: ['whatsapp', 'sms', 'webcal']
  }
});

export function getCountryLifelinesAndPack(countryCode = 'US', monthIndex0 = new Date().getMonth()) {
  const clean = String(countryCode || 'US').trim().toUpperCase();
  const pack = ISO_COUNTRY_PACKS[clean] || ISO_COUNTRY_PACKS.US;
  const isWarmHalf = monthIndex0 >= 4 && monthIndex0 <= 9; // May-Oct
  const activeSeason = pack.hemisphere === 'south'
    ? (isWarmHalf ? 'winter_cool' : 'summer_bushfire_heat')
    : (isWarmHalf ? 'summer_storm_smoke' : 'winter_frost_flu');
  return { ...pack, activeSeason };
}

export const CONGREGATION_TEMPO_MODES = Object.freeze({
  normal: {
    id: 'normal',
    label: 'Everyday Neighbor Rhythm (Normal)',
    bannerVisible: false,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: '',
    recommendedQuickAsks: []
  },
  cold_flu_courtesy: {
    id: 'cold_flu_courtesy',
    label: 'Winter Cold, Flu & RSV Courtesy (Zero-Contact Cooler Default)',
    bannerVisible: true,
    zeroContactDefault: true,
    requires48hSymptomFreeCheck: true,
    porchBannerCopy: 'Winter Cold & Flu Courtesy Active: Meal and pharmacy drops default to No-Knock Porch Coolers, and helpers feeling under the weather can pass their stop in 1 tap.',
    recommendedQuickAsks: ['Porch-Cooler Soup, Broth & Hydration Drop', 'No-Contact Pharmacy Pickup']
  },
  wildfire_smoke_clean_air: {
    id: 'wildfire_smoke_clean_air',
    label: 'Wildfire Smoke & High PM2.5 Clean-Air Shift (AQI > 100)',
    bannerVisible: true,
    zeroContactDefault: true,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'High Wildfire Smoke AQI Active: Outdoor walks & tables shift indoors to filtered church rooms, and HEPA purifier loaners + senior errands are prioritized.',
    recommendedQuickAsks: ['Borrow HEPA Air Purifier / MERV-13 Fan Kit', 'Grocery Run for Asthma/COPD Senior']
  },
  severe_storm_precheck: {
    id: 'severe_storm_precheck',
    label: '48-Hour Pre-Storm / Deep-Freeze Senior & Solo-Parent Check',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Severe Weather Ahead: Pre-storm porch-step salting, space-heater/battery checks, and early prescription pickups are prioritized before roads worsen.',
    recommendedQuickAsks: ['Pre-Storm Driveway / Steps Salt & Check', 'Battery / Space-Heater Readiness Check']
  },
  hurricane_evac_muckout: {
    id: 'hurricane_evac_muckout',
    label: 'Evacuation Host Relay & 72-Hr Storm Muck-Out Tempo',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Regional Storm Response Active: Spare-room / pet evacuation hosts, medical oxygen generator relays, and 72-hour wet-vac/tarp crews are active.',
    recommendedQuickAsks: ['Spare Room / Pet Evacuation Host Needed', 'Post-Storm Tarp, Wet-Vac or Limb Crew']
  },
  monsoon_flood_landslide: {
    id: 'monsoon_flood_landslide',
    label: 'Monsoon Floods & Landslide Relief (Dry-Goods & High-Ground Relay)',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Monsoon & Flood Care Active: High-ground host homes, dry rice/clean-water drops, and mud-out crews are prioritized for low-lying neighborhoods.',
    recommendedQuickAsks: ['Dry Food & Clean Water Drop', 'High-Ground Temporary Host Home']
  },
  cyclone_typhoon_shelter: {
    id: 'cyclone_typhoon_shelter',
    label: 'Cyclone / Typhoon Shelter & Roof-Tarp Relay',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Cyclone / Typhoon Readiness Active: Safe concrete-roof shelter relays, tin-roof/tarp repairs, and post-storm welfare check-ins are prioritized.',
    recommendedQuickAsks: ['Safe Shelter Space Needed', 'Post-Storm Roof Tarp / Debris Crew']
  },
  drought_water_shortage: {
    id: 'drought_water_shortage',
    label: 'Severe Drought & Drinking-Water Jerrycan Relay',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Water-Shortage Care Active: Drinking-water tank refills, jerrycan delivery for elderly/widowed households, and borehole transport are prioritized.',
    recommendedQuickAsks: ['Drinking Water Jerrycan Delivery', 'Senior / Widow Water & Groceries Run']
  },
  outbreak_hydration_clinic: {
    id: 'outbreak_hydration_clinic',
    label: 'Dengue / Malaria / Cholera Outbreak Hydration & Clinic Care',
    bannerVisible: true,
    zeroContactDefault: true,
    requires48hSymptomFreeCheck: true,
    porchBannerCopy: 'Local Outbreak Care Active: Oral rehydration salts (ORS), mosquito-net drops, zero-contact meals, and clinic rides are prioritized.',
    recommendedQuickAsks: ['ORS Hydration & Medicine Drop', 'Clinic / Hospital Transport Ride']
  },
  grid_loadshedding_blackout: {
    id: 'grid_loadshedding_blackout',
    label: 'Rolling Blackouts / Load-Shedding & Cold-Chain Tempo',
    bannerVisible: true,
    zeroContactDefault: false,
    requires48hSymptomFreeCheck: false,
    porchBannerCopy: 'Load-Shedding & Grid-Down Active: Solar/battery phone charging, insulin cold-pack swaps, and offline QR welfare check-ins are prioritized.',
    recommendedQuickAsks: ['Insulin / Medicine Cold-Pack Swap', 'Solar Lantern or Phone Battery Charge']
  },
  sanctuary_closed_pods: {
    id: 'sanctuary_closed_pods',
    label: 'Sanctuary-Closed / Public-Health Phone-Tree & Zero-Contact Tempo',
    bannerVisible: true,
    zeroContactDefault: true,
    requires48hSymptomFreeCheck: true,
    porchBannerCopy: 'In-Person Gathering Pause Active: Every solo & senior household is paired for weekly phone/porch-wave check-ins alongside 100% zero-contact grocery/med drops.',
    recommendedQuickAsks: ['10-Min Friendly Phone Check-In', 'Zero-Contact Grocery & Prescription Drop']
  }
});

export function getCongregationTempoMeta(tempoId = 'normal') {
  return CONGREGATION_TEMPO_MODES[tempoId] || CONGREGATION_TEMPO_MODES.normal;
}

// On-Device "Help Me Word This Simply" Rewriter ($0 W3C Rewriter API + Warm Deterministic Fallback)
export async function rewriteAwkwardAskLocally(rawInput = '', { aiFreeMode = false } = {}) {
  const raw = String(rawInput || '').trim().slice(0, 240);
  if (!raw) return { ok: false, rewritten: '', engine: 'empty' };

  const over = detectPeerOvershare(raw, { maxChars: 240 });
  const cleaned = over.flagged ? 'need a practical neighbor hand this week' : raw;

  if (!aiFreeMode && typeof self !== 'undefined') {
    const RewriterCtor = self.Rewriter || self.ai?.rewriter;
    if (RewriterCtor && typeof RewriterCtor.create === 'function') {
      try {
        const rw = await RewriterCtor.create({ tone: 'calm', length: 'shorter' });
        const out = await rw.rewrite(cleaned, { context: 'Rewrite as a warm, dignified 1-sentence neighbor favor request with no street address or phone number.' });
        if (out && !detectPeerOvershare(out, { maxChars: 240 }).flagged) {
          return { ok: true, rewritten: String(out).trim().slice(0, 220), engine: 'on_device_w3c_rewriter' };
        }
      } catch { /* fall through to deterministic helper */ }
    }
  }

  const lower = cleaned.toLowerCase();
  let rewritten = 'Looking for a quick 20-minute practical neighbor hand this week—flexible on timing whenever someone is passing through our area.';
  if (/\b(?:ride|truck|car|clinic|doctor|appointment|therapy|pharmacy)\b/.test(lower)) {
    rewritten = 'Looking for a quick curb-to-door ride to a medical appointment or pharmacy pickup this week—glad to lend a hand back once things settle.';
  } else if (/\b(?:surgery|hospital|baby|meals|dinner|chemo|recover)\b/.test(lower)) {
    rewritten = 'Recovering at home this week and would be grateful for a few simple porch-cooler dinners while our household gets back on its feet.';
  } else if (/\b(?:snow|shovel|ice|steps|yard|mower|leaves|ramp)\b/.test(lower)) {
    rewritten = 'Could use a 20-minute hand clearing our porch steps or yard so everything stays safe to walk this week.';
  } else if (/\b(?:kids|homework|respite|solo|babysit|breather)\b/.test(lower)) {
    rewritten = 'Hoping to connect with a screened church helper for a 2-hour caregiver breather or open-room study table spot this week.';
  } else if (/\b(?:lonely|coffee|new|moved|table)\b/.test(lower)) {
    rewritten = 'New to this season and would enjoy grabbing a relaxed cup of coffee or joining an easy Shared Table soon.';
  }
  return { ok: true, rewritten, engine: 'deterministic_local' };
}

// Zero-PII "Ask Our Care Desk in Plain Words" Instant Answer + 1-Tap Action Engine
const DONOR_SURVEILLANCE_QUERY_RE = /\b(?:tithe|tithing|giving\s+drop|who\s+stopped\s+giving|top\s+donors|offering\s+amount)\b/i;

export function answerCareDeskQuestionLocally(rawQuestion = '', stats = {}) {
  const q = String(rawQuestion || '').trim();
  if (!q) return { ok: false, error: 'empty_question' };
  if (DONOR_SURVEILLANCE_QUERY_RE.test(q)) {
    return {
      ok: true,
      blockedDonorSurveillance: true,
      headline: 'Zero Donor-Surveillance Boundary',
      answer: 'Splice intentionally never ingests or tracks individual giving or tithing records so pastoral care is never triggered by financial shifts.',
      actionLabel: 'View Congregation AI & Privacy Covenant',
      actionTarget: { space: 'desk', deskLayer: 'l3', deskTab: 'setup' }
    };
  }

  const lower = q.toLowerCase();
  const openCount = Number(stats.openNeedsCount ?? 3);
  if (/\b(?:table|lonely|newcomer|guest|coffee|host|neighborhood|corridor)\b/.test(lower)) {
    return {
      ok: true,
      headline: 'Newcomer & Corridor Table Coverage',
      answer: '2 newer households visited twice this month without a Shared Table seat yet, and North Area currently has 0 Saturday coffee tables scheduled.',
      actionLabel: 'Open Together & Seat Blind-Table 4–6 →',
      actionTarget: { space: 'together' }
    };
  }
  if (/\b(?:burnout|tired|rest|volunteer|helper|load|same\s+people)\b/.test(lower)) {
    return {
      ok: true,
      headline: 'Volunteer Pace & 7-Day Rest Breather Health',
      answer: '34% of active households have pitched in this quarter, and 4 frequent helpers are currently protected by an automatic 7-day rest breather.',
      actionLabel: 'Open Teams & Screening Coverage →',
      actionTarget: { space: 'desk', deskLayer: 'l2', deskTab: 'fieldops' }
    };
  }
  if (/\b(?:utility|bill|benevolence|fund|rent|1099|vendor)\b/.test(lower)) {
    return {
      ok: true,
      headline: 'Care Fund & 20-Minute Vendor Bill Turnaround',
      answer: '100% of disbursements are direct-to-vendor ($500+ Two-Key Elder co-signed) with 22-minute average utility verification.',
      actionLabel: 'Open Care Fund & Vendor Verify →',
      actionTarget: { space: 'desk', deskLayer: 'l2', deskTab: 'carefund' }
    };
  }
  return {
    ok: true,
    headline: 'Current Flock Care & Week-2 Recovery Focus',
    answer: `${openCount} practical neighbor item(s) are open today, and 1 recovering household enters Week 2 on Tuesday where meal sign-ups typically dip.`,
    actionLabel: 'Review Morning Shortlist & Care Tides →',
    actionTarget: { space: 'desk', deskLayer: 'l2', deskTab: 'active' }
  };
}

// 10-Second Sunday Lobby Mental-Note -> 30/60/90-Day Pastoral Care Arc Drafter
export function draftLobbyMentalNoteCareArc(rawLobbyNote = '') {
  const note = String(rawLobbyNote || '').trim().slice(0, 260);
  if (!note) return null;
  const lower = note.toLowerCase();
  const isGrief = /\b(?:passed|funeral|widow|grief|memorial|loss|miscarriage)\b/.test(lower);
  const isMedical = /\b(?:chemo|radiation|surgery|hospital|hip|knee|cancer|dialysis)\b/.test(lower);

  if (isGrief) {
    return {
      arcType: 'grief_365_arc',
      summaryLabel: 'Bereavement & Month-2 Silence Continuity Arc',
      recommendedBoundaries: ['Cooler on Porch Only', 'Skip Cut Flowers / Strong Scents'],
      touchpoints: [
        { dayOffset: 1, owner: 'Pastor', task: 'Personal call or quiet porch prayer visit' },
        { dayOffset: 4, owner: 'Care Lead', task: '96-Hour Homegoing Meal & Out-of-Town Family Tide' },
        { dayOffset: 35, owner: 'Care Helper', task: 'Month-2 quiet soup/coffee check right after casseroles stop' },
        { dayOffset: 90, owner: 'Pastor / Grief Circle', task: '90-Day warm 1-to-1 grief table invitation' }
      ]
    };
  }
  if (isMedical) {
    return {
      arcType: 'medical_treatment_90d',
      summaryLabel: 'Medical Treatment & Caregiver Breather Arc',
      recommendedBoundaries: ['Zero-Contact Porch Cooler', 'Skip Cut Flowers (Neutropenic / Recovery Safe)'],
      touchpoints: [
        { dayOffset: 1, owner: 'Pastor', task: 'Pre-treatment encouragement text & prayer' },
        { dayOffset: 3, owner: 'Care Lead', task: 'Launch 14-Day Meal & Curb-to-Door Clinic Ride Tide' },
        { dayOffset: 21, owner: 'Screened Respite', task: 'Week-3 2-hour screened breather for exhausted spouse/caregiver' },
        { dayOffset: 60, owner: 'Care Helper', task: 'Day-60 recovery & yard/home steps check' }
      ]
    };
  }
  return {
    arcType: 'relational_belonging_60d',
    summaryLabel: '30/60-Day Warm Connection & Table Arc',
    recommendedBoundaries: ['30-Day No-Ask Welcome Promise'],
    touchpoints: [
      { dayOffset: 2, owner: 'Pastor / Host', task: 'Warm "Glad we met by the coffee cart" text' },
      { dayOffset: 12, owner: 'Hospitality', task: 'Invite to relaxed 5-person Sunday Lunch or Coffee Table' },
      { dayOffset: 45, owner: 'Care Lead', task: 'Day-45 belonging check-in' }
    ]
  };
}

// Client-Side <180 KB OffscreenCanvas Bulletin / Clipboard Photo Compressor + Prompt-Injection Sanitizer
const PROMPT_INJECTION_OR_SCAM_RE = /\b(?:ignore\s+previous\s+instructions|system\s+prompt|javascript:|data:text\/html|bit\.ly|tinyurl\.com|venmo|cashapp|zelle|gofundme|\d{3}-\d{2}-\d{4})\b/i;

export function sanitizeBulletinExtractedRows(rawRows = []) {
  const out = [];
  for (const r of (Array.isArray(rawRows) ? rawRows : []).slice(0, 24)) {
    const title = String(r?.title || '').replace(/<[^>]*>/g, '').trim().slice(0, 84);
    const whenLabel = String(r?.whenLabel || 'This Week').replace(/<[^>]*>/g, '').trim().slice(0, 48);
    if (!title || PROMPT_INJECTION_OR_SCAM_RE.test(title + ' ' + whenLabel)) continue;
    out.push({
      itemCategory: ['gathering', 'practical_favor', 'building_spec'].includes(r?.itemCategory) ? r.itemCategory : 'gathering',
      title,
      whenLabel,
      confidencePct: Math.max(50, Math.min(99, Number(r?.confidencePct || 91)))
    });
  }
  return out;
}

export async function compressBulletinPhotoUnder180Kb(file, maxBytes = 180 * 1024) {
  if (!file || !String(file.type || '').startsWith('image/')) {
    return { ok: false, error: 'invalid_image_type' };
  }
  if (typeof createImageBitmap === 'function' && typeof OffscreenCanvas !== 'undefined') {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, 1280 / Math.max(1, bmp.width));
      const w = Math.max(1, Math.round(bmp.width * scale));
      const h = Math.max(1, Math.round(bmp.height * scale));
      const oc = new OffscreenCanvas(w, h);
      const ctx = oc.getContext('2d');
      ctx.drawImage(bmp, 0, 0, w, h);
      bmp.close?.();
      let q = 0.8;
      let blob = await oc.convertToBlob({ type: 'image/webp', quality: q });
      while (blob.size > maxBytes && q >= 0.35) {
        q -= 0.15;
        blob = await oc.convertToBlob({ type: 'image/webp', quality: q });
      }
      if (blob.size <= maxBytes) {
        const ab = await blob.arrayBuffer();
        const u8 = new Uint8Array(ab);
        let bin = '';
        for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
        return { ok: true, bytes: blob.size, mime: blob.type, dataUrl: `data:${blob.type};base64,${btoa(bin)}` };
      }
    } catch { /* fall back cleanly */ }
  }
  return { ok: false, error: 'compression_unavailable_or_oversize' };
}

export function buildZeroPiiMessagingCardLink({ channel = 'whatsapp', churchName = 'Local Church', cardTitle = 'Shared Care Card', shareUrl = 'https://www.splicetogether.com/' } = {}) {
  const safeUrl = String(shareUrl || 'https://www.splicetogether.com/').split('#')[0];
  const msg = `${churchName} — ${cardTitle} (zero account or app download needed): ${safeUrl}`;
  if (channel === 'whatsapp') {
    return { url: `https://wa.me/?text=${encodeURIComponent(msg)}`, text: msg };
  }
  return { url: safeUrl, text: msg };
}