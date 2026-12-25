/**
 * Splice™ v24.3.0 — Pew Safeguarding, Anti-Fixation Velocity Cap, Small-Town <100 Corridor Cloak,
 * Severe Anaphylaxis Sealed-Only Switch, Day-Of T-4h / T-90m Reliability, 4-Chip Porch Relay,
 * 14-Day Owner-Minted Crisis Quarterback, Soft-Socializing / Rule-of-3 / SIX Cs / Temperament Wiring,
 * Leader-Only Per-Household Care Story Briefing & 365-Day Grief / 8-Name Beyond-the-Walls Deacon Flock.
 * Tier-2 Service Module (imports strictly from ../core/* and ./safety.js — Gate 6 DAG compliant).
 */
import { assertPairSafe } from './safety.js';

export const HOUSEHOLD_COMFORT_BOUNDARIES = Object.freeze([
  { id: 'cooler_no_doorbell', label: '🚪 Cooler on Porch Only (Skip Doorbell)' },
  { id: 'texts_ok_pause_calls', label: '📵 Texts Welcome — Pausing Phone Calls' },
  { id: 'skip_cut_flowers_scents', label: '🌿 Please Skip Cut Flowers & Strong Scents' },
  { id: 'dog_or_gate_note', label: '🐶 Friendly Dog in Yard — Check Gate Note' }
]);

export const FIFTEEN_MINUTE_EXPECTATION_SHIELD =
  'Quick Porch-Drop Courtesy: Your neighbor helper is swinging by between errands and has another stop right after—no need to host, tidy up, or invite inside. Disposable containers are encouraged so there are zero dishes to return.';

export const PORCH_RELAY_CHIPS = Object.freeze([
  { id: 'heading_over_15m', label: '🚗 Heading over (~15 min)' },
  { id: 'running_20m_late', label: '⏰ Running 20 min late' },
  { id: 'in_porch_cooler', label: '🍲 Placed in porch cooler now' },
  { id: 'timing_shifted', label: '📅 Timing shifted — check updated card' }
]);

export const SOFT_SOCIALIZING_FORMATS = Object.freeze([
  { id: 'quiet_book_coffee', title: 'Quiet Coffee & Study / Reading Bench', dial: '🌿 Come Quietly — No Small Talk Required', seats: 6 },
  { id: 'freezer_prep_crew', title: 'Saturday Church-Kitchen Freezer Soup Crew', dial: '🌿 Shoulder-to-Shoulder Hands-Busy', seats: 8 },
  { id: 'mens_open_workbench', title: 'Tuesday 9 AM Open Shop & Ramp-Build Bench', dial: '🔧 Shoulder-to-Shoulder Project Bench', seats: 8 },
  { id: 'paved_walk_loop', title: '30-Min Paved Park Walking Loop', dial: '🌿 Side-by-Side Low-Pressure Walk', seats: 10 },
  { id: 'story_supper_table', title: 'Sunday Soup & Conversation Table', dial: '☕ Warm Conversation & Story Table', seats: 6 }
]);

export const POTLUCK_CHIPS = Object.freeze([
  { id: 'main_dish', label: '🥗 Main Dish' },
  { id: 'bread_or_side', label: '🥖 Bread or Simple Side' },
  { id: 'kid_friendly_dessert', label: '🍪 Kid-Friendly Fruit or Dessert' }
]);

export const SIX_CS_PORCH_POCKET_TIPS = Object.freeze({
  grief: {
    title: '30-Second Helpful Presence Tip (Grief & Loss)',
    say: 'Left warm dinner in the cooler—thinking of your family today, zero need to text back.',
    choice: 'Would Wednesday or Friday afternoon work better for a quick grocery drop?',
    skip: 'Skip phrases like "Everything happens for a reason" or open-ended "Call me if you need anything."'
  },
  medical: {
    title: '30-Second Helpful Presence Tip (Hospital & Treatment)',
    say: 'Dropped supper on the porch so your house can rest easy tonight.',
    choice: 'Would disposable soup bowls or sandwich fixings help more for Thursday?',
    skip: 'Skip unsolicited medical stories or asking for detailed test updates at the door.'
  },
  general: {
    title: '30-Second Helpful Presence Tip (Everyday Dignity)',
    say: 'Glad I was already driving past your corridor today—enjoy the quiet evening!',
    choice: 'Prefer cooler drop by the garage or front steps next time?',
    skip: 'Keep porch stops brief (under 2 minutes) so recovering households never feel pressure to host.'
  }
});

export const ZERO_DOLLAR_SEATED_MARGIN_ROLES = Object.freeze([
  { id: 'phone_check_10m', label: '📞 10-Min Afternoon Friendly Phone Check ($0 · From Home)' },
  { id: 'handwritten_card', label: '✉️ Write 2 Encouragement Cards for Homebound or Away-From-Home Neighbors ($0 · Seated)' },
  { id: 'church_freezer_drop', label: '🍲 Deliver Pre-Made Soup From Church Chest Freezer ($0 · 15 Min)' },
  { id: 'seated_box_labeler', label: '🏷️ Seated Box-Labeler or Supply Sorter on Move Crew ($0 · Seated)' }
]);

export const FIVE_TEMPERAMENT_WIRING_STYLES = Object.freeze([
  { id: 'quiet_fixer', label: '🔧 Quiet Behind-the-Scenes Fixer (Skip the Microphone)' },
  { id: 'warm_one_on_one', label: '☕ Warm 1-on-1 Listener (Prefer Small Tables Over Crowds)' },
  { id: 'calm_rapid_responder', label: '⚡ Calm Rapid-Responder (Practical Urgent Needs)' },
  { id: 'steady_organizer', label: '📋 Steady Organizer & Follow-Through' },
  { id: 'encouraging_coach', label: '🌱 Encouraging Teacher / Skill Mentor' }
]);

const CLINICAL_DEDUCTION_NOUNS_RE =
  /\b(?:chemotherapy|chemo|oncology|dialysis|infusion|radiation|psychiatric|rehab|detox|foreclosure|eviction)\b/gi;

// 1. Pew Safeguarding Evaluator: One-Way Quiet Avoid, Anti-Fixation <=2/30d Velocity Cap, Solo-Adult Indoor Pair & Severe Anaphylaxis Sealed-Only
export function evaluatePewSafeguardingClaim({
  helperHash = '',
  householdRef = '',
  recent30dClaimsForHousehold = 0,
  isLeader = false,
  isIndoorVisit = false,
  isSoloAdultHousehold = false,
  isPairedOrSameGender = false,
  isSevereAnaphylaxis = false,
  offerType = 'home_cooked',
  quietAvoidList = []
} = {}) {
  if (helperHash && householdRef && !assertPairSafe(helperHash, householdRef)) {
    return { allowed: false, code: 'neutral_filled_redirect', userMessage: 'That stop was just routed to another nearby helper—here is another open favor nearby.' };
  }
  if (Array.isArray(quietAvoidList) && helperHash && quietAvoidList.includes(helperHash)) {
    // Zero-confrontation neutral message so the quietly-avoided helper is never embarrassed or alerted
    return { allowed: false, code: 'neutral_filled_redirect', userMessage: 'That stop was just routed to another nearby helper—here is another open favor nearby.' };
  }
  if (isSevereAnaphylaxis && offerType === 'home_cooked') {
    return {
      allowed: false,
      code: 'anaphylaxis_factory_sealed_required',
      userMessage: 'Life-Safety Allergy Guard: This household requires factory-sealed store or restaurant items only (no home-kitchen cooking due to cross-contamination risk).'
    };
  }
  if (!isLeader && Number(recent30dClaimsForHousehold) >= 2 && !isPairedOrSameGender) {
    return {
      allowed: false,
      code: 'anti_fixation_velocity_cap',
      userMessage: 'Healthy Circle Rotation: After 2 recent stops for the same household, we rotate in another neighbor or a 2-person pair so families build a wider circle of support.'
    };
  }
  if (isIndoorVisit && isSoloAdultHousehold && !isPairedOrSameGender) {
    return {
      allowed: false,
      code: 'solo_indoor_pair_required',
      userMessage: 'Safeguarding Standard: Indoor stops for a solo-adult household default to a No-Knock Porch Drop or a 2-Person / Same-Gender Pair.'
    };
  }
  return { allowed: true, code: 'ok', userMessage: '' };
}

// 2. Small-Town <100-Member Corridor & Clinical-Noun Cloak (Defeats Gossip-by-Deduction)
export function cloakSmallChurchPublicCard({
  title = '',
  corridorLabel = 'North Area',
  activeMemberCount = 180,
  corridorHouseholdCount = 24,
  isClaimedByScreenedHelper = false
} = {}) {
  const rawTitle = String(title || '').trim();
  if (isClaimedByScreenedHelper || (Number(activeMemberCount) >= 100 && Number(corridorHouseholdCount) >= 8)) {
    return { cloaked: false, displayTitle: rawTitle, displayArea: corridorLabel };
  }
  const scrubbedTitle = rawTitle.replace(CLINICAL_DEDUCTION_NOUNS_RE, 'appointment').replace(/\s{2,}/g, ' ').trim();
  return {
    cloaked: true,
    displayTitle: scrubbedTitle || 'Church Family Practical Favor (~30 min)',
    displayArea: 'Local Church Family (Area Unlocked Upon Claim)'
  };
}

// 3. Day-Of T-4h Confirm, T-90m Ride Rescue & Care Tide Date-Shift Cascade
export function evaluateDayOfStopReliability({
  minutesUntilStop = 300,
  confirmedStatus = 'pending',
  isRideOrTimeCritical = false
} = {}) {
  if (confirmedStatus === 'confirmed') {
    return { needs4hPrompt: false, trigger90mDeaconRescue: false, statusBadge: 'Confirmed On Track ✓' };
  }
  const mins = Number(minutesUntilStop);
  if (isRideOrTimeCritical && mins <= 90) {
    return { needs4hPrompt: true, trigger90mDeaconRescue: true, statusBadge: 'Backup Deacon Alerted (T-90m Unconfirmed Ride)' };
  }
  if (mins <= 240) {
    return { needs4hPrompt: true, trigger90mDeaconRescue: false, statusBadge: 'T-4h Quick Confirm Needed' };
  }
  return { needs4hPrompt: false, trigger90mDeaconRescue: false, statusBadge: 'Scheduled' };
}

export function computeCareTideDateShiftCascade(claimedStops = [], shiftHours = 48) {
  const hrs = Number(shiftHours) || 48;
  return (Array.isArray(claimedStops) ? claimedStops : []).map(s => ({
    ...s,
    shiftedByHours: hrs,
    helperNotice: `Hospital/Recovery timing shifted by +${Math.round(hrs / 24)} day(s) — tap once to keep your meal on the new date or release cleanly to the pool.`
  }));
}

// 4. Auto-Waitlist Chair Promotion, Rule-of-3 Friendship Cadence & 3-Step Gift-Growth Ladder
export function promoteWaitlistChairAutomatically(rsvps = [], maxChairs = 6) {
  const confirmed = rsvps.filter(r => r.status === 'confirmed');
  const waitlist = rsvps.filter(r => r.status === 'waitlist');
  const promoted = [];
  while (confirmed.length < maxChairs && waitlist.length > 0) {
    const nextUp = { ...waitlist.shift(), status: 'confirmed', autoPromoted: true };
    confirmed.push(nextUp);
    promoted.push(nextUp);
  }
  return { confirmed, waitlist, promoted };
}

export function computeRuleOfThreeFriendshipNudge(sharedEncountersCount = 0, partnerFirstLabel = 'Nate K.') {
  if (Number(sharedEncountersCount) < 2) return null;
  return `Familiar-Face Connection: You and ${partnerFirstLabel} have served or shared a table ${sharedEncountersCount} times recently — want to save two seats together at next Saturday’s coffee or project bench?`;
}

export function evaluateThreeStepGiftGrowthLadder(completedInLaneCount = 0, hasHealthyRestBreathers = true) {
  const n = Number(completedInLaneCount) || 0;
  if (n >= 8 && hasHealthyRestBreathers) {
    return { step: 3, badge: 'Step 3 · Encouraging Lane Coach', pastorPrompt: 'Ready to mentor 1 newer helper in this lane.' };
  }
  if (n >= 4 && hasHealthyRestBreathers) {
    return { step: 2, badge: 'Step 2 · Trusted Pair Lead', pastorPrompt: 'Has anchored 4+ favors with healthy pacing — great pair lead for newcomers.' };
  }
  return { step: 1, badge: 'Step 1 · Everyday Neighbor Helper', pastorPrompt: '' };
}

// 5. 14-Day Owner-Minted Crisis Quarterback Envelope (Hard-Blocks Pastor Notes & ZK Binder!)
export function mintOwnerCrisisQuarterbackEnvelope({
  ownerMemberHash = '',
  quarterbackLabel = 'Trusted Family Point Person',
  durationDays = 14
} = {}) {
  if (!String(ownerMemberHash || '').trim()) {
    return { ok: false, error: 'owner_device_unlock_required' };
  }
  const rnd = new Uint32Array(3);
  crypto.getRandomValues(rnd);
  const qbToken = 'qb_' + [...rnd].map(x => x.toString(36)).join('').slice(0, 18);
  const clampedDays = Math.max(1, Math.min(21, Number(durationDays) || 14));
  return {
    ok: true,
    qbToken,
    ownerMemberHash: String(ownerMemberHash).trim(),
    quarterbackLabel: String(quarterbackLabel || 'Family Point Person').slice(0, 48),
    expiresAt: new Date(Date.now() + clampedDays * 86400000).toISOString(),
    scope: Object.freeze({
      meals: true,
      errands: true,
      comfortBoundaries: true,
      canReadPastorNotes: false,
      canReadEmergencyBinder: false
    })
  };
}

// 6. Pastoral 10-Second Walk-In Briefing, Silent-Flock Blind-Spot Radar, 365-Day Grief Milestones & 4-Up Card Chain
export function compileWalkInBriefingAndBlindSpots({
  householdLabel = 'Arthur M.',
  timelineEvents = [],
  unanchoredCaregivers = [],
  month2GriefHouseholds = [],
  zeroCircleHouseholds = []
} = {}) {
  const recent = (Array.isArray(timelineEvents) ? timelineEvents : []).slice(0, 3);
  const walkInBullets = recent.length
    ? recent.map(e => `${e.createdAt || 'Recent'}: ${e.summaryLine}`)
    : [`${householdLabel}: No recent crisis touches logged — check comfort notes before knocking.`];

  return {
    householdLabel,
    walkInBullets,
    blindSpots: {
      unanchoredCaregiversCount: unanchoredCaregivers.length,
      month2GriefSilenceCount: month2GriefHouseholds.length,
      zeroCircleCount: zeroCircleHouseholds.length,
      actionSummary: `${unanchoredCaregivers.length} full-time caregiver(s) due for a 2-hr breather · ${month2GriefHouseholds.length} bereaved household(s) entering Month-2 casserole drop-off · ${zeroCircleHouseholds.length} household(s) not yet at a Shared Table.`
    }
  };
}

export function compute365DayGriefContinuityMilestones({
  lossDateIso = new Date().toISOString().slice(0, 10),
  specialRemembranceLabel = 'Wedding Anniversary'
} = {}) {
  const baseMs = Date.parse(lossDateIso) || Date.now();
  const fmt = days => new Date(baseMs + days * 86400000).toISOString().slice(0, 10);
  return [
    { id: 'week_3', dateIso: fmt(21), label: 'Week-3 Quiet Check-In (Right After Funeral Visitors Leave)' },
    { id: 'month_3', dateIso: fmt(90), label: 'Month-3 Personal Coffee & Warm Grief-Circle Introduction' },
    { id: 'first_holiday', dateIso: fmt(150), label: `First Holiday & "${specialRemembranceLabel}" Empty-Chair Note` },
    { id: 'year_1', dateIso: fmt(365), label: '1-Year Homegoing Remembrance Prayer & Porch Card' }
  ];
}

export function buildFourUpHandwrittenCardBatch(flockMembers = []) {
  return (Array.isArray(flockMembers) ? flockMembers : []).slice(0, 8).map((m, idx) => ({
    cardSlot: (idx % 4) + 1,
    recipientFirstLabel: String(m.firstLabel || 'Beloved Member').slice(0, 44),
    settingBadge: m.settingKind === 'deployed_military'
      ? 'Deployed Service Member'
      : (m.settingKind === 'correctional_rehab' ? 'Chaplaincy Mail Care' : 'Nursing / Memory Care'),
    promptLine: String(m.comfortCue || 'Share a short verse of encouragement and let them know their church family prayed for them by name this Sunday.').slice(0, 140)
  }));
}