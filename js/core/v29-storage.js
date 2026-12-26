/**
 * Splice Together™ v29.5.2 — Tenant-Scoped v29 Storage Registry
 * Isolates v290-v295 local records by active tenantId while preserving seamless
 * backward-compatible reads from legacy global keys, plus Blank-Slate & Archive parity.
 */
import { getTenant } from './state.js';

export const V29_STORAGE_KEYS = Object.freeze([
  'splice_v290_quick_claims',
  'splice_v291_passkeys',
  'splice_v291_dual_stewards',
  'splice_v292_unfolded_drafts',
  'splice_v293_interop_drafts',
  'splice_v294_care_sprints',
  'splice_v294_sermon_bridge',
  'splice_v294_standalone_os',
  'splice_v295_moving_pass',
  'splice_v295_care_circle',
  'splice_v295_first_90_days',
  'splice_v295_unseen_goal',
  'splice_v302_care_passes',
  'splice_v302_hospital_landings',
  'splice_v302_rescue_bench',
  'splice_v302_dignity_guards',
  'splice_v302_landline_households',
  'splice_v302_concentric_rings',
  'splice_v303_emergency_popup_porch',
  'splice_v303_pq_sealed_notes',
  'splice_v303_sdjwt_screening_vcs',
  'splice_v303_wallet_passes'
]);

export function tenantV29Key(baseKey, tenantId) {
  const tid = String(tenantId || getTenant()?.id || 'westbridge').replace(/[^a-z0-9_-]/gi, '') || 'westbridge';
  return `splice:${tid}:${baseKey}`;
}

export function readV29Json(baseKey, fallback = null, tenantId) {
  const scoped = tenantV29Key(baseKey, tenantId);
  try {
    const raw = localStorage.getItem(scoped);
    if (raw !== null) return JSON.parse(raw);
    const legacy = localStorage.getItem(baseKey);
    if (legacy !== null) {
      const parsed = JSON.parse(legacy);
      try { localStorage.setItem(scoped, legacy); } catch {}
      return parsed;
    }
  } catch {}
  return fallback;
}

export function writeV29Json(baseKey, value, tenantId) {
  const scoped = tenantV29Key(baseKey, tenantId);
  try { localStorage.setItem(scoped, JSON.stringify(value)); } catch {}
}

export function removeV29Key(baseKey, tenantId) {
  const scoped = tenantV29Key(baseKey, tenantId);
  try { localStorage.removeItem(scoped); } catch {}
  try { localStorage.removeItem(baseKey); } catch {}
}

export function clearAllV29ForTenant(tenantId) {
  for (const k of V29_STORAGE_KEYS) removeV29Key(k, tenantId);
}

export function exportAllV29ForTenant(tenantId) {
  const out = {};
  for (const k of V29_STORAGE_KEYS) {
    const val = readV29Json(k, null, tenantId);
    if (val !== null) out[k] = val;
  }
  return out;
}
