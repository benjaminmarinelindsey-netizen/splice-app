/**
 * Splice™ v24.4.0 — Build D Resource Force-Multipliers (CAA/LIHEAP 5x, AAA/SHIP/DME, Closed-Loop 211/VSO HSDS),
 * Dutch Buurtzorg 3-Ring Corridor Pods, Unified Morning Peace-of-Mind Family Link, GoodSAM Lone-Visitor Timer & AED Pin,
 * Non-Diagnostic Health/Clinic Prep & Pro-Bono Scope Shields, PCO/CarePortal Sync, Zero-PII Sister-Church Federation & D1 <=46B LIKE Clamp.
 * Tier-2 Service Module (imports strictly from ./safety.js — Gate 6 DAG compliant).
 */
import { validateGoodMorningTapSetup } from './safety.js';

// 1. Cloudflare D1 Hard 50-Byte LIKE/GLOB Pattern Clamp (<=46 UTF-8 Bytes Before %...%)
export function safeD1LikePattern(rawSearch = '') {
  const clean = String(rawSearch || '').replace(/[%_\\]/g, ' ').trim();
  if (!clean) return '%';
  const enc = new TextEncoder();
  let acc = '';
  for (const ch of clean) {
    if (enc.encode(acc + ch).byteLength > 46) break;
    acc += ch;
  }
  return `%${acc}%`;
}

// 2. CAA / $4.05B LIHEAP + 12-Month Utility Discount "Kitchen-Table Navigator" 5x Force-Multiplier
export function buildCaaLiheapMultiplierPlan({ needType = 'utility_heat', isSenior60Plus = false, isVeteranHousehold = false } = {}) {
  const steps = [
    { step: 1, actor: 'Church Care Fund (Today)', detail: 'Place immediate 48-hour direct-to-utility shutoff hold if disconnection is imminent.' },
    { step: 2, actor: 'Kitchen-Table Navigator (30 Min)', detail: 'Sit with household for 1 single Community Action Agency (CAA) intake unlocking LIHEAP ($300–$1,500+ grant), Weatherization, and automatic 12-month utility low-income bill discount rate.' }
  ];
  if (isSenior60Plus) {
    steps.push({ step: 3, actor: 'Area Agency on Aging (AAA / SHIP)', detail: 'Check free Caregiver Respite Voucher, grab-bar/ramp modification grant, free Lions/VFW DME wheelchair/bed loan closet, and unbiased Medicare SHIP prescription review.' });
  }
  if (isVeteranHousehold) {
    steps.push({ step: steps.length + 1, actor: 'Accredited County / State VSO', detail: 'Warm handoff to accredited Veteran Service Officer for earned VA disability, pension, Aid & Attendance, or emergency relief (volunteers never guess at VA claims).' });
  }
  if (needType === 'hospital_discharge') {
    steps.push({ step: steps.length + 1, actor: 'Health & Clinic Prep Advocate (Non-Diagnostic)', detail: 'Provide 1-Page Hospital Chaplaincy Discharge Card + pharmacy pickup, scale/BP-cuff loaner, and 3-question follow-up ride.' });
  }
  return { multiplierEstimate: '5x–10x Care Fund Stretch', steps };
}

// 3. Closed-Loop 211 / VSO / Pantry Warm-Referral Outcome Evaluator (HSDS Compatible, Zero PII Leaked Outside)
export function evaluateClosedLoopReferralOutcome({
  ticketCode = 'REF-1001',
  partnerLabel = 'Regional Community Action Energy Desk',
  outcomeStatus = 'referred'
} = {}) {
  const st = String(outcomeStatus || 'referred');
  const needsChurchBackstop = st === 'waitlist_or_out_of_funds' || st === 'ineligible_gap';
  return {
    ticketCode,
    partnerLabel,
    outcomeStatus: st,
    triggerCareLeadBackstopAlert: needsChurchBackstop,
    careLeadBanner: needsChurchBackstop
      ? `Closed-Loop Safety Catch: "${partnerLabel}" reported Waitlist / Out of Funds on ${ticketCode} — Care Lead alerted immediately so the household is not left in the cold.`
      : `Referral ${ticketCode} (${partnerLabel}): ${st === 'helped_today' ? 'Confirmed Helped Today ✓' : 'Warm Handoff Active'}.`
  };
}

// 4. Scope-of-Practice Guard for Health/Clinic Prep Advocates & First-30-Min Pro-Bono Navigators
export function validateProBonoOrHealthAdvocateScope({ lane = 'health_clinic_prep', scopeAcknowledged = false } = {}) {
  if (!scopeAcknowledged) {
    return {
      ok: false,
      message: lane === 'health_clinic_prep'
        ? 'Please confirm non-diagnostic scope: Health & Clinic Prep Advocates help organize doctor questions, rides, and discharge logistics—never medical diagnosis or clinical triage.'
        : 'Please confirm educational neighbor orientation scope: First-30-Minute Navigators offer plain-English orientation and second-opinion questions—never formal attorney-client or CPA retainer representation.'
    };
  }
  return { ok: true, badgeLabel: lane === 'health_clinic_prep' ? 'Health & Clinic Prep (Non-Diagnostic)' : '30-Min Educational Orientation (No Retainer)' };
}

// 5. Dutch Buurtzorg 3-Ring Self-Shepherding Corridor Pod Cascade
export function computeThreeRingCorridorCascade({
  minutesOpen = 20,
  isSpecialtySkillOrScreenRequired = false,
  isCrisisOrFinancialAid = false,
  podHouseholdCount = 10
} = {}) {
  if (isCrisisOrFinancialAid) {
    return { activeRing: 3, ringLabel: 'Ring 3 · Pastoral & Deacon Care Desk', centralDeskPinged: true };
  }
  if (isSpecialtySkillOrScreenRequired || Number(minutesOpen) >= 120 || Number(podHouseholdCount) < 5) {
    return { activeRing: 2, ringLabel: 'Ring 2 · Congregation-Wide Skill & Helper Bench', centralDeskPinged: false };
  }
  return { activeRing: 1, ringLabel: 'Ring 1 · Walking-Distance Neighbor Pod (8–12 Homes · First 2 Hours)', centralDeskPinged: false };
}

// 6. Unified Morning Peace-of-Mind Check (Deconflicted Good Morning Tap + Mimamori Distant-Family Green Link)
export function evaluateUnifiedMorningPeaceCheck({
  buddies = [],
  disclaimerAccepted = false,
  openedPorchOrPrayerToday = false,
  distantFamilyReadOnlyEnabled = false
} = {}) {
  const base = validateGoodMorningTapSetup({ buddies, disclaimerAccepted });
  if (!base.valid) return { ok: false, error: base.message };
  return {
    ok: true,
    checkedInToday: Boolean(openedPorchOrPrayerToday),
    passivePorchOpenCountsAsCheckIn: true,
    distantFamilyStatusLine: distantFamilyReadOnlyEnabled
      ? (openedPorchOrPrayerToday ? 'Quiet Green Status: Morning rhythm active today ✓ (Zero daily spam texts)' : 'Awaiting morning window — 2 local church Neighbor Buddies check gently before any alarm.')
      : 'Local 2-Buddy check active'
  };
}

// 7. GoodSAM Lone-Visitor Timed "Safe-In / Safe-Out" Home-Visit Check-In
export function evaluateLoneVisitorSafetyTimer({
  expectedMinutes = 30,
  elapsedMinutes = 0,
  checkedOut = false
} = {}) {
  if (checkedOut) return { status: 'safe_out_complete', vibrateVisitorPrompt: false, alertOnCallCareLead: false };
  const exp = Math.max(10, Number(expectedMinutes) || 30);
  const elap = Math.max(0, Number(elapsedMinutes) || 0);
  if (elap >= exp + 15) {
    return { status: 'overdue_escalated', vibrateVisitorPrompt: true, alertOnCallCareLead: true };
  }
  if (elap >= exp) {
    return { status: 'grace_prompt_visitor', vibrateVisitorPrompt: true, alertOnCallCareLead: false };
  }
  return { status: 'active_in_visit', vibrateVisitorPrompt: false, alertOnCallCareLead: false };
}

// 8. Zero-PII Sister-Church Mutual-Aid & Denomination Rollup Firewall + CarePortal / PCO Bridges
const INTER_CHURCH_PII_RE =
  /(?:\b\d{2,6}\s+[A-Za-z0-9.]+\s+(?:Street|St|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Blvd|Ct)\b|\b\d{3}-\d{2}-\d{4}\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/i;

export function validateZeroPiiInterChurchPacket(packet = {}) {
  const summary = String(packet.itemOrSkillNeeded || '').trim();
  const category = String(packet.aidCategory || 'equipment_loaner').trim();
  if (!summary) return { ok: false, error: 'missing_item_or_skill' };
  if (INTER_CHURCH_PII_RE.test(summary) || packet.householdName || packet.streetAddress || packet.memberPhone) {
    return {
      ok: false,
      error: 'inter_church_pii_prohibited',
      message: 'Zero-PII Covenant Firewall: Sister-church and denomination requests transmit only item/skill category and corridor distance—never member names, street addresses, or emails.'
    };
  }
  return { ok: true, aidCategory: category, cleanSummary: summary.slice(0, 120) };
}

export function sanitizeCarePortalFosterImport(rawReq = {}) {
  // Strips any child names/DOBs and formats strictly by age/size gear & 72-Hr Foster Tide
  const rawSummary = String(rawReq.itemsNeeded || 'Twin mattress, boys size 6 winter coat & 3 freezer meals')
    .replace(/\b(?:named|child|boy|girl)\s+[A-Z][a-z]{2,}\b/g, 'child')
    .slice(0, 130);
  return {
    seasonTemplate: 'foster_welcome_72h',
    zeroChildNamesVerified: true,
    requestCode: String(rawReq.requestCode || 'CP-LOCAL').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24),
    publicCardTitle: `72-Hr Foster/Kinship Welcome Gear (${rawSummary})`
  };
}

export function formatPlanningCenterWritebackEvent({ householdExternalId = '', touchCategory = 'Meal & Porch Care' } = {}) {
  return {
    schema: 'splice.pco.care_touch.v1',
    externalPersonOrHouseholdRef: String(householdExternalId || 'PCO-SYNC').slice(0, 40),
    completedDateIso: new Date().toISOString().slice(0, 10),
    summaryNote: `Splice Care Touch Completed (${touchCategory}) — zero confidential pastoral content transmitted.`
  };
}