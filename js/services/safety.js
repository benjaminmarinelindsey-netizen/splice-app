/**
 * Splice™ v19.8 — Centralized Safety, Separation & Clearance Guard (Tier 2 Service)
 * Strictly imports from ../core/* only (acyclic 3-tier rule).
 */

import { state, getTenant } from '../core/state.js';
import { isSafetySeparated } from '../core/bus.js';

export const SENSITIVE_ROLES = new Set([
  'kids',
  'youth',
  'nursery',
  'respite',
  'driving',
  'rides',
  'vulnerable_adult',
  'homebound_visit'
]);

const BREAK_GLASS_BLOCKED_LANES = new Set([
  'private_pastor_talk',
  'deck7_hard_roads',
  'ordained_notes',
  'clergy_vault',
  'safe_harbor_private'
]);

const REGULATED_OR_SOLICITATION_PATTERNS = [
  { re: /\b(financial\s+advis|invest(ing|ment)|portfolio|insurance\s+sales|mlm|crypto|forex)\b/i, reason: 'commercial_solicitation' },
  { re: /\b(licensed\s+(plumb|electr|hvac|contract|counsel|therap)|medical\s+advice|prescrib)\b/i, reason: 'regulated_professional' },
  { re: /\b((overnight\s+)?overnight\\s+(babysit|child)|babysit(ting)?\\s+at\\s+my|overnight\s+(babysit|child)|in-?home\s+daycare)\b/i, reason: 'unsupervised_childcare' },
  { re: /\b(armed\s+security|concealed\s+carry|firearm|weapon|bodyguard)\b/i, reason: 'armed_security' }
];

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
          'Reminder: Custom skills stay private to Pastors & Care Leads and follow our 30-Day No-Pitch and non-licensed/child-safety boundaries. Please describe a neighborly non-commercial skill instead.'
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