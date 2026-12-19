/**
 * Splice™ v20.1 — Centralized Safety, Separation, Overshare & Fiduciary Guard (Tier 2 Service)
 * Strictly imports from ../core/* only (acyclic 3-tier rule).
 */

import { state, getTenant, getActiveStateCode } from '../core/state.js';
import { isSafetySeparated } from '../core/bus.js';

export const SENSITIVE_ROLES = new Set([
  'kids',
  'youth',
  'nursery',
  'respite',
  'driving',
  'rides',
  'vulnerable_adult',
  'homebound_visit',
  'live_eyes',
  'quick_look',
  'medical_notetaker',
  'foster_rapid_drop',
  'hospital_vigil',
  'mentor_youth'
]);

const BREAK_GLASS_BLOCKED_LANES = new Set([
  'private_pastor_talk',
  'deck7_hard_roads',
  'ordained_notes',
  'clergy_vault',
  'safe_harbor_private',
  'honest_confession',
  'counseling_voucher_client'
]);

const REGULATED_OR_SOLICITATION_PATTERNS = [
  {
    re: /\b(financial\s+advis\w*|invest(ing|ment)\w*|portfolio|insurance\s+sales|mlm|multi-?level\s+market\w*|crypto\w*|forex)\b/i,
    reason: 'commercial_solicitation'
  },
  {
    re: /\b(licensed\s+(plumb\w*|electr\w*|hvac|contract\w*|counsel\w*|therap\w*)|medical\s+advice|prescrib\w*)\b/i,
    reason: 'regulated_professional'
  },
  {
    re: /\b(overnight\s+(babysit\w*|child\w*|kids?\b|care\b)|babysit\w*\s+at\s+my|unsupervised\s+(babysit\w*|child\w*)|in-?home\s+daycare)\b/i,
    reason: 'unsupervised_childcare'
  },
  {
    re: /\b(armed\s+security|concealed\s+carry|firearms?|weapons?|bodyguards?)\b/i,
    reason: 'armed_security'
  }
];

const PEER_OVERSHARE_PATTERNS = [
  { re: /\b\d{2,6}\s+[A-Za-z0-9.]+\s+(Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Court|Ct|Boulevard|Blvd|Way|Circle|Cir)\b/i, reason: 'street_address' },
  { re: /(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}\b/, reason: 'phone_number' },
  { re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/, reason: 'email_address' },
  { re: /\b(affair|infidelity|divorc\w*|addict\w*|rehab|detox|arrest\w*|evict\w*|suicid\w*|self-?harm|abus\w*|psychiatric|biopsy|oncolog\w*)\b/i, reason: 'sensitive_personal_detail' }
];

const PROXY_GOOD_NEWS_PATTERNS =
  /\b(rehab|detox|sober|addict\w*|foster\s+child\w*|placed\s+with|divorc\w*|left\s+(her|him)|arrest\w*|parole|psychiatric|hospitalized|icu)\b/i;

export const DIGNITY_MICRO_PLEDGE =
  'Protect their dignity: no photos of homes or faces, no social-media posts about who you helped, and no sharing details outside the care circle.';

export function assertPairSafe(actorHash, targetHash, profile = state.profile) {
  const a = String(actorHash || state.memberHash || '').trim();
  const b = String(targetHash || '').trim();
  if (!a || !b) return true;
  if (a === b) return true;

  if (isSafetySeparated(a, b)) return false;

  const localBlocked = Array.isArray(profile?.keepSeparateHashes) ? profile.keepSeparateHashes : [];
  if (localBlocked.includes(b)) return false;

  return true;
}

export function filterSafePairs(actorHash, candidates = [], { idField = 'memberHash', profile = state.profile } = {}) {
  if (!Array.isArray(candidates)) return [];
  return candidates.filter(candidate => {
    if (!candidate) return false;
    const targetId =
      typeof candidate === 'string'
        ? candidate
        : candidate[idField] || candidate.id || candidate.householdId || '';
    if (!targetId) return true;
    return assertPairSafe(actorHash, targetId, profile);
  });
}

export function isClearanceActive(clearance, now = new Date()) {
  if (!clearance || !clearance.backgroundChecked) return false;
  if (!clearance.expiresAt) return false;
  const expiresMs = Date.parse(clearance.expiresAt);
  if (Number.isNaN(expiresMs)) return false;
  return expiresMs > now.getTime();
}

export function isVolunteerClearedForRole(volunteer, roleCategory = 'general', now = new Date()) {
  const role = String(roleCategory || 'general').toLowerCase();
  if (!SENSITIVE_ROLES.has(role)) return true;
  return isClearanceActive(volunteer?.clearances || volunteer, now);
}

export function formatChurchVerifiedBadge(clearance, churchName = getTenant().name) {
  if (!isClearanceActive(clearance)) {
    return {
      active: false,
      label: 'Screening Required Before Sensitive Roles',
      detail: 'Contact your church care lead to verify screening.'
    };
  }
  const issuer = clearance.verifiedByChurch || churchName || 'Local Church';
  const verified = clearance.verifiedAt ? `Verified ${clearance.verifiedAt}` : 'Verified on file';
  const expires = clearance.expiresAt ? `Expires ${clearance.expiresAt}` : '';
  return {
    active: true,
    label: `Church-Verified (${issuer})`,
    detail: [verified, expires].filter(Boolean).join(' · ')
  };
}

export function sanitizeCustomGiftTag(rawText) {
  const cleaned = String(rawText || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 40);

  if (!cleaned) {
    return { ok: false, tag: '', visibility: 'pastors_only', warning: 'Enter a brief skill or practical way you enjoy helping.' };
  }

  for (const rule of REGULATED_OR_SOLICITATION_PATTERNS) {
    if (rule.re.test(cleaned)) {
      return {
        ok: false,
        tag: cleaned,
        visibility: 'pastors_only',
        reason: rule.reason,
        warning:
          'Custom items stay private to Pastors & Care Leads and follow our non-commercial, non-licensed, and child-safety boundaries. Please describe an everyday neighborly skill instead.'
      };
    }
  }

  return {
    ok: true,
    tag: cleaned,
    visibility: 'pastors_only',
    warning: ''
  };
}

/**
 * Safeguard #5 — Prevents Accidental Peer Oversharing on Open Neighbor Cards
 * Caps peer-visible text at 120 chars and flags street addresses, phone numbers, or sensitive personal drama
 * so members keep peer cards practical and save personal details for their Care Lead.
 */
export function detectPeerOvershare(rawText, { maxChars = 120 } = {}) {
  const cleanText = String(rawText || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxChars);

  const reasons = [];
  for (const rule of PEER_OVERSHARE_PATTERNS) {
    if (rule.re.test(cleanText)) reasons.push(rule.reason);
  }

  return {
    cleanText,
    flagged: reasons.length > 0,
    reasons,
    nudge: reasons.includes('street_address') || reasons.includes('phone_number') || reasons.includes('email_address')
      ? 'Keep street addresses and phone numbers out of the public summary—approved helpers receive drop-off details privately.'
      : (reasons.length > 0
          ? 'Share only what a neighbor needs to say yes—save personal or medical details for the private Care Lead box below.'
          : '')
  };
}

/**
 * Prevents Well-Meaning "Proxy Doxxing" on Good News & Answered Prayers
 * Routes posts mentioning sensitive medical/recovery/foster details to a quick Care Lead glance first.
 */
export function detectGoodNewsProxyRisk(rawText, { hasHouseholdPermission = true } = {}) {
  const clean = String(rawText || '').trim().slice(0, 240);
  const sensitiveHit = PROXY_GOOD_NEWS_PATTERNS.test(clean);
  const requiresReview = !hasHouseholdPermission || sensitiveHit;
  return {
    cleanText: clean,
    requiresReview,
    reason: !hasHouseholdPermission
      ? 'missing_permission'
      : (sensitiveHit ? 'sensitive_third_party_topic' : '')
  };
}

/**
 * IRS Accountable Reimbursement Guard for Frontline $50 Micro-Blessings (#13)
 * Enforces zero cash/open-loop gift cards, zero self-dealing, itemized receipt requirement, and monthly cap.
 */
export function validateMicroBlessingReimbursement({
  helperHash = '',
  recipientHash = '',
  amountCents = 0,
  hasItemizedReceipt = false,
  isCashOrGiftCard = false,
  monthlyUsedCents = 0,
  monthlyCapCents = 5000
} = {}) {
  if (isCashOrGiftCard) {
    return {
      ok: false,
      reason: 'taxable_cash_equivalent',
      message: 'Cash and open-loop Visa/Mastercard gift cards cannot be reimbursed under IRS accountable rules. Purchase tangible groceries, pharmacy copays, or household supplies directly.'
    };
  }
  if (helperHash && recipientHash && String(helperHash) === String(recipientHash)) {
    return {
      ok: false,
      reason: 'self_dealing_blocked',
      message: 'Micro-blessing reimbursements cannot be submitted for your own household.'
    };
  }
  const amt = Number(amountCents) || 0;
  if (amt <= 0 || amt + (Number(monthlyUsedCents) || 0) > (Number(monthlyCapCents) || 5000)) {
    return {
      ok: false,
      reason: 'monthly_cap_exceeded',
      message: 'This exceeds your pre-approved monthly micro-blessing limit—route larger needs to the Care Fund Vault.'
    };
  }
  if (!hasItemizedReceipt) {
    return {
      ok: false,
      reason: 'receipt_required',
      message: 'Attach an itemized receipt photo and brief care purpose note so the Treasurer can reimburse this tax-free.'
    };
  }
  return { ok: true, reason: '', message: '' };
}

/**
 * State Childcare Licensing & Insurance Boundary Notice for 4-Family Back-Up Circles
 */
export function getFamilyCircleComplianceNotice(stateCode = getActiveStateCode()) {
  const st = String(stateCode || 'MN').toUpperCase();
  return `Private parent-to-parent mutual aid (${st}): occasional unpaid school-run, errand, or sick-day backup among neighbor families—not a church-operated or supervised childcare program. Always follow ${st} limits on unrelated children cared for in a private home.`;
}

export function isBreakGlassAllowed(laneKey) {
  return !BREAK_GLASS_BLOCKED_LANES.has(String(laneKey || '').toLowerCase());
}

export function validateGoodMorningTapSetup(setup = {}) {
  const buddies = Array.isArray(setup.buddies) ? setup.buddies.filter(Boolean) : [];
  if (!setup.disclaimerAccepted) {
    return {
      valid: false,
      message: 'Please confirm that Good Morning Tap is a neighborly wellness check — not 911 or a medical alert service.'
    };
  }
  if (buddies.length < 2) {
    return {
      valid: false,
      message: 'Please choose at least 2 trusted Neighbor Buddies or family contacts so no single missed message leaves you unchecked.'
    };
  }
  return { valid: true, message: '' };
}
/**
 * Splice™ v27.0 — Universal Safety-Separation Guard (Gate 106)
 * Bidirectional check enforced before any peer match, ride, meal, or table co-location.
 */
export function canCoLocateOrView(actorHash, targetHash, profile = state.profile) {
  if (!actorHash || !targetHash) return true;
  if (String(actorHash) === String(targetHash)) return true;
  const kept = filterSafePairs(actorHash, [{ memberHash: targetHash }], { idField: 'memberHash', profile });
  return kept.length > 0;
}

/**
 * Splice™ v27.0 — Partner Onboarding, Build-Code & Short-Term Pet Care Guardrails (Gate 116)
 */
export const COMMUNITY_GUILD_GUARDRAILS = Object.freeze({
  partnerOnboarding: {
    label: 'Community Skill Gaps',
    requiresTwoLeaderApproval: true,
    note: 'External partners require 2-leader Desk sign-off and zero member-list sharing.'
  },
  saturdayBuildSprint: {
    label: 'Saturday Build Sprint',
    licensedBoundaryOnly: true,
    note: 'Volunteer sprints cover non-structural, non-permitted chores only; licensed trades handle electrical, gas, roof, and structural code work.'
  },
  shortTermPetCare: {
    label: 'Short-Term Pet Care',
    requiresVetAndVaccinationDisclosure: true,
    note: 'Hospital or emergency pet sitting requires current rabies/vaccination confirmation, temperament notes, and owner veterinarian contact.'
  }
});
