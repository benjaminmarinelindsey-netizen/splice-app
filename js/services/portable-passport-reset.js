/**
 * Splice™ v24.5.0 — Portable Snowbird / Seasonal Traveler Dual-Church Passport & Two-Mode Reset / Blank-Slate Engine
 * Tier-2 Service Module (imports strictly from ../core/* — Gate 6 DAG compliant).
 */
import { state, getTenant, getConfig, updateTenantConfig, saveProfileSilent, notify } from '../core/state.js';
import { idbGet, idbSet } from '../core/storage-idb.js';

export const PORTABLE_PASSPORT_KEY = 'splice_v2450_portable_passport';
export const DUAL_CHURCH_ROSTER_KEY = 'splice_v2450_dual_churches';

export const DISABILITY_ACCESS_TAGS = Object.freeze([
  { id: 'blind_large_print_digital', label: '18pt+ Large-Print or Advance Digital Bulletin (Blind / Low-Vision)' },
  { id: 'sighted_guide_arm', label: 'Sighted Guide / Curb-to-Pew Arm Welcome' },
  { id: 'wheelchair_zero_step', label: 'Wheelchair / Zero-Step Sanctuary & Table Seating' },
  { id: 'hearing_loop_tcoil', label: 'Hearing Loop / T-Coil & Caption Seating' }
]);

export function extractPortableHouseholdPassport(profile = state.profile) {
  const p = profile || {};
  return {
    schema: 'splice-portable-household-passport-v1',
    updatedAt: new Date().toISOString().slice(0, 10),
    portableFields: {
      paceCapPerMonth: Number(p.monthlyCap || 2),
      dietaryAndAllergyTags: Array.isArray(p.allergies) ? [...p.allergies] : [],
      disabilityAccessTags: Array.isArray(p.disabilityAccessTags) ? [...p.disabilityAccessTags] : [],
      willingToMentor: Boolean(p.willingToMentor),
      temperamentStyles: idbGet('splice_v2430_temperament_styles', ['quiet_fixer']),
      comfortBoundaries: idbGet('splice_v2430_comfort_boundaries', { activeIds: ['cooler_no_doorbell'], severeAnaphylaxis: false })
    },
    nonPortableFirewall: Object.freeze({
      privatePastorNotesTransferred: false,
      careFundHistoryTransferred: false,
      careStoryTimelineTransferred: false,
      hostChurchScreeningStatus: 'reference_only_host_verification_required'
    })
  };
}

export function switchActiveSeasonalChurch({
  targetChurchSlug = 'palm-harbor-fellowship',
  targetChurchName = 'Palm Harbor Fellowship (Winter / Seasonal)',
  role = 'seasonal_visiting'
} = {}) {
  const cleanSlug = String(targetChurchSlug || 'westbridge').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'westbridge';
  const curTenant = getTenant();
  const passport = extractPortableHouseholdPassport(state.profile);
  idbSet(PORTABLE_PASSPORT_KEY, passport);

  const roster = idbGet(DUAL_CHURCH_ROSTER_KEY, {
    homeChurch: { slug: curTenant.id || 'westbridge', name: curTenant.name || 'Home Church' },
    seasonalChurch: { slug: cleanSlug, name: String(targetChurchName || cleanSlug).slice(0, 64) },
    activeSlot: 'home'
  });

  if (role === 'home') {
    roster.activeSlot = 'home';
  } else {
    roster.seasonalChurch = { slug: cleanSlug, name: String(targetChurchName || cleanSlug).slice(0, 64) };
    roster.activeSlot = 'seasonal';
  }
  idbSet(DUAL_CHURCH_ROSTER_KEY, roster);

  const activeEntry = roster.activeSlot === 'seasonal' ? roster.seasonalChurch : roster.homeChurch;
  // Screening reference firewall: home-church screening never auto-grants sensitive clearance at visiting church
  const homeVerifiedDate = state.profile?.clearances?.verifiedAt || 'On file at Home Church';
  return {
    ok: true,
    activeSlot: roster.activeSlot,
    activeChurchSlug: activeEntry.slug,
    activeChurchName: activeEntry.name,
    passport,
    screeningDisplayAtTarget: roster.activeSlot === 'seasonal'
      ? `Reference Only (${homeVerifiedDate}) — Host Church Verification Required Before Sensitive Roles`
      : 'Home Church Screening Active'
  };
}

export function isBlankSlateActive() {
  return Boolean(getConfig()?.blankSlateMode);
}

export function executeSpliceResetOrBlankTemplate({ mode = 'reset_demo' } = {}) {
  const isBlank = mode === 'blank_template';
  if (typeof localStorage !== 'undefined') {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('splice_')) keysToRemove.push(k);
    }
    for (const k of keysToRemove) {
      try { localStorage.removeItem(k); } catch {}
    }
  }

  const emptyArrayKeys = [
    'splice_v202_micro_blessings',
    'splice_v202_bridge_rebuild_plans',
    'splice_v2403_vendor_bills',
    'splice_v2420_staged_bulletin_rows',
    'splice_v2420_qr_brigade_ops',
    'splice_v2430_beyond_walls_flock',
    'splice_v2430_leader_care_stories',
    'splice_v2440_closed_loop_referrals'
  ];
  if (isBlank) {
    for (const k of emptyArrayKeys) idbSet(k, []);
    idbSet('splice_v223_claimed_stops', {});
    state.careQueue = [];
    updateTenantConfig({
      blankSlateMode: true,
      practiceMode: false,
      churchNameOverride: getConfig().churchNameOverride && !String(getConfig().churchNameOverride).includes('Demo')
        ? getConfig().churchNameOverride
        : 'Our Church Care Porch'
    });
  } else {
    state.careQueue = [];
    updateTenantConfig({
      blankSlateMode: false,
      practiceMode: true,
      liveSealed: false
    });
  }
  saveProfileSilent();
  notify();
  return {
    ok: true,
    mode,
    blankSlateMode: isBlank,
    careQueueCount: state.careQueue.length
  };
}