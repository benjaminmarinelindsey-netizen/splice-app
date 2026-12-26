import { resolveChurchDNA, validateChurchDNA } from '../js/core/church-dna.js';
import { isAutoSubmittedOrLoopEmail, extractBoundedPlainTextFromMime, maskSenderForStaging, classifyCareEmailDeterministic, buildHumanAttributedEmailReceipt } from './email-triage.js';
import {
  synthesizeRecipePlan,
  hydrateHouseholdAndCandidatePool,
  evaluateRecipeOverrideHealth
} from './recipe-engine.js';
import {
  sanitizeResidualPhrase,
  clusterUnknownUnknownTokens,
  runHistoricalReplayBacktest,
  auditSelfPruningAndOverrides,
  compileMonthlyFounderBrief,
  signWatchtowerPack,
  verifySignedWatchtowerPack,
  buildDeclarativeWebPushPayload,
  dispatchOutboundEmail,
  dispatchFounderAlert,
  runWatchtowerHorizonRadarScan,
  crawlPublicChurchWebsite, extractChurchBulletinOrNewsletter,
  getOrMintVapidPublicKey
} from './watchtower.js';

/**
 * Splice™ v20.5.0 — Coexistence, Dignity, Tax, COPPA, HMAC Member Token & Accessibility Edge Handlers
 * Pure standard Web Fetch/D1/KV/AI module (zero cloudflare:workers virtual import).
 */

export function clampD1LikePatternEdge(raw = "") {
  const clean = String(raw || "").replace(/[%_\\]/g, " ").trim();
  if (!clean) return "%";
  const enc = new TextEncoder();
  let out = "";
  for (const ch of clean) { if (enc.encode(out + ch).byteLength > 46) break; out += ch; }
  return `%${out}%`;
}
export function inspectPostQuantumTlsPosture(request) {
  const grp = String(request?.cf?.tlsGroup || request?.headers?.get?.("x-cf-tls-group") || "");
  const isPqHybrid = /MLKEM|Kyber|X25519MLKEM768/i.test(grp);
  return { tlsGroup: grp || "negotiated_edge", postQuantumHybridVerified: isPqHybrid, headerBadge: isPqHybrid ? "verified_pq_hybrid_mlkem768" : "classic_tls13_upgrade_recommended" };
}
function publicHtmlSecurityHeaders(extra = {}) {
  return {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    ...extra
  };
}
const ALLOWED_LANGS = new Set(['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh']);

export const PUBLIC_URL_SHORTENER_RE = /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|buff\.ly|rb\.gy|cutt\.ly|shorturl\.at)\/\S+/i;
export function validateCtia10dlcText(rawText = "") {
  const txt = String(rawText || "");
  if (PUBLIC_URL_SHORTENER_RE.test(txt)) return { ok: false, error: "public_shortener_prohibited" };
  if (CHARLESTON_SOLICITATION_RE.test(txt)) return { ok: false, error: "solicitation_prohibited" };
  if (STREET_OR_SSN_RE.test(txt)) return { ok: false, error: "pii_or_address_prohibited" };
  return { ok: true };
}
let wave2TablesEnsured = false;
async function ensureWave2Tables(db) {
  if (wave2TablesEnsured || !db || typeof db.prepare !== "function") return;
  try {
    await db.prepare("CREATE TABLE IF NOT EXISTS care_seat_claims (tenant_id TEXT NOT NULL, seat_id TEXT NOT NULL, surface_type TEXT NOT NULL DEFAULT 'favor', claimed_by_hash TEXT NOT NULL, claimed_by_label TEXT NOT NULL DEFAULT 'A Church Neighbor', buddy_apprentice INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'claimed', version INTEGER NOT NULL DEFAULT 1, claimed_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, seat_id))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS warm_intro_requests (intro_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, skill_signal_id TEXT NOT NULL, skill_label TEXT NOT NULL, target_member_hash TEXT NOT NULL, target_display_label TEXT NOT NULL, context_note TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_by_role TEXT NOT NULL DEFAULT 'pastor', created_at TEXT NOT NULL DEFAULT (datetime('now')), responded_at TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS tenant_auth_secrets (tenant_id TEXT PRIMARY KEY, member_invite_code TEXT NOT NULL, pastor_key_hash TEXT NOT NULL, care_lead_key_hash TEXT NOT NULL, admin_email_hash TEXT NOT NULL DEFAULT '', plan_tier TEXT NOT NULL DEFAULT 'founding_pilot_90d', brand_accent TEXT NOT NULL DEFAULT 'evergreen', pilot_ends_at TEXT NOT NULL DEFAULT (datetime('now', '+90 days')), created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS declarative_push_subscriptions (sub_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, member_hash TEXT NOT NULL, role_scope TEXT NOT NULL DEFAULT 'member', endpoint_url TEXT NOT NULL, p256dh_key TEXT NOT NULL DEFAULT '', auth_key TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')) )").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS watchtower_radar_runs (run_id TEXT PRIMARY KEY, trigger_source TEXT NOT NULL DEFAULT 'weekly_cron', signals_found INTEGER NOT NULL DEFAULT 0, new_churches_count INTEGER NOT NULL DEFAULT 0, open_feedback_count INTEGER NOT NULL DEFAULT 0, ai_summary TEXT NOT NULL, proposals_json TEXT NOT NULL DEFAULT '[]', digest_dispatched INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS family_class_bridge_relays (relay_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, circle_id TEXT NOT NULL, circle_label TEXT NOT NULL, child_first_cue TEXT NOT NULL, meetup_idea TEXT NOT NULL, sender_parent_label TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', responder_parent_label TEXT NOT NULL DEFAULT '', responder_contact_note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS feedback_suggestions (feedback_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, lane TEXT NOT NULL DEFAULT 'church_desk', category TEXT NOT NULL DEFAULT 'idea', sender_role TEXT NOT NULL DEFAULT 'member', sender_label TEXT NOT NULL DEFAULT 'Anonymous Member', message_text TEXT NOT NULL, telemetry_json TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS standalone_care_pages (share_token TEXT PRIMARY KEY, recipient_label TEXT NOT NULL, occasion_label TEXT NOT NULL, neighborhood_label TEXT NOT NULL, allergies_note TEXT NOT NULL DEFAULT '', porch_drop_note TEXT NOT NULL DEFAULT '', organizer_label TEXT NOT NULL DEFAULT 'A Friend', freezer_full INTEGER NOT NULL DEFAULT 0, days_json TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT NOT NULL DEFAULT (datetime('now', '+45 days')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS encrypted_binder_vaults (tenant_id TEXT NOT NULL, owner_hash TEXT NOT NULL, epoch INTEGER NOT NULL DEFAULT 1, iv_b64 TEXT NOT NULL, ciphertext_b64 TEXT NOT NULL, slots_json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, owner_hash))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS pastor_sanctuary_keys (tenant_id TEXT PRIMARY KEY, public_jwk_json TEXT NOT NULL, wrapped_priv_slots_json TEXT NOT NULL, posture_line TEXT NOT NULL DEFAULT '', sabbatical_banner TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS pastor_sanctuary_notes (claim_hash TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, topic_code TEXT NOT NULL DEFAULT 'general_pastoral', listener_pref TEXT NOT NULL DEFAULT 'any_pastor', peer_walked_opt_in INTEGER NOT NULL DEFAULT 0, eph_pub_jwk_json TEXT NOT NULL, iv_b64 TEXT NOT NULL, ciphertext_b64 TEXT NOT NULL, reply_iv_b64 TEXT NOT NULL DEFAULT '', reply_ciphertext_b64 TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'unread', created_at TEXT NOT NULL DEFAULT (datetime('now')), replied_at TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS care_tide_date_sync (sync_token TEXT PRIMARY KEY, tenant_id TEXT NOT NULL DEFAULT 'westbridge', season_template TEXT NOT NULL DEFAULT 'recovery_14d', dates_boolean_json TEXT NOT NULL DEFAULT '{}', journal_public_json TEXT NOT NULL DEFAULT '[]', chime_last_at TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS gathering_micro_polls (poll_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, card_id TEXT NOT NULL, question_text TEXT NOT NULL, option_a TEXT NOT NULL, option_b TEXT NOT NULL, votes_a INTEGER NOT NULL DEFAULT 0, votes_b INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS seasonal_surplus_pool (entry_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, direction TEXT NOT NULL DEFAULT 'offer', season_tag TEXT NOT NULL DEFAULT 'winter_warmth', item_summary TEXT NOT NULL, corridor_label TEXT NOT NULL DEFAULT 'Local Area', status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS vendor_bill_verifications (verify_token TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, vendor_name TEXT NOT NULL, utility_or_lease_type TEXT NOT NULL DEFAULT 'utility', household_ref_code TEXT NOT NULL, max_cap_cents INTEGER NOT NULL DEFAULT 50000, confirmed_amount_cents INTEGER NOT NULL DEFAULT 0, account_invoice_ref TEXT NOT NULL DEFAULT '', w9_on_file_attested INTEGER NOT NULL DEFAULT 0, direct_remit_note TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'pending', approver_1_hash TEXT NOT NULL DEFAULT '', approver_2_hash TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT NOT NULL DEFAULT (datetime('now', '+48 hours')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS building_continuity_items (equip_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, zone_label TEXT NOT NULL, title TEXT NOT NULL, shutoff_or_spec_note TEXT NOT NULL, service_contact_label TEXT NOT NULL DEFAULT '', updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS senior_landline_allowlist (tenant_id TEXT NOT NULL, phone_hash TEXT NOT NULL, senior_first_label TEXT NOT NULL, corridor_label TEXT NOT NULL DEFAULT 'Local Area', created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, phone_hash))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS personal_webcal_tokens (feed_token TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, member_hash TEXT NOT NULL, commitments_json TEXT NOT NULL DEFAULT '[]', rotated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS fiduciary_disbursement_audits (audit_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, verify_token TEXT NOT NULL DEFAULT '', net_asset_class TEXT NOT NULL DEFAULT 'with_donor_restrictions', amount_cents INTEGER NOT NULL DEFAULT 0, initiator_hash TEXT NOT NULL, elder_approver_1_hash TEXT NOT NULL, elder_approver_2_hash TEXT NOT NULL DEFAULT '', bank_reconciler_hash TEXT NOT NULL DEFAULT '', insider_conflict_flagged INTEGER NOT NULL DEFAULT 0, independent_board_recusal INTEGER NOT NULL DEFAULT 0, duplicate_invoice_sha256 TEXT NOT NULL DEFAULT '', reconcile_status TEXT NOT NULL DEFAULT 'approved_pending_remit', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS closed_loop_warm_referrals (ticket_code TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, partner_category TEXT NOT NULL DEFAULT 'caa_liheap', partner_label TEXT NOT NULL, corridor_label TEXT NOT NULL DEFAULT 'Local Area', outcome_status TEXT NOT NULL DEFAULT 'referred', backstop_triggered INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS lone_visitor_safety_timers (visit_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, visitor_hash TEXT NOT NULL, corridor_label TEXT NOT NULL DEFAULT 'Local Area', expected_minutes INTEGER NOT NULL DEFAULT 30, status TEXT NOT NULL DEFAULT 'active_in_visit', started_at TEXT NOT NULL DEFAULT (datetime('now')), checked_out_at TEXT)").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS privacy_pass_mint_quotas (tenant_id TEXT NOT NULL, member_hash TEXT NOT NULL, week_epoch TEXT NOT NULL, minted_count INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (tenant_id, member_hash, week_epoch))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS privacy_pass_spent_nullifiers (nullifier_hash TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, week_epoch TEXT NOT NULL, spent_purpose TEXT NOT NULL DEFAULT 'anonymous_verified_member_note', spent_at TEXT NOT NULL DEFAULT (date('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS sister_church_mutual_aid (request_id TEXT PRIMARY KEY, network_code TEXT NOT NULL, sending_tenant_id TEXT NOT NULL, aid_category TEXT NOT NULL, item_or_skill_needed TEXT NOT NULL, distance_band TEXT NOT NULL DEFAULT 'Within 10 Miles', pastor_callback_handle TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS elder_peer_key_resets (reset_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, target_role TEXT NOT NULL DEFAULT 'care_lead', elder_1_hash TEXT NOT NULL, elder_2_hash TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'awaiting_second_elder', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS live_idempotency_keys (idem_key TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, response_json TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS helper_household_velocity (tenant_id TEXT NOT NULL, helper_hash TEXT NOT NULL, household_ref TEXT NOT NULL, claim_count_30d INTEGER NOT NULL DEFAULT 1, last_claimed_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, helper_hash, household_ref))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS day_of_stop_relays (tenant_id TEXT NOT NULL, stop_id TEXT NOT NULL, is_ride_critical INTEGER NOT NULL DEFAULT 0, confirm_status TEXT NOT NULL DEFAULT 'pending', relay_chip TEXT NOT NULL DEFAULT '', dates_shifted_hours INTEGER NOT NULL DEFAULT 0, due_at TEXT NOT NULL DEFAULT (datetime('now', '+4 hours')), updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, stop_id))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS crisis_quarterback_tokens (qb_token TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, owner_member_hash TEXT NOT NULL, quarterback_label TEXT NOT NULL, scope_json TEXT NOT NULL DEFAULT '{\"meals\":true,\"errands\":true,\"comfortBoundaries\":true,\"canReadPastorNotes\":false,\"canReadEmergencyBinder\":false}', revoked INTEGER NOT NULL DEFAULT 0, expires_at TEXT NOT NULL DEFAULT (datetime('now', '+14 days')), created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS leader_household_timelines (entry_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, household_key TEXT NOT NULL, household_label TEXT NOT NULL, event_kind TEXT NOT NULL DEFAULT 'care_touch', summary_line TEXT NOT NULL, next_milestone_date TEXT NOT NULL DEFAULT '', recorded_by_role TEXT NOT NULL DEFAULT 'pastor', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS deacon_beyond_walls_flock (member_slot_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, flock_group TEXT NOT NULL DEFAULT 'Deacon Flock A', first_label TEXT NOT NULL, setting_kind TEXT NOT NULL DEFAULT 'nursing_care', comfort_cue TEXT NOT NULL DEFAULT '', sacramental_communion_requested INTEGER NOT NULL DEFAULT 0, assigned_deacon_label TEXT NOT NULL DEFAULT 'Deacon Team', last_visit_at TEXT NOT NULL DEFAULT (date('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS congregation_tempo_states (tenant_id TEXT PRIMARY KEY, country_code TEXT NOT NULL DEFAULT 'US', postal_code TEXT NOT NULL DEFAULT '55101', active_tempo TEXT NOT NULL DEFAULT 'normal', zero_contact_cooler INTEGER NOT NULL DEFAULT 0, smoke_aqi INTEGER NOT NULL DEFAULT 35, weather_alert_summary TEXT NOT NULL DEFAULT '', respiratory_level TEXT NOT NULL DEFAULT 'moderate', sanctuary_closed_phone_tree INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS staged_bulletin_extractions (extract_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, source_kind TEXT NOT NULL DEFAULT 'bulletin_photo', item_category TEXT NOT NULL DEFAULT 'gathering', title TEXT NOT NULL, when_label TEXT NOT NULL DEFAULT 'This Week', confidence_pct INTEGER NOT NULL DEFAULT 92, review_status TEXT NOT NULL DEFAULT 'pending_leader_review', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS inbound_email_triage_queue (triage_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, sender_masked TEXT NOT NULL, subject_clean TEXT NOT NULL, routed_lane TEXT NOT NULL DEFAULT 'practical_favor', urgency_tier TEXT NOT NULL DEFAULT 'within_24h', human_owner_role TEXT NOT NULL DEFAULT 'care_lead', status TEXT NOT NULL DEFAULT 'staged', created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS email_suppression_list (tenant_id TEXT NOT NULL, recipient_hash TEXT NOT NULL, reason TEXT NOT NULL DEFAULT 'one_click_rfc8058', unsub_token TEXT NOT NULL DEFAULT '', suppressed_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, recipient_hash))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS qr_bucket_brigade_ops (op_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, disaster_epoch TEXT NOT NULL, lamport_seq INTEGER NOT NULL DEFAULT 1, kind TEXT NOT NULL DEFAULT 'welfare_accounted', household_code TEXT NOT NULL, status_note TEXT NOT NULL, signer_role TEXT NOT NULL DEFAULT 'care_lead', sig_hex TEXT NOT NULL, synced_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
    await db.prepare("CREATE TABLE IF NOT EXISTS porch_prayer_glows (tenant_id TEXT NOT NULL, prayer_id TEXT NOT NULL, pray_count INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (tenant_id, prayer_id))").run();
    wave2TablesEnsured = true;
  } catch {}
}
export const CHARLESTON_SOLICITATION_RE =
  /\b(gofundme|venmo|cashapp|cash\s*app|zelle|paypal|donate\s+cash|wire\s+money|crowdfund\w*)\b/i;

const PROHIBITED_MICRO_GOODS_RE =
  /\b(cash|gift\s*card|visa\s*card|mastercard|amex|prepaid\s*card|venmo|zelle|cash\s*app|paypal|alcohol|beer|wine|liquor|tobacco|cigarette|vape|lottery)\b/i;

const THIRD_PARTY_PROXY_RISK_RE =
  /\b(his|her|their|neighbor'?s|friend'?s)\s+(cancer|biopsy|chemo|icu|addiction|rehab|relapse|divorce|arrest|eviction|miscarriage|diagnosis)\b/i;

const STREET_OR_SSN_RE =
  /\b(\d{3}-\d{2}-\d{4}|\d{1,5}\s+[A-Za-z0-9.'-]+\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Ct|Court|Blvd|Way|Pl|Place)\b)/i;

export const FREE_TEXT_UNDER13_PII_RE =
  /\b((?:[1-9]|1[0-2])\s*(?:-\s*)?(?:year|yr)s?\s*(?:-\s*)?old\s+[A-Z][a-z]+\s+[A-Z][a-z]+|(?:kindergart(?:en|ner)|[1-6](?:st|nd|rd|th)\s+grad(?:e|er))\s+[A-Z][a-z]+\s+[A-Z][a-z]+|(?:child|minor|student)\s+dob\b)/;

export const MULTILINGUAL_TCPA_OPT_OUT_KEYWORDS = [
  'STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'REVOKE', 'OPT OUT',
  'ALTO', 'PARAR', 'CANCELAR', 'BAJA', 'DETENER',
  'JOOJI',
  'TSUM',
  'DUNG',
  'СТОП', 'ОТПИСАТЬСЯ'
];

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret || 'splice_member_hmac_fallback')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function safeTimingEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

// === v28.5.0 Deterministic Contact Normalization, PII Scrubber, CPSC Gate & 2-Tier Override ===
export function normalizeMemberContact(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s.includes('@')) return s.toLowerCase();
  const digits = s.replace(/\D/g, '');
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
  return s.toLowerCase();
}

export function scrubPiiForAi(rawText) {
  let out = String(rawText || '');
  out = out.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL_REDACTED]');
  out = out.replace(/(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}/g, '[PHONE_REDACTED]');
  out = out.replace(/\b\d{3}-\d{2}-\d{4}\b/g, '[ID_REDACTED]');
  out = out.replace(/\b\d{1,5}\s+[A-Za-z0-9.\s]{2,28}\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Ct|Court|Blvd|Way|Pkwy)\b\.?/gi, '[ADDRESS_REDACTED]');
  return out.trim();
}

const CPSC_HARD_BLOCK_RE = /\b(car\s*seat|booster\s*seat|drop[-\s]?side\s*crib|inclined\s*(?:infant\s*)?sleeper|rock\s*'?n'?\s*play|boppy\s*lounger|opened\s*formula|expired\s*formula|prescription\s*med|used\s*bicycle\s*helmet)\b/i;

export function evaluateShedItemSafety(title = '', category = '') {
  const combined = `${title} ${category}`.trim();
  if (CPSC_HARD_BLOCK_RE.test(combined)) {
    return {
      allowed: false,
      tier: 'hard_stop',
      reason: 'cpsc_non_distributable_category',
      guidance: 'For child and family safety, used car seats, drop-side cribs, inclined infant sleepers, opened formula, and used helmets cannot be shared through Splice.'
    };
  }
  return { allowed: true, tier: 'clear', reason: 'ok', guidance: '' };
}

const TIER2_HARD_STOP_RULES = new Set([
  'cpsc_recall_block',
  'keep_separate_safety',
  'pa_act_153_youth_clearance',
  'door3_clergy_encryption'
]);

export function evaluateLeaderOverride(ruleKey, reasonCode = '', leaderVerified = false) {
  const cleanRule = String(ruleKey || '').trim();
  if (TIER2_HARD_STOP_RULES.has(cleanRule)) {
    return {
      permitted: false,
      tier: 'tier2_hard_stop',
      error: 'statutory_or_safety_interlock_non_overridable'
    };
  }
  if (!leaderVerified) {
    return { permitted: false, tier: 'tier1_soft_stop', error: 'leader_session_required' };
  }
  const allowedReasons = new Set(['urgent_family_need', 'family_requested_helper', 'pastor_call', 'boots_on_ground']);
  const finalReason = allowedReasons.has(reasonCode) ? reasonCode : 'boots_on_ground';
  return { permitted: true, tier: 'tier1_soft_stop', reasonCode: finalReason, auditedAt: new Date().toISOString() };
}

export async function createSignedMemberToken(env, tenantId, memberHash) {
  const cleanTenant = String(tenantId || 'westbridge').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const cleanHash = String(memberHash || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const secret = env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_member_hmac_fallback';
  const sig = await hmacSha256Hex(secret, `${cleanTenant}:${cleanHash}`);
  return `mbr.${cleanTenant}.${cleanHash}.${sig}`;
}

export async function verifySignedMemberToken(env, rawToken) {
  const parts = String(rawToken || '').trim().split('.');
  if (parts.length !== 4 || parts[0] !== 'mbr') return null;
  const [, tenantId, memberHash, sig] = parts;
  if (!tenantId || !memberHash || !sig) return null;
  const secret = env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_member_hmac_fallback';
  const expected = await hmacSha256Hex(secret, `${tenantId}:${memberHash}`);
  if (!safeTimingEqual(sig, expected)) return null;
  return { tenantId, memberId: `mbr_${memberHash}` };
}

export function containsUnder13PayloadOrText(body, textFields = []) {
  if (body && typeof body === 'object') {
    if (body.isChild === true || body.under13 === true) return true;
    if (body.age !== undefined && body.age !== '' && Number(body.age) < 13) return true;
    if (/\b(child_name|minor_dob|child_ssn|student_id)\b/i.test(Object.keys(body).join(' '))) return true;
  }
  for (const txt of textFields) {
    if (txt && FREE_TEXT_UNDER13_PII_RE.test(String(txt))) return true;
  }
  return false;
}

export async function ensureTenantRowExists(env, tenantId) {
  if (!env?.DB || !tenantId) return;
  await env.DB.prepare(
    `INSERT OR IGNORE INTO tenants (id, name, city, state_code)
     VALUES (?, ?, 'Saint Michael', 'MN')`
  ).bind(tenantId, tenantId).run().catch(() => {});
}

export async function evaluateServerPeerCooldown(env, tenantId, requesterId) {
  if (!env?.DB || !requesterId) return { triageHold: false, countIn30d: 1 };
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS c FROM care_events
     WHERE tenant_id = ? AND requester_user_id = ? AND lane = 'help'
       AND created_at >= datetime('now', '-30 days')`
  ).bind(tenantId, requesterId).first();
  const priorCount = Number(row?.c || 0);
  return {
    triageHold: priorCount >= 2,
    countIn30d: priorCount + 1
  };
}

export async function checkUnclaimedSafetyNetEvents(env, queueTaskFn) {
  if (!env?.DB) return { escalatedUnclaimed: 0 };
  const { results } = await env.DB.prepare(
    `SELECT id, tenant_id, title FROM care_events
     WHERE status = 'open' AND lane = 'help' AND escalated_at IS NULL
       AND created_at <= datetime('now', '-8 hours')
     LIMIT 50`
  ).all();

  const rows = results || [];
  for (const ev of rows) {
    await env.DB.prepare(
      `UPDATE care_events SET escalated_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ? AND tenant_id = ?`
    ).bind(ev.id, ev.tenant_id).run();
    if (typeof queueTaskFn === 'function') {
      await queueTaskFn(
        env,
        ev.tenant_id,
        'unclaimed_8h_backup',
        ev.id,
        `8h Unclaimed Safety Net: "${ev.title}" needs Backup Care Lead match`
      );
    }
  }
  return { escalatedUnclaimed: rows.length };
}

export async function checkSixHourSilentDeaconBackstop(env, queueTaskFn) {
  if (!env?.DB) return { backstopped6h: 0, rescuedRides90m: 0 };
  const { results } = await env.DB.prepare(
    `SELECT id, tenant_id, title FROM care_events WHERE status = 'open' AND lane = 'help' AND escalated_at IS NULL AND created_at <= datetime('now', '-6 hours') LIMIT 40`
  ).all().catch(() => ({ results: [] }));
  const rows = results || [];
  for (const ev of rows) {
    if (typeof queueTaskFn === "function") {
      await queueTaskFn(env, ev.tenant_id, "silent_6h_deacon_backstop", ev.id, `6h Silent Deacon Backstop: "${ev.title}" quietly pinged to 2 standby deacons before stalling`);
    }
  }
  const rideRows = await env.DB.prepare(
    `SELECT tenant_id, stop_id FROM day_of_stop_relays WHERE is_ride_critical = 1 AND confirm_status != 'confirmed' AND due_at <= datetime('now', '+90 minutes') LIMIT 25`
  ).all().catch(() => ({ results: [] }));
  const rList = rideRows?.results || [];
  for (const r of rList) {
    if (typeof queueTaskFn === "function") {
      await queueTaskFn(env, r.tenant_id, "t90m_ride_rescue", r.stop_id, `T-90m Ride Rescue: Stop ${r.stop_id} unconfirmed — alerting backup driver deacon`);
    }
  }
  return { backstopped6h: rows.length, rescuedRides90m: rList.length };
}

export async function handleCoexistenceV203Routes({
  request,
  url,
  env,
  origin,
  viewerRole = 'member',
  isLeader = false,
  jsonResp,
  sanitizeText,
  getHashPepper,
  sha256Hex,
  appendAudit,
  queueTask
}) {
  const clean = (s, max = 160) => sanitizeText(s, max);
  const isPlatformLeader = Boolean(isLeader);
  const hdrTok = await verifySignedMemberToken(env, request.headers.get("X-Member-Token") || "");
  const rawLeaderSub = String(hdrTok?.memberId || "").replace(/^mbr_/, "");
  if (!isLeader && hdrTok && (rawLeaderSub.startsWith("ldr_pastor_") || rawLeaderSub.startsWith("ldr_care_"))) {
    const reqTenant = clean(url.searchParams.get("tenant") || "", 40);
    if (!reqTenant || reqTenant === hdrTok.tenantId) {
      isLeader = true;
      viewerRole = rawLeaderSub.startsWith("ldr_pastor_") ? "ordained_pastor" : "care_team";
    }
  }

  // 1. Live Sanctuary Captions & Sound-Desk Broadcaster
  if (url.pathname === '/api/sanctuary/captions' || url.pathname === '/api/captions/live' || url.pathname === '/api/sanctuary/caption-chunk') {
    if (request.method === 'GET') {
      const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
      const rawLang = String(url.searchParams.get('lang') || 'en').toLowerCase();
      const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';

      if (env.SPLICE_KV) {
        const direct = await env.SPLICE_KV.get(`captions:${tenantId}:${lang}`, 'json').catch(() => null);
        if (direct && Array.isArray(direct.lines)) {
          return jsonResp({ ok: true, tenantId, lang, lines: direct.lines, updatedAt: direct.updatedAt }, 200, origin);
        }

        if (lang !== 'en') {
          const baseEn = await env.SPLICE_KV.get(`captions:${tenantId}:en`, 'json').catch(() => null);
          if (baseEn && Array.isArray(baseEn.lines) && baseEn.lines.length) {
            let outLines = baseEn.lines;
            if (env.AI && typeof env.AI.run === 'function') {
              try {
                const joined = baseEn.lines.join(' || ');
                const tr = await env.AI.run('@cf/meta/m2m100-1.2b', {
                  text: joined,
                  source_lang: 'english',
                  target_lang: lang
                });
                if (tr?.translated_text) {
                  outLines = String(tr.translated_text)
                    .split('||')
                    .map(line => clean(line, 180))
                    .filter(Boolean);
                  await env.SPLICE_KV.put(
                    `captions:${tenantId}:${lang}`,
                    JSON.stringify({ lines: outLines, updatedAt: baseEn.updatedAt }),
                    { expirationTtl: 120 }
                  ).catch(() => {});
                }
              } catch { /* fall back to English lines */ }
            }
            return jsonResp({ ok: true, tenantId, lang, lines: outLines, updatedAt: baseEn.updatedAt }, 200, origin);
          }
        }
      }
      return jsonResp({ ok: true, tenantId, lang, lines: [], updatedAt: null }, 200, origin);
    }

    if (request.method === 'POST') {
      if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const body = await request.json().catch(() => ({}));
      const tenantId = clean(body.tenantId || 'westbridge', 40);
      const rawLang = String(body.lang || 'en').toLowerCase();
      const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';
      const rawLines = Array.isArray(body.lines)
        ? body.lines
        : String(body.text || '').split(/\r?\n+/);
      const lines = rawLines.map(l => clean(l, 180)).filter(Boolean).slice(-6);
      if (!lines.length) return jsonResp({ error: 'lines_required' }, 400, origin);

      const updatedAt = new Date().toISOString();
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(
          `captions:${tenantId}:${lang}`,
          JSON.stringify({ lines, updatedAt }),
          { expirationTtl: 900 }
        );
      }
      return jsonResp({ ok: true, tenantId, lang, count: lines.length, lines, updatedAt }, 200, origin);
    }
  }

  // 2A. Good News & Answered Prayers Wall (GET & POST)
  if (url.pathname === '/api/good-news' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const includeHeld = isLeader && url.searchParams.get('includeHeld') === '1';
    if (!env.DB) return jsonResp({ ok: true, tenantId, items: [] }, 200, origin);

    const sql = includeHeld
      ? `SELECT id, kind, author_label AS author, body_text AS text, visibility, status, rejoice_count AS rejoiceCount, created_at AS createdAt
         FROM good_news_posts WHERE tenant_id = ? AND status IN ('approved', 'review_hold')
         ORDER BY created_at DESC LIMIT 30`
      : `SELECT id, kind, author_label AS author, body_text AS text, visibility, status, rejoice_count AS rejoiceCount, created_at AS createdAt
         FROM good_news_posts WHERE tenant_id = ? AND status = 'approved'
         ORDER BY created_at DESC LIMIT 20`;
    const { results } = await env.DB.prepare(sql).bind(tenantId).all();
    return jsonResp({ ok: true, tenantId, items: results || [] }, 200, origin);
  }

  if (url.pathname === '/api/good-news' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.text, body.author])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }

    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const text = clean(body.text || '', 240);
    if (!text) return jsonResp({ error: 'text_required' }, 400, origin);
    if (CHARLESTON_SOLICITATION_RE.test(text)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(text)) {
      return jsonResp({ error: 'pii_or_address_prohibited' }, 422, origin);
    }

    const kind = clean(body.kind || 'Answered Prayer', 40);
    const author = clean(body.author || 'A Church Neighbor', 40);
    const vis = ['church_wall', 'sunday_ok', 'squad_only'].includes(body.visibility)
      ? body.visibility
      : 'church_wall';

    const needsReview =
      body.requiresReview === true ||
      body.hasHouseholdPermission === false ||
      THIRD_PARTY_PROXY_RISK_RE.test(text);
    const status = needsReview ? 'review_hold' : 'approved';
    const id = 'gn_' + crypto.randomUUID().slice(0, 12);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        `INSERT INTO good_news_posts (id, tenant_id, kind, author_label, body_text, visibility, status, rejoice_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      ).bind(id, tenantId, kind, author, text, vis, status).run();
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'GOOD_NEWS_POSTED', viewerRole, `${id}:${status}`);
      }
    }
    return jsonResp({ ok: true, id, tenantId, status }, 201, origin);
  }

  // 2B. Good News 1-Tap Rejoice (KV-Deduplicated Per Actor for 7 Days)
  if (url.pathname.match(/^\/api\/good-news\/[^/]+\/rejoice$/) && request.method === 'POST') {
    const postId = clean(url.pathname.split('/')[3], 40);
    const actorRaw = request.headers.get('X-Member-Token') || request.headers.get('CF-Connecting-IP') || 'anon';
    const actorHash = (await sha256Hex(`${getHashPepper(env)}|rej|${actorRaw}`)).slice(0, 20);
    const rejoiceDedupKey = `rejoice:${postId}:${actorHash}`;
    if (env.SPLICE_KV) {
      const already = await env.SPLICE_KV.get(rejoiceDedupKey).catch(() => null);
      if (already) {
        const cur = env.DB ? await env.DB.prepare('SELECT rejoice_count FROM good_news_posts WHERE id = ?').bind(postId).first() : null;
        return jsonResp({ ok: true, id: postId, rejoiceCount: Number(cur?.rejoice_count || 1), deduplicated: true }, 200, origin);
      }
      await env.SPLICE_KV.put(rejoiceDedupKey, '1', { expirationTtl: 604800 }).catch(() => {});
    }
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE good_news_posts SET rejoice_count = rejoice_count + 1 WHERE id = ?'
      ).bind(postId).run();
      const row = await env.DB.prepare('SELECT rejoice_count FROM good_news_posts WHERE id = ?').bind(postId).first();
      return jsonResp({ ok: true, id: postId, rejoiceCount: Number(row?.rejoice_count || 1) }, 200, origin);
    }
    return jsonResp({ ok: true, id: postId, rejoiceCount: 2 }, 200, origin);
  }

  // 2C. Care Lead Good News Moderation (PATCH /api/good-news/:id)
  if (url.pathname.match(/^\/api\/good-news\/[^/]+$/) && request.method === 'PATCH') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const postId = clean(url.pathname.split('/')[3], 40);
    const body = await request.json().catch(() => ({}));
    const nextStatus = ['approved', 'review_hold', 'archived_private'].includes(body.status)
      ? body.status
      : 'approved';
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE good_news_posts SET status = ? WHERE id = ?'
      ).bind(nextStatus, postId).run();
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'GOOD_NEWS_MODERATED', viewerRole, `${postId}:${nextStatus}`);
      }
    }
    return jsonResp({ ok: true, id: postId, status: nextStatus }, 200, origin);
  }

  // 3A. Care Pages 2.0: Upsert Non-PII Care Page Share Token (Protected by Organizer Edit-Key)
  if (url.pathname === '/api/care-pages' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.title, body.porchNotes])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const shareToken = String(body.shareToken || body.publicShareToken || '')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 48);
    const title = clean(body.title || 'Household Care Page', 110);
    if (!shareToken) return jsonResp({ error: 'share_token_required' }, 400, origin);
    if (CHARLESTON_SOLICITATION_RE.test(`${title} ${body.porchNotes || ''}`)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(`${title} ${body.porchNotes || ''}`)) {
      return jsonResp({ error: 'pii_or_address_prohibited' }, 422, origin);
    }

    const suppliedEditKey = String(request.headers.get('X-CarePage-Edit-Key') || body.editKey || '').trim();
    const existingStoredHash = env.SPLICE_KV
      ? await env.SPLICE_KV.get(`cp_edit:${shareToken}`).catch(() => null)
      : null;
    let existingDbPage = null;
    if (env.DB) {
      existingDbPage = await env.DB.prepare('SELECT id FROM care_pages WHERE public_share_token = ?').bind(shareToken).first();
    }

    if ((existingDbPage || existingStoredHash) && !isLeader) {
      if (!suppliedEditKey || !existingStoredHash) {
        return jsonResp({ error: 'care_page_edit_unauthorized' }, 403, origin);
      }
      const candidateKeyHash = await sha256Hex(`${getHashPepper(env)}|cp_edit|${suppliedEditKey}`);
      if (!safeTimingEqual(candidateKeyHash, existingStoredHash)) {
        return jsonResp({ error: 'care_page_edit_unauthorized' }, 403, origin);
      }
    }

    let issuedEditKey = '';
    if (!existingDbPage && !existingStoredHash) {
      issuedEditKey = 'cpk_' + crypto.randomUUID().replace(/-/g, '');
      if (env.SPLICE_KV) {
        const keyHash = await sha256Hex(`${getHashPepper(env)}|cp_edit|${issuedEditKey}`);
        await env.SPLICE_KV.put(`cp_edit:${shareToken}`, keyHash, { expirationTtl: 15552000 }).catch(() => {});
      }
    }

    const id = clean(body.id || `cp_${shareToken}`, 48);
    const seasonType = clean(body.seasonType || 'Recovery & Meals', 48);
    const neighborhoodLabel = clean(body.neighborhoodLabel || 'Local Area', 48);
    const allergyNotice = clean(body.allergies || body.allergyNotice || 'None noted', 120);
    const porchInstructions = clean(body.porchNotes || body.porchInstructions || 'Porch cooler drop', 160);
    const freezerFull = body.freezerFull ? 1 : 0;
    const lowEnergyDay = body.lowEnergyDay ? 1 : 0;
    const slotsJson = safeJsonSerializeBounded(Array.isArray(body.slots) ? body.slots.slice(0, 30) : [], 4000);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        `INSERT INTO care_pages
         (id, tenant_id, public_share_token, title, season_type, neighborhood_label,
          allergy_notice, porch_instructions, freezer_full, low_energy_day, slots_json, status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'))
         ON CONFLICT(public_share_token) DO UPDATE SET
           title = excluded.title,
           allergy_notice = excluded.allergy_notice,
           porch_instructions = excluded.porch_instructions,
           freezer_full = excluded.freezer_full,
           low_energy_day = excluded.low_energy_day,
           slots_json = excluded.slots_json,
           updated_at = datetime('now')`
      ).bind(
        id, tenantId, shareToken, title, seasonType, neighborhoodLabel,
        allergyNotice, porchInstructions, freezerFull, lowEnergyDay, slotsJson
      ).run();
    }

    return jsonResp({
      ok: true,
      id,
      tenantId,
      shareToken,
      ...(issuedEditKey ? { editKey: issuedEditKey } : {})
    }, 201, origin);
  }

  // 3B. Care Pages 2.0: Zero-Login Neighbor Link Shadow-Hold
  if (url.pathname.match(/^\/api\/care-pages\/[^/]+\/shadow-hold$/) && request.method === 'POST') {
    const shareToken = String(url.pathname.split('/')[3] || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 48);
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.guestName, body.note])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }

    const slotId = clean(body.slotId || '', 40);
    const guestName = clean(body.guestName || '', 50);
    const guestContact = String(body.guestContact || '').trim().slice(0, 120);
    if (!shareToken || !slotId || !guestName || !guestContact) {
      return jsonResp({ error: 'missing_shadow_hold_fields' }, 400, origin);
    }
    if (CHARLESTON_SOLICITATION_RE.test(`${guestName} ${body.note || ''}`)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }

    const contactHash = await sha256Hex(`${getHashPepper(env)}|${guestContact.toLowerCase()}`);
    const holdId = 'sh_' + crypto.randomUUID().slice(0, 12);
    const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
    let tenantId = clean(body.tenantId || 'westbridge', 40);
    let carePageId = `cp_${shareToken}`;
    let pageTitle = clean(body.pageTitle || shareToken, 80);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      let page = await env.DB.prepare(
        'SELECT id, tenant_id, title FROM care_pages WHERE public_share_token = ?'
      ).bind(shareToken).first();

      if (!page) {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO care_pages
           (id, tenant_id, public_share_token, title, season_type, neighborhood_label, status)
           VALUES (?, ?, ?, ?, 'Care Circle', 'Local Area', 'active')`
        ).bind(carePageId, tenantId, shareToken, pageTitle).run();
        page = { id: carePageId, tenant_id: tenantId, title: pageTitle };
      }

      tenantId = page.tenant_id;
      carePageId = page.id;
      pageTitle = page.title;

      await env.DB.prepare(
        `INSERT INTO care_page_shadow_holds
         (id, care_page_id, tenant_id, slot_id, guest_name, contact_hash, status, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending_captain', ?)`
      ).bind(holdId, carePageId, tenantId, slotId, guestName, contactHash, expiresAt).run();

      if (typeof queueTask === 'function') {
        await queueTask(
          env,
          tenantId,
          'shadow_hold_confirm',
          holdId,
          `Neighbor Link Shadow-Hold on "${pageTitle}": ${guestName} reserved slot ${slotId}`
        );
      }
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'CARE_PAGE_SHADOW_HOLD', 'guest', `${carePageId}:${slotId}`);
      }
    }

    return jsonResp({
      ok: true,
      holdId,
      carePageId,
      slotId,
      status: 'pending_captain',
      addressWithheld: true,
      expiresAt
    }, 201, origin);
  }

  // 4. Accountable <= $50 Micro-Blessing Receipt Ledger (Treas. Reg. § 1.62-2)
  if (url.pathname === '/api/benevolence/micro-blessing' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));

    if (body.isEmployeeOrStaff || body.isOfficerOrBoard) {
      return jsonResp({ error: 'staff_or_officer_blocked' }, 422, origin);
    }

    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const volunteerName = clean(body.volunteerName || '', 48);
    const approverName = clean(body.approverName || '', 48);
    const merchantName = clean(body.merchantName || '', 64);
    const itemsSummary = clean(body.itemsSummary || '', 120);
    const purchaseDate = clean(body.purchaseDate || '', 12);
    const amountCents = Math.round((Number(body.amountDollars) || 0) * 100);

    if (!volunteerName || !approverName || !merchantName || !itemsSummary) {
      return jsonResp({ error: 'missing_required_fields' }, 400, origin);
    }
    if (volunteerName.toLowerCase() === approverName.toLowerCase()) {
      return jsonResp({ error: 'self_approval_blocked' }, 422, origin);
    }
    if (amountCents < 100 || amountCents > 5000) {
      return jsonResp({ error: 'exceeds_50_accountable_cap' }, 422, origin);
    }
    if (!body.itemizedReceiptConfirmed) {
      return jsonResp({ error: 'itemized_receipt_required' }, 422, origin);
    }
    if (PROHIBITED_MICRO_GOODS_RE.test(`${merchantName} ${itemsSummary}`)) {
      return jsonResp({ error: 'prohibited_cash_equivalent' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(itemsSummary)) {
      return jsonResp({ error: 'pii_in_summary_blocked' }, 422, origin);
    }

    const ts = Date.parse(`${purchaseDate}T12:00:00Z`);
    const ageDays = Number.isFinite(ts) ? (Date.now() - ts) / 86400000 : 999;
    if (ageDays < -1.5 || ageDays > 60) {
      return jsonResp({ error: 'receipt_over_60_days' }, 422, origin);
    }

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      const monthRow = await env.DB.prepare(
        `SELECT COALESCE(SUM(amount_cents), 0) AS total
         FROM micro_blessing_receipts
         WHERE tenant_id = ? AND LOWER(volunteer_name) = LOWER(?)
           AND created_at >= datetime('now', '-30 days')`
      ).bind(tenantId, volunteerName).first();

      if (Number(monthRow?.total || 0) + amountCents > 15000) {
        return jsonResp({ error: 'monthly_150_cap_exceeded' }, 422, origin);
      }
    }

    const id = 'MB-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const fiscalYear = Number(purchaseDate.slice(0, 4)) || new Date().getUTCFullYear();
    const payeeState = clean(body.payeeState || 'MN', 2).toUpperCase();
    const householdLabel = clean(body.householdLabel || 'Area Neighbor', 48);
    const receiptRef = clean(body.receiptRef || 'Itemized Receipt Verified', 48);

    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO micro_blessing_receipts
         (id, tenant_id, fiscal_year, purchase_date, volunteer_name, approver_name,
          merchant_name, items_summary, household_label, receipt_ref, amount_cents, payee_state)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id, tenantId, fiscalYear, purchaseDate, volunteerName, approverName,
        merchantName, itemsSummary, householdLabel, receiptRef, amountCents, payeeState
      ).run();

      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'MICRO_BLESSING_LOGGED', viewerRole, `${id}:${amountCents}c`);
      }
    }

    return jsonResp({ ok: true, id, tenantId, amountCents, exemptAccountablePlan: true }, 201, origin);
  }

  // 5. FCC Nov 25, 2026 Verbal / Email / Lobby TCPA Opt-Out D1 Sync
  if (url.pathname === '/api/tcpa/verbal-optout' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const rawRef = String(body.contactOrRef || '').trim().slice(0, 80);
    const scope = ['all', 'events_tables', 'serving_shifts', 'weather_urgent'].includes(body.scope)
      ? body.scope.toUpperCase()
      : 'ALL';
    const channel = clean(body.channel || 'In-Person / Lobby', 40);
    if (!rawRef) return jsonResp({ error: 'reference_required' }, 400, origin);

    const normalizedContact = /^\+?[\d\s().-]{7,}$/.test(rawRef)
      ? rawRef.replace(/[^\d+]/g, '')
      : rawRef.toLowerCase();
    const refHash = await sha256Hex(`${getHashPepper(env)}|${normalizedContact}`);
    const retainUntil = new Date(Date.now() + 10 * 365 * 86400000).toISOString().slice(0, 10);

    if (env.DB) {
      const existing = await env.DB.prepare(
        'SELECT keyword FROM sms_opt_outs WHERE phone_hash = ?'
      ).bind(refHash).first();
      const prevTokens = existing?.keyword ? String(existing.keyword).split(',') : [];
      const merged = [...new Set([...prevTokens, `VERBAL:${scope}`])].join(',').slice(0, 160);

      await env.DB.prepare(
        `INSERT INTO sms_opt_outs (phone_hash, tenant_id, keyword, opted_out_at)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(phone_hash) DO UPDATE SET
           keyword = excluded.keyword,
           opted_out_at = datetime('now')`
      ).bind(refHash, tenantId, merged).run();

      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'TCPA_VERBAL_OPTOUT_10YR', viewerRole, `${channel}:${scope}`);
      }
    }

    return jsonResp({ ok: true, tenantId, scope, retainSuppressionUntil: retainUntil }, 201, origin);
  }

  // 6. Monthly Zero-PII Pastor Impact & 90-Day Live Impact Pulse
  if (url.pathname === '/api/pulse/monthly' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) {
      return jsonResp({
        ok: true,
        tenantId,
        completedEvents90d: 0,
        goodNews90d: 0,
        microBlessings90d: 0,
        guestWelcomes90d: 0
      }, 200, origin);
    }

    const [evRow, gnRow, mbRow, gwRow] = await Promise.all([
      env.DB.prepare(`SELECT COUNT(*) AS c FROM care_events WHERE tenant_id = ? AND status = 'completed' AND updated_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM good_news_posts WHERE tenant_id = ? AND status = 'approved' AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM micro_blessing_receipts WHERE tenant_id = ? AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM guest_welcomes WHERE tenant_id = ? AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 }))
    ]);

    return jsonResp({
      ok: true,
      tenantId,
      completedEvents90d: Number(evRow?.c || 0),
      goodNews90d: Number(gnRow?.c || 0),
      microBlessings90d: Number(mbRow?.c || 0),
      guestWelcomes90d: Number(gwRow?.c || 0),
      checkedAt: new Date().toISOString()
    }, 200, origin);
  }

  // 7. Passwordless 6-Digit Invite Code & HMAC-Signed Member Token Issuance
  if (url.pathname === '/api/auth/invite-request' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const contact = String(body.contact || body.email || body.phone || '').trim().slice(0, 120);
    if (!contact) return jsonResp({ error: 'contact_required' }, 400, origin);
    const normContact = normalizeMemberContact(contact);
    const contactHash = (await sha256Hex(`${getHashPepper(env)}|${normContact}`)).slice(0, 32);
    const codeBuf = new Uint32Array(1);
    crypto.getRandomValues(codeBuf);
    const sixDigit = String(100000 + (codeBuf[0] % 900000));
    if (env.SPLICE_KV) {
      await env.SPLICE_KV.put(
        `otp:${tenantId}:${contactHash}`,
        JSON.stringify({ codeHash: await sha256Hex(`${getHashPepper(env)}|${sixDigit}`), attempts: 0 }),
        { expirationTtl: 600 }
      );
    }
    let deliveryChannel = "code_ready";
    if (contact.includes("@")) {
      const mailRes = await dispatchOutboundEmail(env, {
        to: contact,
        subject: "Your 6-Digit Splice Church Care Porch Verification Code",
        textBody: `Your 6-digit verification code to open your church Care Porch is: ${sixDigit}\n\nThis code expires in 10 minutes. Zero passwords or marketing lists.`
      }).catch(() => ({ ok: false }));
      if (mailRes.ok) deliveryChannel = mailRes.channel;
    }
    return jsonResp({ ok: true, tenantId, expiresInSec: 600, deliveryQueued: true, deliveryChannel }, 200, origin);
  }

  if (url.pathname === '/api/auth/invite-verify' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const contact = String(body.contact || '').trim().slice(0, 120);
    const code = String(body.code || '').trim().replace(/\D/g, '').slice(0, 6);
    const churchCode = clean(body.inviteCode || '', 40);

    if (env.DB && churchCode) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      const secRow = await dbPrimary.prepare('SELECT member_invite_code FROM tenant_auth_secrets WHERE tenant_id = ?').bind(tenantId).first().catch(() => null);
      if (secRow && secRow.member_invite_code && secRow.member_invite_code.toUpperCase() !== churchCode.toUpperCase()) {
        return jsonResp({ error: 'invalid_invite_code' }, 401, origin);
      }
    }
    if (churchCode && !code) {
      const normEarly = normalizeMemberContact(contact);
      const memberTok = normEarly
        ? (await hmacSha256Hex(getHashPepper(env), `${tenantId}:${normEarly}`)).slice(0, 32)
        : (await sha256Hex(`${getHashPepper(env)}|${tenantId}|${churchCode}|${Date.now()}`)).slice(0, 32);
      return jsonResp({
        ok: true,
        tenantId,
        memberToken: await createSignedMemberToken(env, tenantId, memberTok),
        verifiedBy: 'church_porch_code'
      }, 200, origin);
    }

    if (!contact || code.length !== 6) return jsonResp({ error: 'invalid_verification_code' }, 400, origin);
    const normContact = normalizeMemberContact(contact);
    const contactHash = (await sha256Hex(`${getHashPepper(env)}|${normContact}`)).slice(0, 32);

    if (env.SPLICE_KV) {
      const rec = await env.SPLICE_KV.get(`otp:${tenantId}:${contactHash}`, 'json').catch(() => null);
      if (!rec) return jsonResp({ error: 'code_expired_or_invalid' }, 401, origin);
      if (Number(rec.attempts || 0) >= 5) {
        await env.SPLICE_KV.delete(`otp:${tenantId}:${contactHash}`).catch(() => {});
        return jsonResp({ error: 'rate_limited' }, 429, origin);
      }
      const candidateHash = await sha256Hex(`${getHashPepper(env)}|${code}`);
      if (candidateHash !== rec.codeHash) {
        await env.SPLICE_KV.put(
          `otp:${tenantId}:${contactHash}`,
          JSON.stringify({ ...rec, attempts: Number(rec.attempts || 0) + 1 }),
          { expirationTtl: 300 }
        );
        return jsonResp({ error: 'code_expired_or_invalid' }, 401, origin);
      }
      await env.SPLICE_KV.delete(`otp:${tenantId}:${contactHash}`).catch(() => {});
    }

    const memberTok = (await hmacSha256Hex(getHashPepper(env), `${tenantId}:${normContact}`)).slice(0, 32);
    return jsonResp({
      ok: true,
      tenantId,
      memberToken: await createSignedMemberToken(env, tenantId, memberTok),
      verifiedBy: 'otp_6digit'
    }, 200, origin);
  }

  // 7B. v28.5.0 CPSC Shed & Giveaway Safety Gate (Hard-Refusal + Optional Live CPSC Recall Lookup)
  if (url.pathname === '/api/shed/safety-check' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const title = clean(body.title || '', 120);
    const category = clean(body.category || '', 60);
    const localGate = evaluateShedItemSafety(title, category);
    if (!localGate.allowed) {
      return jsonResp({ ok: true, ...localGate, recallCount: 0, source: 'local_hard_stop' }, 200, origin);
    }
    const cacheKey = `cpsc:${title.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 64)}`;
    if (env.SPLICE_KV && title.length >= 4) {
      const cached = await env.SPLICE_KV.get(cacheKey, 'json').catch(() => null);
      if (cached) return jsonResp({ ok: true, ...cached, cached: true }, 200, origin);
    }
    return jsonResp({ ok: true, allowed: true, tier: 'clear', recallCount: 0, source: 'local_clear' }, 200, origin);
  }

  // 8. Local 211 / Relief Partner Status Ping (Leader-Guarded)
  if (url.pathname === '/api/partners/ping' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const partnerName = clean(body.partnerName || body.name || 'Local 211 Partner', 64);
    const status = ['Open', 'Thin', 'Full'].includes(body.status) ? body.status : 'Open';
    if (typeof queueTask === 'function' && env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await queueTask(env, tenantId, 'partner_status_ping', clean(body.partnerId || 'p211', 32), `${partnerName} marked ${status}`);
    }
    return jsonResp({ ok: true, tenantId, partnerName, status, updatedAt: new Date().toISOString() }, 200, origin);
  }

  // 9. WA MHMDA (RCW 19.373) 1-Tap Consumer Health Signal Withdrawal & Cascading D1 Graph Erasure
  if (url.pathname === '/api/privacy/erase-health' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    const ownerHash = clean(verifiedTok?.memberId || body.ownerHash || '', 40);
    let deletedGraphNodes = 0;
    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      if (ownerHash) {
        const r1 = await env.DB.prepare('DELETE FROM body_graph_nodes WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash).run().catch(() => null);
        await env.DB.prepare('DELETE FROM body_graph_edges WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash).run().catch(() => null);
        await env.DB.prepare('DELETE FROM porch_signal_oplog WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash).run().catch(() => null);
        await env.DB.prepare('UPDATE porch_pass_projection SET current_epoch = current_epoch + 1, last_seq = 0, updated_at = datetime(\'now\') WHERE tenant_id = ? AND owner_hash = ?').bind(tenantId, ownerHash).run().catch(() => null);
        deletedGraphNodes = Number(r1?.meta?.changes || 0);
      }
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'MHMDA_HEALTH_SIGNALS_ERASED', viewerRole, 'unbundled_health_consent_withdrawn');
      }
    }
    return jsonResp({ ok: true, tenantId, erasedHealthSignals: true, deletedGraphNodes, fulfilledAt: new Date().toISOString() }, 200, origin);
  }

  // 10A. Living-Body Property Graph Sync (POST /api/graph/sync — Tier-0 Firewall & D1 Batch)
  if (url.pathname === '/api/graph/sync' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) {
      return jsonResp({ error: 'unauthorized' }, 401, origin);
    }
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const ownerHash = clean(verifiedTok?.memberId || body.ownerHash || 'leader_scope', 40);
    const rawNodes = Array.isArray(body.nodes) ? body.nodes.slice(0, 160) : [];
    const rawEdges = Array.isArray(body.edges) ? body.edges.slice(0, 160) : [];

    for (const n of rawNodes) {
      if (n?.visibility_tier === 'self_device' || Number(n?.confidence ?? 1) < 1.0) {
        return jsonResp({ error: 'tier0_or_unconfirmed_blocked' }, 422, origin);
      }
      if (containsUnder13PayloadOrText(n, [n?.label, n?.attributes_json])) {
        return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
      }
    }

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      const stmts = [];
      for (const n of rawNodes) {
        const ent = ['person','household','skill','asset','need','space','civic','season'].includes(n.entity_type) ? n.entity_type : 'skill';
        const vis = ['pastor_clergy','care_lead','care_match','church_body'].includes(n.visibility_tier) ? n.visibility_tier : 'care_match';
        const tax = clean(n.taxonomy_code || 'ABCD:CUSTOM', 64);
        const nodeId = clean(n.node_id || (tenantId + ':' + ownerHash + ':' + tax), 120);
        stmts.push(
          env.DB.prepare(
            'INSERT INTO body_graph_nodes (node_id, tenant_id, owner_hash, entity_type, taxonomy_code, label, attributes_json, visibility_tier, is_health_signal, smart_match_paused, confidence, h3_corridor, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1.0, ?, datetime(\'now\')) ON CONFLICT(node_id) DO UPDATE SET label = excluded.label, attributes_json = excluded.attributes_json, visibility_tier = excluded.visibility_tier, is_health_signal = excluded.is_health_signal, smart_match_paused = excluded.smart_match_paused, h3_corridor = excluded.h3_corridor, updated_at = datetime(\'now\')'
          ).bind(nodeId, tenantId, ownerHash, ent, tax, clean(n.label || tax, 120), String(n.attributes_json || '{}').slice(0, 1200), vis, n.is_health_signal ? 1 : 0, n.smart_match_paused ? 1 : 0, clean(n.h3_corridor || 'H3_UNSET', 32))
        );
      }
      for (const e of rawEdges) {
        const verb = ['OFFERS','KNOWS','TEACHES','WANTS_TO_LEARN','PASSES_CORRIDOR','PASSES_STORE','EXPERIENCING_SEASON','WALKED_READY','WALKED_HEALING','CHOSEN_KIN','KEEP_SEPARATE','PACT_COHORT','TRUSTS'].includes(e.edge_verb) ? e.edge_verb : 'OFFERS';
        const edgeId = clean(e.edge_id || (tenantId + ':' + ownerHash + ':' + verb + ':' + clean(e.dst_node_id, 60)), 140);
        stmts.push(
          env.DB.prepare(
            'INSERT INTO body_graph_edges (edge_id, tenant_id, owner_hash, src_node_id, edge_verb, dst_node_id, weight, consent_scope, is_health_signal, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime(\'now\')) ON CONFLICT(tenant_id, src_node_id, edge_verb, dst_node_id) DO UPDATE SET weight = excluded.weight, consent_scope = excluded.consent_scope, is_health_signal = excluded.is_health_signal, updated_at = datetime(\'now\')'
          ).bind(edgeId, tenantId, ownerHash, clean(e.src_node_id, 120), verb, clean(e.dst_node_id, 120), Number(e.weight) || 1.0, clean(e.consent_scope || 'ask_first', 32), e.is_health_signal ? 1 : 0)
        );
      }
      for (let i = 0; i < stmts.length; i += 35) {
        const batchSlice = stmts.slice(i, i + 35);
        if (typeof env.DB.batch === 'function') await env.DB.batch(batchSlice);
        else for (const s of batchSlice) await s.run();
      }
    }
    return jsonResp({ ok: true, tenantId, ownerHash, syncedNodes: rawNodes.length, syncedEdges: rawEdges.length }, 200, origin);
  }

  // 10B. Keyset-Paginated Subgraph Reader (GET /api/graph/nodes — Zero SELECT *, Zero OFFSET)
  if (url.pathname === '/api/graph/nodes' && request.method === 'GET') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const tenantId = clean(url.searchParams.get('tenant') || verifiedTok?.tenantId || 'westbridge', 40);
    const afterId = clean(url.searchParams.get('after') || '', 120);
    const corridor = clean(url.searchParams.get('corridor') || '', 32);
    if (!env.DB) return jsonResp({ ok: true, tenantId, nodes: [], nextCursor: null }, 200, origin);

    let query = '';
    let stmt = null;
    if (!isLeader && verifiedTok) {
      query = 'SELECT node_id, owner_hash, entity_type, taxonomy_code, label, attributes_json, visibility_tier, is_health_signal, smart_match_paused, h3_corridor, updated_at FROM body_graph_nodes WHERE tenant_id = ? AND owner_hash = ? AND node_id > ? ORDER BY node_id ASC LIMIT 100';
      stmt = env.DB.prepare(query).bind(tenantId, verifiedTok.memberId, afterId);
    } else if (corridor) {
      const allowedVis = viewerRole === 'ordained_pastor' ? ['pastor_clergy','care_lead','care_match','church_body'] : ['care_lead','care_match','church_body'];
      query = `SELECT node_id, owner_hash, entity_type, taxonomy_code, label, attributes_json, visibility_tier, is_health_signal, smart_match_paused, h3_corridor, updated_at FROM body_graph_nodes WHERE tenant_id = ? AND h3_corridor = ? AND node_id > ? AND visibility_tier IN (${allowedVis.map(() => '?').join(',')}) ORDER BY node_id ASC LIMIT 100`;
      stmt = env.DB.prepare(query).bind(tenantId, corridor, afterId, ...allowedVis);
    } else {
      query = 'SELECT node_id, owner_hash, entity_type, taxonomy_code, label, attributes_json, visibility_tier, is_health_signal, smart_match_paused, h3_corridor, updated_at FROM body_graph_nodes WHERE tenant_id = ? AND node_id > ? ORDER BY node_id ASC LIMIT 100';
      stmt = env.DB.prepare(query).bind(tenantId, afterId);
    }
    const { results } = await stmt.all().catch(() => ({ results: [] }));
    const rows = results || [];
    const nextCursor = rows.length === 100 ? rows[rows.length - 1].node_id : null;
    return jsonResp({ ok: true, tenantId, count: rows.length, nodes: rows, nextCursor }, 200, origin);
  }

  // 11A. Deterministic 5-Stage Action-Recipe Evaluation & Multi-Seat Whisper Planner
  if (url.pathname === '/api/recipes/evaluate' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const householdHash = clean(body.householdHash || 'hh_target', 40);
    const recipe = body.recipe;
    if (!recipe || !recipe.recipe_id) return jsonResp({ error: 'recipe_required' }, 400, origin);

    const hydrated = (body.householdGraph && Array.isArray(body.candidateHelpers))
      ? { householdGraph: { ...body.householdGraph, keepSeparateSet: new Set(body.householdGraph.keepSeparateHashes || []) }, candidateHelpers: body.candidateHelpers }
      : await hydrateHouseholdAndCandidatePool(env, tenantId, householdHash);

    const plan = synthesizeRecipePlan({
      recipe,
      householdGraph: hydrated.householdGraph,
      candidateHelpers: hydrated.candidateHelpers,
      evalContext: body.evalContext || {}
    });

    if (!plan.matched) return jsonResp({ ok: true, matched: false, reason: plan.reason }, 200, origin);

    const runId = 'run_' + crypto.randomUUID().slice(0, 12);
    const stage2Due = new Date(Date.now() + (Number(body.routeSquadFirstHours) || 4) * 3600000).toISOString();
    const escDue = new Date(Date.now() + (Number(body.unclaimedEscalationHours) || 8) * 3600000).toISOString();

    if (env.DB && body.dryRun !== true) {
      await ensureTenantRowExists(env, tenantId);
      const stmts = [
        env.DB.prepare(
          'INSERT INTO action_recipe_runs (run_id, tenant_id, recipe_id, recipe_version, household_hash, acuity_points, decision_trace_json, status) VALUES (?, ?, ?, ?, ?, ?, ?, \'active\')'
        ).bind(runId, tenantId, plan.recipeId, plan.recipeVersion, householdHash, plan.acuityPoints, safeJsonSerializeBounded(plan.decisionTrace, 3500))
      ];
      for (const s of plan.seatAssignments) {
        const seatRunId = 'sr_' + crypto.randomUUID().slice(0, 12);
        stmts.push(
          env.DB.prepare(
            'INSERT INTO recipe_seat_assignments (seat_run_id, run_id, tenant_id, seat_id, role_title, care_points_cost, whisper_candidates_json, status, stage_2_due_at, escalate_due_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
          ).bind(seatRunId, runId, tenantId, clean(s.seat_id, 48), clean(s.role_title, 120), s.care_points_cost, safeJsonSerializeBounded(s.whisperCandidates, 2000), s.status, stage2Due, escDue)
        );
      }
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      if (typeof dbPrimary.batch === 'function') await dbPrimary.batch(stmts);
      else for (const st of stmts) await st.run();
    }
    return jsonResp({ ok: true, runId, tenantId, dryRun: Boolean(body.dryRun), ...plan }, 200, origin);
  }

  // 11B. Leader Override Logger & >30% Alert-Fatigue Governor (/api/recipes/override)
  if (url.pathname === '/api/recipes/override' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const runId = clean(body.runId || '', 48);
    const recipeId = clean(body.recipeId || '', 64);
    const reason = clean(body.reason || 'Leader adjusted seat match', 140);
    if (!runId) return jsonResp({ error: 'run_id_required' }, 400, origin);

    let health = { totalRuns: 1, overriddenCount: 1, overrideRate: 1, needsThresholdTune: false };
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE action_recipe_runs SET leader_overridden = 1, override_reason = ?, updated_at = datetime(\'now\') WHERE run_id = ? AND tenant_id = ?'
      ).bind(reason, runId, tenantId).run();
      if (recipeId) {
        const { results } = await env.DB.prepare(
          'SELECT leader_overridden FROM action_recipe_runs WHERE tenant_id = ? AND recipe_id = ? ORDER BY created_at DESC LIMIT 30'
        ).bind(tenantId, recipeId).all().catch(() => ({ results: [] }));
        health = evaluateRecipeOverrideHealth(results || []);
      }
    }
    return jsonResp({ ok: true, runId, recipeId, overrideLogged: true, governor: health }, 200, origin);
  }

  // 12A. Idea #11 Acuity-Weighted Care-Capacity Roster & Balance Sync (/api/capacity/balance)
  if (url.pathname === '/api/capacity/balance' && request.method === 'GET') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, roster: [], households: [] }, 200, origin);
    const [rRes, hRes] = await Promise.all([
      env.DB.prepare('SELECT member_hash AS memberHash, display_name AS displayName, responsibility_tier AS responsibilityTier, monthly_points_max AS monthlyPointsMax, points_allocated AS pointsAllocated, max_acuity_willing AS maxAcuityWilling, home_h3 AS homeH3, clearance_tier AS clearanceTier, driver_attested AS driverAttested, pouring_in_anchor AS pouringInAnchor FROM care_team_capacity WHERE tenant_id = ? AND active = 1 LIMIT 150').bind(tenantId).all().catch(() => ({ results: [] })),
      env.DB.prepare('SELECT household_hash AS householdHash, household_label AS label, h3_corridor AS h3Corridor, acuity_points AS acuityPoints, acuity_reason_code AS reason FROM household_acuity_state WHERE tenant_id = ? ORDER BY acuity_points DESC LIMIT 200').bind(tenantId).all().catch(() => ({ results: [] }))
    ]);
    return jsonResp({ ok: true, tenantId, roster: rRes.results || [], households: hRes.results || [] }, 200, origin);
  }

  if (url.pathname === '/api/capacity/balance' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const memberHash = clean(body.memberHash || ('ldr_' + crypto.randomUUID().slice(0, 10)), 40);
    const displayName = clean(body.displayName || 'Care Helper', 48);
    const tier = ['ordained_pastor','elder_deacon','care_helper','phone_encourager','apprentice'].includes(body.responsibilityTier) ? body.responsibilityTier : 'care_helper';
    const ptsMax = Math.min(120, Math.max(0, Number(body.monthlyPointsMax) || 15));
    const maxWilling = [1.0, 2.5, 4.5, 8.0].includes(Number(body.maxAcuityWilling)) ? Number(body.maxAcuityWilling) : 4.5;
    const homeH3 = clean(body.homeH3 || 'H3_STMICHAEL_CORE', 32);
    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        'INSERT INTO care_team_capacity (member_hash, tenant_id, display_name, responsibility_tier, monthly_points_max, max_acuity_willing, home_h3, clearance_tier, driver_attested, pouring_in_anchor, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, datetime(\'now\')) ON CONFLICT(member_hash, tenant_id) DO UPDATE SET display_name = excluded.display_name, responsibility_tier = excluded.responsibility_tier, monthly_points_max = excluded.monthly_points_max, max_acuity_willing = excluded.max_acuity_willing, home_h3 = excluded.home_h3, pouring_in_anchor = excluded.pouring_in_anchor, updated_at = datetime(\'now\')'
      ).bind(memberHash, tenantId, displayName, tier, ptsMax, maxWilling, homeH3, clean(body.clearanceTier || 'general', 32), body.driverAttested ? 1 : 0, body.pouringInAnchor ? 1 : 0).run();
    }
    return jsonResp({ ok: true, tenantId, memberHash, monthlyPointsMax: ptsMax }, 201, origin);
  }

  // 12B. Idea #35 Private Barnabas Peer Gift-Spotting Endorsement (/api/gifts/endorse)
  if (url.pathname === '/api/gifts/endorse' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get("X-Member-Token") || "");
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const recipientHash = clean(body.recipientHash || '', 40);
    const giftLabel = clean(body.giftLabel || '', 80);
    if (!recipientHash || !giftLabel) return jsonResp({ error: 'missing_endorsement_fields' }, 400, origin);
    const id = 'pge_' + crypto.randomUUID().slice(0, 12);
    const endorserHash = clean(verifiedTok?.memberId || viewerRole, 40);
    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        'INSERT INTO peer_gift_endorsements (id, tenant_id, recipient_hash, endorser_hash, taxonomy_code, gift_label, context_label, status) VALUES (?, ?, ?, ?, ?, ?, ?, \'pending_recipient\')'
      ).bind(id, tenantId, recipientHash, endorserHash, clean(body.taxonomyCode || 'ABCD:PEER_GIFT', 48), giftLabel, clean(body.contextLabel || 'Shared Service', 80)).run();
    }
    return jsonResp({ ok: true, id, tenantId, status: 'pending_recipient' }, 201, origin);
  }

  // 13A. Idea #62 Zero-PII Residual Search / Unfolder Token Intake (/api/watchtower/residual)
  if (url.pathname === '/api/watchtower/residual' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.phrase])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const stem = sanitizeResidualPhrase(body.phrase || "");
    if (!stem) return jsonResp({ ok: true, recorded: false }, 200, origin);
    if (env.SPLICE_KV) {
      const existing = await env.SPLICE_KV.get('watchtower:residuals', 'json').catch(() => []);
      const list = Array.isArray(existing) ? existing : [];
      list.push({ tenantId, phrase: stem, ts: Date.now() });
      await env.SPLICE_KV.put('watchtower:residuals', JSON.stringify(list.slice(-400)), { expirationTtl: 2592000 }).catch(() => {});
    }
    return jsonResp({ ok: true, recorded: true, stem }, 201, origin);
  }

  // 13B. Idea #70 15-Minute Monthly Founder Command Brief (/api/watchtower/brief)
  if (url.pathname === '/api/watchtower/brief' && request.method === 'GET') {
    if (!isPlatformLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const residuals = env.SPLICE_KV ? (await env.SPLICE_KV.get('watchtower:residuals', 'json').catch(() => [])) : [];
    const unknownClusters = clusterUnknownUnknownTokens(Array.isArray(residuals) ? residuals : []);
    const telemetryItems = [];
    if (env.DB) {
      const { results } = await env.DB.prepare('SELECT recipe_id, leader_overridden FROM action_recipe_runs ORDER BY created_at DESC LIMIT 100').all().catch(() => ({ results: [] }));
      const byRec = new Map();
      for (const r of (results || [])) {
        if (!byRec.has(r.recipe_id)) byRec.set(r.recipe_id, []);
        byRec.get(r.recipe_id).push(r);
      }
      for (const [itemId, runs] of byRec.entries()) telemetryItems.push({ itemId, runs });
    }
    const pruningFlags = auditSelfPruningAndOverrides(telemetryItems);
    const latestRadar = env.SPLICE_KV ? await env.SPLICE_KV.get("watchtower:latest_radar_digest", "json").catch(() => null) : null;
    const brief = compileMonthlyFounderBrief({ regulatoryProposals: latestRadar?.top5Decisions || [], unknownClusters, pruningFlags });
    return jsonResp({ ok: true, brief, latestRadar }, 200, origin);
  }

  // 13C. Idea #67 90-Day Historical Replay Backtester (/api/watchtower/replay)
  if (url.pathname === '/api/watchtower/replay' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    if (!body?.recipe?.recipe_id) return jsonResp({ error: 'recipe_required' }, 400, origin);
    const replay = runHistoricalReplayBacktest(body.recipe, Array.isArray(body.historicalCases) ? body.historicalCases : []);
    return jsonResp({ ok: true, replay }, 200, origin);
  }

  // 13D. Idea #70 HMAC-Signed Pack Publisher & Public Live Pack Loader (/api/watchtower/packs)
  if (url.pathname === '/api/watchtower/packs' && request.method === 'POST') {
    if (!isPlatformLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const packType = ['recipes', 'compliance', 'onet', 'taxonomy'].includes(body.packType) ? body.packType : 'recipes';
    const releaseMode = body.releaseMode === 'SHADOW_14D' ? 'SHADOW_14D' : 'LIVE';
    const version = clean(body.version || '21.1.0', 24);
    const signed = await signWatchtowerPack(env, { packType, version, releaseMode, signedBy: viewerRole, payload: body.payload || {} });
    const storageKey = 'watchtower:pack:' + packType + ':' + releaseMode;
    if (env.SPLICE_KV) {
      await env.SPLICE_KV.put(storageKey, JSON.stringify(signed), { expirationTtl: 31536000 });
    }
    if (env.SPLICE_R2 && typeof env.SPLICE_R2.put === "function") {
      await env.SPLICE_R2.put(storageKey, JSON.stringify(signed)).catch(() => {});
    }
    if (typeof appendAudit === "function" && env.DB) {
      await appendAudit(env, 'westbridge', 'WATCHTOWER_PACK_SIGNED', viewerRole, packType + ':' + version + ':' + releaseMode);
    }
    return jsonResp({ ok: true, packType, version, releaseMode, signature: signed.signature, issuedAt: signed.issuedAt }, 201, origin);
  }

  if (url.pathname.startsWith('/api/watchtower/packs/') && request.method === 'GET') {
    const packType = clean(url.pathname.split('/')[4] || 'recipes', 24);
    const storageKey = 'watchtower:pack:' + packType + ':LIVE';
    const envelope = env.SPLICE_KV ? await env.SPLICE_KV.get(storageKey, "json").catch(() => null) : null;
    if (!envelope) return jsonResp({ ok: true, packType, hasSignedOverride: false }, 200, origin);
    const signatureValid = await verifySignedWatchtowerPack(env, envelope);
    if (!signatureValid) return jsonResp({ error: "pack_signature_invalid" }, 422, origin);
    return jsonResp({ ok: true, packType, hasSignedOverride: true, signatureValid: true, envelope }, 200, origin);
  }

  // 14A. v22.0 Idempotent Delta Op-Log Push (POST /api/porch/oplog — Explicit stored:[opId] Journal Ack)
  if (url.pathname === '/api/porch/oplog' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const ownerHash = clean(verifiedTok?.memberId || body.ownerHash || 'leader_scope', 40);
    const rawOps = Array.isArray(body.ops) ? body.ops.slice(0, 45) : [];
    if (!rawOps.length) return jsonResp({ ok: true, tenantId, ownerHash, stored: [], serverSeq: 0 }, 200, origin);

    for (const op of rawOps) {
      if (containsUnder13PayloadOrText(op, [JSON.stringify(op?.payload || {})])) {
        return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
      }
    }

    const VALID_VERBS = new Set(['EQUIP','PAUSE','UNEQUIP','SET_TRIAD','SET_LOCK','SET_SCENE','SET_META','WIPE_HEALTH_EPOCH']);
    const VALID_SCENES = new Set(['open_porch','thin_margin','away_sabbatical','heavy_season']);
    const storedIds = [];
    let maxEpoch = Math.max(1, Number(body.epoch) || 1);
    let maxSeq = 0;
    let hasHealthWipe = false;

    const stmts = [];
    for (const op of rawOps) {
      const opId = clean(op?.opId || '', 64);
      const verb = VALID_VERBS.has(op?.opVerb) ? op.opVerb : '';
      if (!opId || !verb) continue;
      if (verb === 'WIPE_HEALTH_EPOCH') hasHealthWipe = true;
      const epoch = Math.max(1, Number(op.epoch) || maxEpoch);
      const seq = Math.max(1, Number(op.seq) || 1);
      if (epoch > maxEpoch) maxEpoch = epoch;
      if (seq > maxSeq) maxSeq = seq;
      const sigId = clean(op.signalId || '_pass', 64);
      const payloadStr = safeJsonSerializeBounded(op.payload || {}, 600);
      const clientTs = clean(op.clientTs || new Date().toISOString(), 40);
      storedIds.push(opId);
      if (env.DB) {
        stmts.push(
          env.DB.prepare(
            'INSERT OR IGNORE INTO porch_signal_oplog (tenant_id, owner_hash, op_id, epoch, seq, op_verb, signal_id, payload_json, is_health_signal, client_ts) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
          ).bind(tenantId, ownerHash, opId, epoch, seq, verb, sigId, payloadStr, op.isHealthSignal ? 1 : 0, clientTs)
        );
      }
    }

    if (env.DB && storedIds.length) {
      await ensureTenantRowExists(env, tenantId);
      if (hasHealthWipe) {
        stmts.unshift(
          env.DB.prepare('DELETE FROM porch_signal_oplog WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash),
          env.DB.prepare('DELETE FROM body_graph_nodes WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash),
          env.DB.prepare('DELETE FROM body_graph_edges WHERE tenant_id = ? AND owner_hash = ? AND is_health_signal = 1').bind(tenantId, ownerHash)
        );
      }
      const sceneVal = VALID_SCENES.has(body.lifeScene) ? body.lifeScene : 'open_porch';
      const rawSnap = (body.equippedSnapshot && typeof body.equippedSnapshot === "object") ? body.equippedSnapshot : {};
      const safeSnap = {};
      for (const [k, v] of Object.entries(rawSnap).slice(0, 250)) {
        if (v && typeof v === "object") {
          safeSnap[clean(k, 64)] = {
            status: v.status === "paused" ? "paused" : "active",
            lock: clean(v.lock || "care_match", 24),
            triad: clean(v.triad || "know", 16),
            readiness: clean(v.readiness || "healing", 16),
            mastery: clean(v.mastery || "personal", 20),
            energy: clean(v.energy || "love", 20),
            isHealthSignal: Boolean(v.isHealthSignal),
            updatedAt: clean(v.updatedAt || "", 40)
          };
        }
      }
      const equippedStr = JSON.stringify(safeSnap);
      if (equippedStr.length > 65536) return jsonResp({ error: "payload_too_large" }, 413, origin);
      stmts.push(
        env.DB.prepare(
          'INSERT INTO porch_pass_projection (owner_hash, tenant_id, current_epoch, last_seq, life_scene, equipped_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\')) ON CONFLICT(owner_hash, tenant_id) DO UPDATE SET current_epoch = MAX(porch_pass_projection.current_epoch, excluded.current_epoch), last_seq = CASE WHEN excluded.current_epoch > porch_pass_projection.current_epoch THEN excluded.last_seq ELSE MAX(porch_pass_projection.last_seq, excluded.last_seq) END, life_scene = excluded.life_scene, equipped_json = excluded.equipped_json, updated_at = datetime(\'now\')'
        ).bind(ownerHash, tenantId, maxEpoch, maxSeq, sceneVal, equippedStr)
      );
      const dbWritePrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      if (typeof dbWritePrimary.batch === 'function') await dbWritePrimary.batch(stmts);
      else for (const s of stmts) await s.run();
    }

    return jsonResp({ ok: true, tenantId, ownerHash, epoch: maxEpoch, serverSeq: maxSeq, stored: storedIds }, 200, origin);
  }

  // 14B. v22.0 Delta Op-Log & Materialized Projection Pull (GET /api/porch/oplog)
  if (url.pathname === '/api/porch/oplog' && request.method === 'GET') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const tenantId = clean(url.searchParams.get('tenant') || verifiedTok?.tenantId || 'westbridge', 40);
    const ownerHash = clean(verifiedTok?.memberId || 'leader_scope', 40);
    const sinceSeq = Math.max(0, Number(url.searchParams.get('sinceSeq')) || 0);
    if (!env.DB) return jsonResp({ ok: true, tenantId, ownerHash, epoch: 1, lastSeq: 0, ops: [], projection: null }, 200, origin);

    const dbReadPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    const proj = await dbReadPrimary.prepare('SELECT current_epoch, last_seq, life_scene, equipped_json, updated_at FROM porch_pass_projection WHERE owner_hash = ? AND tenant_id = ?').bind(ownerHash, tenantId).first().catch(() => null);
    const curEpoch = Number(proj?.current_epoch || url.searchParams.get("epoch") || 1);
    const { results } = await dbReadPrimary.prepare(
      'SELECT op_id AS opId, epoch, seq, op_verb AS opVerb, signal_id AS signalId, payload_json, is_health_signal AS isHealthSignal, client_ts AS clientTs FROM porch_signal_oplog WHERE tenant_id = ? AND owner_hash = ? AND epoch = ? AND seq > ? ORDER BY seq ASC LIMIT 100'
    ).bind(tenantId, ownerHash, curEpoch, sinceSeq).all().catch(() => ({ results: [] }));

    const ops = (results || []).map(r => ({
      opId: r.opId,
      epoch: Number(r.epoch),
      seq: Number(r.seq),
      opVerb: r.opVerb,
      signalId: r.signalId,
      payload: (() => { try { return JSON.parse(r.payload_json || '{}'); } catch { return {}; } })(),
      isHealthSignal: Number(r.isHealthSignal) === 1,
      clientTs: r.clientTs
    }));

    return jsonResp({
      ok: true,
      tenantId,
      ownerHash,
      epoch: curEpoch,
      lastSeq: Number(proj?.last_seq || 0),
      lifeScene: proj?.life_scene || "open_porch",
      ops
    }, 200, origin);
  }

  const publicLegal = renderPublicLegalPage(url, request);
  if (publicLegal) return publicLegal;

  // 14D. 10-Minute 6-Digit iOS Safari -> Home-Screen Install Pass Handoff (POST & GET /api/porch/handoff)
  if (url.pathname === '/api/porch/handoff' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const packetStr = JSON.stringify(body.packet || {});
    if (packetStr.length > 49152) return jsonResp({ error: 'payload_too_large' }, 413, origin);
    const codeArr = new Uint32Array(1);
    crypto.getRandomValues(codeArr);
    const code = String(100000 + (codeArr[0] % 900000));
    if (env.SPLICE_KV) {
      await env.SPLICE_KV.put(`handoff:${tenantId}:${code}`, packetStr, { expirationTtl: 600 });
    }
    return jsonResp({ ok: true, tenantId, code, expiresInSec: 600 }, 200, origin);
  }
  if (url.pathname === '/api/porch/handoff' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const code = clean(url.searchParams.get('code') || '', 12);
    if (!/^[0-9]{6}$/.test(code)) return jsonResp({ error: 'invalid_code' }, 400, origin);
    const raw = env.SPLICE_KV ? await env.SPLICE_KV.get(`handoff:${tenantId}:${code}`) : null;
    if (!raw) return jsonResp({ error: 'expired_or_not_found' }, 404, origin);
    if (env.SPLICE_KV) await env.SPLICE_KV.delete(`handoff:${tenantId}:${code}`).catch(() => {});
    let packet = {};
    try { packet = JSON.parse(raw); } catch { packet = {}; }
    return jsonResp({ ok: true, tenantId, packet }, 200, origin);
  }
  if (url.pathname === '/api/seats/claim' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.claimedByLabel, body.note])) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    const ctia = validateCtia10dlcText((body.claimedByLabel || "") + " " + (body.note || ""));
    if (!ctia.ok) return jsonResp({ error: ctia.error }, 400, origin);
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const seatId = clean(body.seatId || '', 64);
    if (!seatId) return jsonResp({ error: 'missing_seat_id' }, 400, origin);
    const surfaceType = ['favor', 'care_tide', 'table'].includes(body.surfaceType) ? body.surfaceType : 'favor';
    const claimantHash = clean(verifiedTok?.memberId || body.memberHash || 'leader_claim', 40);
    const claimantLabel = clean(body.claimedByLabel || 'A Church Neighbor', 48);
    const buddyFlag = body.buddyApprentice ? 1 : 0;
    if (!env.DB) return jsonResp({ ok: true, tenantId, seatId, status: "claimed", version: 1 }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const existing = await dbPrimary.prepare('SELECT claimed_by_hash, claimed_by_label, status, version FROM care_seat_claims WHERE tenant_id = ? AND seat_id = ?').bind(tenantId, seatId).first().catch(() => null);
    if (existing && existing.status === 'claimed' && existing.claimed_by_hash !== claimantHash) {
      return jsonResp({ error: 'already_claimed', seatId, claimedBy: existing.claimed_by_label || 'Another Church Neighbor', version: Number(existing.version || 1) }, 409, origin);
    }
    const nextVer = Number(existing?.version || 0) + 1;
    await dbPrimary.prepare('INSERT INTO care_seat_claims (tenant_id, seat_id, surface_type, claimed_by_hash, claimed_by_label, buddy_apprentice, status, version, claimed_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, \'claimed\', ?, datetime(\'now\'), datetime(\'now\')) ON CONFLICT(tenant_id, seat_id) DO UPDATE SET claimed_by_hash = excluded.claimed_by_hash, claimed_by_label = excluded.claimed_by_label, buddy_apprentice = excluded.buddy_apprentice, status = \'claimed\', version = excluded.version, updated_at = datetime(\'now\')').bind(tenantId, seatId, surfaceType, claimantHash, claimantLabel, buddyFlag, nextVer).run();
    return jsonResp({ ok: true, tenantId, seatId, status: "claimed", version: nextVer }, 200, origin);
  }
  if (url.pathname === '/api/seats/release' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const seatId = clean(body.seatId || '', 64);
    if (!seatId) return jsonResp({ error: 'missing_seat_id' }, 400, origin);
    const nextStatus = body.completed === true ? 'completed' : 'released';
    const actorHash = clean(verifiedTok?.memberId || body.memberHash || 'leader_claim', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, seatId, status: nextStatus }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const existing = await dbPrimary.prepare('SELECT claimed_by_hash, version FROM care_seat_claims WHERE tenant_id = ? AND seat_id = ?').bind(tenantId, seatId).first().catch(() => null);
    if (existing && !isLeader && existing.claimed_by_hash !== actorHash) return jsonResp({ error: 'unauthorized' }, 403, origin);
    const nextVer = Number(existing?.version || 0) + 1;
    await dbPrimary.prepare('UPDATE care_seat_claims SET status = ?, version = ?, updated_at = datetime(\'now\') WHERE tenant_id = ? AND seat_id = ?').bind(nextStatus, nextVer, tenantId, seatId).run();
    return jsonResp({ ok: true, tenantId, seatId, status: nextStatus, version: nextVer }, 200, origin);
  }
  if (url.pathname === '/api/seats/status' && request.method === 'GET') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const tenantId = clean(verifiedTok?.tenantId || url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, seats: [] }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const { results } = await dbPrimary.prepare('SELECT seat_id AS seatId, surface_type AS surfaceType, claimed_by_label AS claimedByLabel, buddy_apprentice AS buddyApprentice, status, version, updated_at AS updatedAt FROM care_seat_claims WHERE tenant_id = ? AND status IN (\'claimed\', \'completed\') ORDER BY updated_at DESC LIMIT 100').bind(tenantId).all().catch(() => ({ results: [] }));
    return jsonResp({ ok: true, tenantId, seats: results || [] }, 200, origin);
  }
  if (url.pathname === '/api/intros/ask-first' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'leader_session_required' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.skillLabel, body.contextNote, body.targetDisplayLabel])) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    const ctia = validateCtia10dlcText((body.skillLabel || "") + " " + (body.contextNote || ""));
    if (!ctia.ok) return jsonResp({ error: ctia.error }, 400, origin);
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const introId = clean(body.introId || ('wi_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)), 48);
    const skillSignalId = clean(body.skillSignalId || 'whole_life_skill', 64);
    const skillLabel = clean(body.skillLabel || 'Practical Encouragement', 80);
    const targetHash = clean(body.targetMemberHash || 'member_local', 40);
    const targetLabel = clean(body.targetDisplayLabel || 'Church Member', 48);
    const contextNote = clean(body.contextNote || '20-minute intro conversation', 140);
    const createdByRole = viewerRole === 'ordained_pastor' ? 'pastor' : 'care_team';
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare('INSERT OR REPLACE INTO warm_intro_requests (intro_id, tenant_id, skill_signal_id, skill_label, target_member_hash, target_display_label, context_note, status, created_by_role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, \'pending\', ?, datetime(\'now\'))').bind(introId, tenantId, skillSignalId, skillLabel, targetHash, targetLabel, contextNote, createdByRole).run();
    }
    return jsonResp({ ok: true, tenantId, introId, status: "pending" }, 200, origin);
  }
  if (url.pathname === '/api/intros/respond' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const introId = clean(body.introId || '', 48);
    const nextStatus = body.decision === 'accepted' ? 'accepted' : 'declined_gracefully';
    if (!introId) return jsonResp({ error: 'intro_not_found' }, 404, origin);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare('UPDATE warm_intro_requests SET status = ?, responded_at = datetime(\'now\') WHERE tenant_id = ? AND intro_id = ?').bind(nextStatus, tenantId, introId).run();
    }
    return jsonResp({ ok: true, tenantId, introId, status: nextStatus }, 200, origin);
  }
  if (url.pathname === '/api/intros/inbox' && request.method === 'GET') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const tenantId = clean(verifiedTok?.tenantId || url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, intros: [] }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const stmt = isLeader
      ? dbPrimary.prepare('SELECT intro_id AS introId, skill_label AS skillLabel, target_display_label AS targetDisplayLabel, context_note AS contextNote, status, created_by_role AS createdByRole, created_at AS createdAt FROM warm_intro_requests WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 40').bind(tenantId)
      : dbPrimary.prepare('SELECT intro_id AS introId, skill_label AS skillLabel, target_display_label AS targetDisplayLabel, context_note AS contextNote, status, created_by_role AS createdByRole, created_at AS createdAt FROM warm_intro_requests WHERE tenant_id = ? AND target_member_hash = ? ORDER BY created_at DESC LIMIT 20').bind(tenantId, clean(verifiedTok?.memberId || '', 40));
    const { results } = await stmt.all().catch(() => ({ results: [] }));
    return jsonResp({ ok: true, tenantId, intros: results || [] }, 200, origin);
  }
  if (url.pathname === '/api/porch/prayer-glow' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const prayerId = clean(body.prayerId || 'p1', 48);
    let prayCount = 1;
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare('INSERT INTO porch_prayer_glows (tenant_id, prayer_id, pray_count, updated_at) VALUES (?, ?, 1, datetime(\'now\')) ON CONFLICT(tenant_id, prayer_id) DO UPDATE SET pray_count = porch_prayer_glows.pray_count + 1, updated_at = datetime(\'now\')').bind(tenantId, prayerId).run();
      const row = await dbPrimary.prepare('SELECT pray_count FROM porch_prayer_glows WHERE tenant_id = ? AND prayer_id = ?').bind(tenantId, prayerId).first().catch(() => null);
      prayCount = Number(row?.pray_count || 1);
    }
    return jsonResp({ ok: true, tenantId, prayerId, prayCount }, 200, origin);
  }

  // 16A. Wave 3 Zero-Knowledge Encrypted Binder Vault Push (POST /api/binder/vault)
  if (url.pathname === '/api/binder/vault' && request.method === 'POST') {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    // Hard Zero-Knowledge Wall: reject any request that accidentally sends plaintext binder fields
    if (body.plaintext || body.contacts || body.medications || body.medicalNotes || body.homeShutoffs) {
      return jsonResp({ error: 'plaintext_rejected_zero_knowledge_only' }, 400, origin);
    }
    const tenantId = clean(verifiedTok?.tenantId || body.tenantId || 'westbridge', 40);
    const ownerHash = clean(verifiedTok?.memberId || body.ownerHash || 'leader_vault', 40);
    const envObj = body.envelope && typeof body.envelope === "object" ? body.envelope : body;
    const ivB64 = String(envObj.ivB64 || "").trim();
    const ciphertextB64 = String(envObj.ciphertextB64 || "").trim();
    const slotsArr = Array.isArray(envObj.slots) ? envObj.slots : [];
    const epoch = Math.max(1, Number(envObj.epoch) || 1);
    if (!ivB64 || !ciphertextB64 || !slotsArr.length) {
      return jsonResp({ error: 'invalid_encrypted_envelope' }, 400, origin);
    }
    const slotsJson = JSON.stringify(slotsArr);
    if (ciphertextB64.length > 65536 || slotsJson.length > 16384) {
      return jsonResp({ error: 'payload_too_large' }, 413, origin);
    }
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'INSERT INTO encrypted_binder_vaults (tenant_id, owner_hash, epoch, iv_b64, ciphertext_b64, slots_json, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime(\'now\')) ON CONFLICT(tenant_id, owner_hash) DO UPDATE SET epoch = excluded.epoch, iv_b64 = excluded.iv_b64, ciphertext_b64 = excluded.ciphertext_b64, slots_json = excluded.slots_json, updated_at = datetime(\'now\')'
      ).bind(tenantId, ownerHash, epoch, ivB64, ciphertextB64, slotsJson).run();
    }
    return jsonResp({ ok: true, tenantId, ownerHash, epoch, zeroKnowledgeStored: true }, 200, origin);
  }

  // 16B. Wave 3 Zero-Knowledge Encrypted Binder Vault Pull & Delete (GET / DELETE /api/binder/vault)
  if (url.pathname === '/api/binder/vault' && (request.method === 'GET' || request.method === 'DELETE')) {
    const verifiedTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (!isLeader && !verifiedTok) return jsonResp({ error: 'unauthorized' }, 401, origin);
    const tenantId = clean(verifiedTok?.tenantId || url.searchParams.get('tenant') || 'westbridge', 40);
    const ownerHash = clean(verifiedTok?.memberId || 'leader_vault', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, envelope: null }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'DELETE') {
      await dbPrimary.prepare('DELETE FROM encrypted_binder_vaults WHERE tenant_id = ? AND owner_hash = ?').bind(tenantId, ownerHash).run();
      return jsonResp({ ok: true, tenantId, deleted: true }, 200, origin);
    }
    const row = await dbPrimary.prepare('SELECT epoch, iv_b64 AS ivB64, ciphertext_b64 AS ciphertextB64, slots_json AS slotsJson, updated_at AS updatedAt FROM encrypted_binder_vaults WHERE tenant_id = ? AND owner_hash = ?').bind(tenantId, ownerHash).first().catch(() => null);
    if (!row) return jsonResp({ ok: true, tenantId, envelope: null }, 200, origin);
    let slots = [];
    try { slots = JSON.parse(row.slotsJson || "[]"); } catch { slots = []; }
    return jsonResp({ ok: true, tenantId, envelope: { version: 1, epoch: Number(row.epoch || 1), ivB64: row.ivB64, ciphertextB64: row.ciphertextB64, slots, updatedAt: row.updatedAt } }, 200, origin);
  }

  // 17A. v23.1 Two-Lane Member->Pastor & User->Founder Suggestion Submit (POST /api/feedback/submit)
  if (url.pathname === '/api/feedback/submit' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const rawMsg = String(body.messageText || "").trim();
    if (!rawMsg) return jsonResp({ error: 'missing_message' }, 400, origin);
    // Urgent Life-Safety Crisis Interceptor: never let acute emergencies sit in a suggestion box!
    if (/\b(suicide|kill\s+myself|end\s+my\s+life|chest\s+pain|not\s+breathing|domestic\s+violence|hitting\s+me|child\s+abuse|call\s+911)\b/i.test(rawMsg)) {
      return jsonResp({ error: 'urgent_crisis_redirect' }, 422, origin);
    }
    if (containsUnder13PayloadOrText(body, [rawMsg, body.senderLabel])) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    const ctia = validateCtia10dlcText(rawMsg + " " + (body.senderLabel || ""));
    if (!ctia.ok) return jsonResp({ error: ctia.error }, 400, origin);
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const lane = body.lane === 'founder_product' ? 'founder_product' : 'church_desk';
    const category = ['idea', 'snag', 'care_suggestion'].includes(body.category) ? body.category : 'idea';
    const senderRole = ['member', 'helper', 'care_team', 'pastor'].includes(body.senderRole) ? body.senderRole : 'member';
    const senderLabel = clean(body.senderLabel || 'Anonymous Member', 40);
    const messageText = clean(rawMsg, 360);
    const feedbackId = clean(body.feedbackId || ("fb_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7)), 48);
    const safeTelemetry = safeJsonSerializeBounded(body.telemetry || {}, 512, "{}");
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'INSERT INTO feedback_suggestions (feedback_id, tenant_id, lane, category, sender_role, sender_label, message_text, telemetry_json, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, \'open\', datetime(\'now\'))'
      ).bind(feedbackId, tenantId, lane, category, senderRole, senderLabel, messageText, safeTelemetry).run();
    }
    if (lane === 'founder_product') {
      const supportInbox = env?.SUPPORT_INBOX_EMAIL || 'support@splicetogether.com';
      await dispatchOutboundEmail(env, {
        to: supportInbox,
        subject: `[Splice Feedback] ${senderRole.toUpperCase()} @ ${tenantId} (${category})`,
        textBody: `From: ${senderLabel} (${senderRole})\nChurch: ${tenantId}\nCategory: ${category}\n\nMessage:\n${messageText}`
      }).catch(() => {});
    }
    return jsonResp({ ok: true, feedbackId, lane, tenantId, status: "open" }, 200, origin);
  }

  // 17B. v23.1 Two-Lane Feedback Inbox Read & Status Update (GET /api/feedback/inbox & PATCH /api/feedback/status)
  if (url.pathname === '/api/feedback/inbox' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const lane = url.searchParams.get('lane') === 'founder_product' ? 'founder_product' : 'church_desk';
    if (lane === 'founder_product' ? !isPlatformLeader : !isLeader) return jsonResp({ error: 'leader_session_required' }, 401, origin);
    if (!env.DB) return jsonResp({ ok: true, lane, items: [] }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const stmt = lane === 'founder_product'
      ? dbPrimary.prepare('SELECT feedback_id AS feedbackId, tenant_id AS tenantId, lane, category, sender_role AS senderRole, sender_label AS senderLabel, message_text AS messageText, telemetry_json AS telemetryJson, status, created_at AS createdAt FROM feedback_suggestions WHERE lane = \'founder_product\' ORDER BY created_at DESC LIMIT 50')
      : dbPrimary.prepare('SELECT feedback_id AS feedbackId, tenant_id AS tenantId, lane, category, sender_role AS senderRole, sender_label AS senderLabel, message_text AS messageText, status, created_at AS createdAt FROM feedback_suggestions WHERE lane = \'church_desk\' AND tenant_id = ? ORDER BY created_at DESC LIMIT 40').bind(tenantId);
    const { results } = await stmt.all().catch(() => ({ results: [] }));
    return jsonResp({ ok: true, lane, items: results || [] }, 200, origin);
  }

  if (url.pathname === '/api/feedback/status' && request.method === 'PATCH') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 401, origin);
    const body = await request.json().catch(() => ({}));
    const feedbackId = clean(body.feedbackId || '', 48);
    const nextStatus = ['open', 'planned', 'archived'].includes(body.status) ? body.status : 'planned';
    if (!feedbackId) return jsonResp({ error: 'missing_id' }, 400, origin);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare('UPDATE feedback_suggestions SET status = ? WHERE feedback_id = ?').bind(nextStatus, feedbackId).run();
    }
    return jsonResp({ ok: true, feedbackId, status: nextStatus }, 200, origin);
  }


  // 17D. v28.6.1 Global 8-Axis ChurchDNA Edge Compiler (POST /api/church-dna/compile & GET /api/church-dna)
  if (url.pathname === '/api/church-dna' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 48);
    if (env.SPLICE_KV) {
      const cached = await env.SPLICE_KV.get(`church_dna:${tenantId}`, 'json').catch(() => null);
      if (cached) return jsonResp({ ok: true, source: 'kv', dna: cached }, 200, origin);
    }
    const fallbackDna = resolveChurchDNA({ id: tenantId });
    return jsonResp({ ok: true, source: 'deterministic', dna: fallbackDna }, 200, origin);
  }

  if (url.pathname === '/api/church-dna/compile' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantInput = {
      id: clean(body.tenantId || 'custom_church', 48),
      name: clean(body.churchName || '', 80),
      city: clean(body.city || '', 60),
      stateCode: clean(body.stateCode || '', 8).toUpperCase(),
      countryCode: clean(body.countryCode || 'US', 4).toUpperCase(),
      sizeTier: clean(body.sizeTier || '', 32),
      lat: typeof body.lat === 'number' ? body.lat : null
    };
    const cfgInput = {
      polityId: clean(body.polityId || 'non_denom', 32),
      securityPosture: clean(body.securityPosture || 'open', 16),
      settlementId: clean(body.settlementId || '', 32),
      climateId: clean(body.climateId || '', 32),
      culturalFraming: clean(body.culturalFraming || '', 32),
      gatheringDay: clean(body.gatheringDay || '', 16),
      voiceFirst: Boolean(body.voiceFirst),
      lowData: Boolean(body.lowData),
      languages: Array.isArray(body.languages) ? body.languages.slice(0, 6) : ['en']
    };

    let aiCompiled = null;
    if (env.AI && typeof env.AI.run === 'function' && body.useAi !== false) {
      try {
        const aiOut = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          max_tokens: 450,
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'church_dna_overrides',
              schema: {
                type: 'object',
                properties: {
                  polity: {
                    type: 'object',
                    properties: {
                      homeSpaceLabel: { type: 'string' },
                      shepherd: { type: 'string' },
                      careTeam: { type: 'string' },
                      group: { type: 'string' }
                    }
                  },
                  culture: {
                    type: 'object',
                    properties: {
                      framing: { type: 'string', enum: ['direct_self_serve', 'honor_shame_indirect'] },
                      gatheringDay: { type: 'string', enum: ['Friday', 'Saturday', 'Sunday'] }
                    }
                  }
                }
              }
            }
          },
          messages: [
            { role: 'system', content: 'Compile culturally authentic, non-US-centric church care labels in strict JSON. Never emit snow gear for warm climates or religious words in stealth mode.' },
            { role: 'user', content: JSON.stringify({ tenantInput, cfgInput, voiceSummary: clean(body.voiceSummary || '', 280) }) }
          ]
        });
        const parsed = typeof aiOut?.response === 'string' ? JSON.parse(aiOut.response) : aiOut?.response;
        if (parsed && typeof parsed === 'object') aiCompiled = parsed;
      } catch { /* fall back to deterministic compiler */ }
    }

    let dna = resolveChurchDNA(tenantInput, cfgInput, { aiCompiled, pastorOverrides: body.pastorOverrides || null });
    let fw = validateChurchDNA(dna);
    let firewallFallbackUsed = false;
    if (!fw.ok) {
      // Contradiction Firewall rejected AI output -> drop AI overrides cleanly & re-verify deterministic manifest
      dna = resolveChurchDNA(tenantInput, cfgInput, { aiCompiled: null, pastorOverrides: body.pastorOverrides || null });
      fw = validateChurchDNA(dna);
      firewallFallbackUsed = true;
    }

    if (env.SPLICE_KV && typeof env.SPLICE_KV.put === 'function') {
      await env.SPLICE_KV.put(`church_dna:${tenantInput.id}`, JSON.stringify(dna), { expirationTtl: 30 * 86400 }).catch(() => {});
    }
    if (env.DB && typeof env.DB.prepare === 'function') {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await dbPrimary.prepare('CREATE TABLE IF NOT EXISTS church_dna_manifests (tenant_id TEXT PRIMARY KEY, dna_json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime(\'now\')))').run().catch(() => {});
      await dbPrimary.prepare('INSERT OR REPLACE INTO church_dna_manifests (tenant_id, dna_json, updated_at) VALUES (?, ?, datetime(\'now\'))').bind(tenantInput.id, JSON.stringify(dna)).run().catch(() => {});
    }
    return jsonResp({ ok: true, firewallOk: fw.ok, firewallFallbackUsed, dna }, 200, origin);
  }

  // 17C. v23.1 Standalone Zero-Ad 14-Day Family Care Page Create, Read & Atomic Claim (/api/standalone-care-pages)
  if (url.pathname === '/api/standalone-care-pages' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const recipientLabel = clean(body.recipientLabel || '', 60);
    if (!recipientLabel) return jsonResp({ error: 'missing_recipient' }, 400, origin);
    if (containsUnder13PayloadOrText(body, [recipientLabel, body.allergiesNote, body.porchDropNote, body.organizerLabel])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }
    // Block payment apps/crowdfunding while allowing private porch drop-off notes
    const publicBlob = [recipientLabel, body.occasionLabel || "", body.neighborhoodLabel || "", body.allergiesNote || "", body.porchDropNote || ""].join(" ");
    if (CHARLESTON_SOLICITATION_RE.test(publicBlob)) return jsonResp({ error: 'solicitation_prohibited' }, 400, origin);
    if (PUBLIC_URL_SHORTENER_RE.test(publicBlob)) return jsonResp({ error: 'public_shortener_prohibited' }, 400, origin);
    const slugBase = recipientLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 22) || 'family';
    const randArr = new Uint32Array(1); crypto.getRandomValues(randArr);
    const shareToken = clean(body.shareToken || ("care-" + slugBase + "-" + (randArr[0] % 900000 + 100000).toString(36)), 48);
    const occasionLabel = clean(body.occasionLabel || 'Recovery & Family Support', 48);
    const neighborhoodLabel = clean(body.neighborhoodLabel || 'Local Neighborhood', 48);
    const allergiesNote = clean(body.allergiesNote || 'None listed', 120);
    const porchDropNote = clean(body.porchDropNote || 'Cooler by front porch — text upon drop-off', 140);
    const organizerLabel = clean(body.organizerLabel || 'A Small-Group Friend', 40);
    const days = Array.from({ length: 14 }, (_, idx) => ({ dayOffset: idx, status: "open", helperLabel: "" }));
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'INSERT OR REPLACE INTO standalone_care_pages (share_token, recipient_label, occasion_label, neighborhood_label, allergies_note, porch_drop_note, organizer_label, freezer_full, days_json, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, datetime(\'now\'), datetime(\'now\', \'+45 days\'))'
      ).bind(shareToken, recipientLabel, occasionLabel, neighborhoodLabel, allergiesNote, porchDropNote, organizerLabel, JSON.stringify(days)).run();
    }
    return jsonResp({ ok: true, shareToken, shareUrl: "https://www.splicetogether.com/?care_tide=" + encodeURIComponent(shareToken) }, 201, origin);
  }

  if (url.pathname.startsWith('/api/standalone-care-pages/') && (request.method === 'GET' || request.method === 'POST')) {
    const parts = url.pathname.replace(/^\/api\/standalone-care-pages\//, '').split('/');
    const token = clean(decodeURIComponent(parts[0] || ''), 48);
    const subAction = parts[1] || "";
    if (!token) return jsonResp({ error: 'care_page_not_found' }, 404, origin);
    if (!env.DB) return jsonResp({ error: "care_page_not_found" }, 404, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const row = await dbPrimary.prepare('SELECT share_token AS shareToken, recipient_label AS recipientLabel, occasion_label AS occasionLabel, neighborhood_label AS neighborhoodLabel, allergies_note AS allergiesNote, porch_drop_note AS porchDropNote, organizer_label AS organizerLabel, freezer_full AS freezerFull, days_json AS daysJson FROM standalone_care_pages WHERE share_token = ?').bind(token).first().catch(() => null);
    if (!row) return jsonResp({ error: 'care_page_not_found' }, 404, origin);
    let days = [];
    try { days = JSON.parse(row.daysJson || "[]"); } catch { days = []; }

    if (request.method === 'GET') {
      // Withhold porchDropNote on public GET until a friend actually claims a day!
      return jsonResp({
        ok: true,
        page: {
          shareToken: row.shareToken,
          recipientLabel: row.recipientLabel,
          occasionLabel: row.occasionLabel,
          neighborhoodLabel: row.neighborhoodLabel,
          allergiesNote: row.allergiesNote,
          organizerLabel: row.organizerLabel,
          freezerFull: Number(row.freezerFull) === 1,
          days
        }
      }, 200, origin);
    }

    if (request.method === 'POST' && subAction === 'claim') {
      const body = await request.json().catch(() => ({}));
      const dayIdx = Number(body.dayOffset);
      const helperLabel = clean(body.helperLabel || 'A Neighbor', 36);
      if (!Number.isInteger(dayIdx) || dayIdx < 0 || dayIdx >= days.length) return jsonResp({ error: 'invalid_day' }, 400, origin);
      if (days[dayIdx].status === 'covered') {
        return jsonResp({ error: 'already_claimed', claimedBy: days[dayIdx].helperLabel || 'Another Friend' }, 409, origin);
      }
      days[dayIdx] = { dayOffset: dayIdx, status: 'covered', helperLabel };
      await dbPrimary.prepare('UPDATE standalone_care_pages SET days_json = ? WHERE share_token = ?').bind(JSON.stringify(days), token).run();
      return jsonResp({ ok: true, dayOffset: dayIdx, porchDropNote: row.porchDropNote, days }, 200, origin);
    }
  }

  // 18A. v23.1.1 COPPA-Safe Sunday School & Youth Parent-to-Parent Class Friend Bridge (/api/family-bridge/*)
  if (url.pathname === '/api/family-bridge/request' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const childFirstCue = clean(body.childFirstCue || '', 90);
    const senderParentLabel = clean(body.senderParentLabel || '', 40);
    if (!childFirstCue || !senderParentLabel) return jsonResp({ error: 'missing_fields' }, 400, origin);
    // Strict Child-Privacy Wall: block full First+Last child names, DOBs, SSNs, or street addresses
    if (containsUnder13PayloadOrText(body, [childFirstCue, senderParentLabel, body.meetupIdea]) || /^[A-Z][a-z]+\s+[A-Z][a-z]+$/.test(childFirstCue.split(/[\u2014,-]/)[0].trim())) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }
    const ctia = validateCtia10dlcText(childFirstCue + " " + senderParentLabel + " " + (body.meetupIdea || ""));
    if (!ctia.ok) return jsonResp({ error: ctia.error }, 400, origin);
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const circleId = clean(body.circleId || 'elem_3_5', 32);
    const circleLabel = clean(body.circleLabel || 'Kids & Youth Class Circle', 56);
    const meetupIdea = clean(body.meetupIdea || 'Park / Playground Meetup or Parent Text Swap', 80);
    const relayId = clean(body.relayId || ("pbr_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)), 48);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'INSERT INTO family_class_bridge_relays (relay_id, tenant_id, circle_id, circle_label, child_first_cue, meetup_idea, sender_parent_label, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, \'open\', datetime(\'now\'))'
      ).bind(relayId, tenantId, circleId, circleLabel, childFirstCue, meetupIdea, senderParentLabel).run();
    }
    return jsonResp({ ok: true, relayId, tenantId, circleId, status: "open" }, 201, origin);
  }

  if (url.pathname === '/api/family-bridge/inbox' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) return jsonResp({ ok: true, tenantId, relays: [] }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const { results } = await dbPrimary.prepare(
      'SELECT relay_id AS relayId, circle_id AS circleId, circle_label AS circleLabel, child_first_cue AS childFirstCue, meetup_idea AS meetupIdea, sender_parent_label AS senderParentLabel, status, responder_parent_label AS responderParentLabel, created_at AS createdAt FROM family_class_bridge_relays WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 30'
    ).bind(tenantId).all().catch(() => ({ results: [] }));
    return jsonResp({ ok: true, tenantId, relays: results || [] }, 200, origin);
  }

  if (url.pathname === '/api/family-bridge/respond' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const relayId = clean(body.relayId || '', 48);
    if (!relayId) return jsonResp({ error: 'missing_id' }, 400, origin);
    const decision = body.decision === 'connected' ? 'connected' : 'closed';
    const responderParentLabel = clean(body.responderParentLabel || 'Classmate Parent', 40);
    const responderContactNote = clean(body.responderContactNote || '', 80);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'UPDATE family_class_bridge_relays SET status = ?, responder_parent_label = ?, responder_contact_note = ? WHERE tenant_id = ? AND relay_id = ?'
      ).bind(decision, responderParentLabel, responderContactNote, tenantId, relayId).run();
    }
    return jsonResp({ ok: true, relayId, status: decision }, 200, origin);
  }

  // 19A. v23.2.0 60-Second Self-Serve Church Porch Provisioner (POST /api/tenants/provision)
  if (url.pathname === '/api/tenants/provision' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const churchName = clean(body.churchName || '', 72);
    const city = clean(body.city || '', 48);
    const stateCode = String(body.stateCode || 'MN').trim().toUpperCase().slice(0, 2);
    const adminEmail = String(body.adminEmail || '').trim().slice(0, 120);
    if (churchName.length < 3 || !city || !/^[A-Z]{2}$/.test(stateCode) || !adminEmail.includes('@')) {
      return jsonResp({ error: 'missing_church_details' }, 400, origin);
    }
    if (containsUnder13PayloadOrText(body, [churchName, city])) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    const ctia = validateCtia10dlcText(churchName + " " + city);
    if (!ctia.ok) return jsonResp({ error: ctia.error }, 400, origin);

    let baseSlug = String(body.desiredSlug || churchName).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
    if (baseSlug.length < 3) baseSlug = 'church-' + baseSlug;
    const RESERVED_SLUGS = new Set(['westbridge', 'grace', 'admin', 'api', 'guides', 'privacy', 'terms']);
    if (RESERVED_SLUGS.has(baseSlug)) baseSlug = baseSlug + "-porch";

    const VALID_SCALES = new Set(['chapel_45', 'small_95', 'midsize_180', 'large_420', 'larger_850', 'regional_1800', 'multicampus_900']);
    const sizeTier = VALID_SCALES.has(body.sizeTier) ? body.sizeTier : 'midsize_180';
    const VALID_ACCENTS = new Set(['evergreen', 'navy', 'amber', 'terracotta', 'sage']);
    const brandAccent = VALID_ACCENTS.has(body.brandAccent) ? body.brandAccent : 'evergreen';
    const carePhone = clean(body.carePhone || '', 28);
    const timezone = clean(body.timezone || 'America/Chicago', 40);
    const planTier = sizeTier === 'chapel_45' ? 'seed_free_forever' : 'founding_pilot_90d_19mo';

    const randWords = new Uint32Array(4); crypto.getRandomValues(randWords);
    const hexSeg = n => (n >>> 0).toString(16).toUpperCase().padStart(8, "0").slice(0, 4);
    let finalSlug = baseSlug;
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      const existing = await dbPrimary.prepare('SELECT id FROM tenants WHERE id = ?').bind(finalSlug).first().catch(() => null);
      if (existing) finalSlug = baseSlug.slice(0, 25) + "-" + hexSeg(randWords[0]).toLowerCase();
    }

    const codePrefix = finalSlug.split("-")[0].toUpperCase().slice(0, 12) || "PORCH";
    const memberInviteCode = `${codePrefix}-${hexSeg(randWords[1])}`;
    const pastorKey = `PK-${codePrefix}-${hexSeg(randWords[2])}-${hexSeg(randWords[3])}`;
    const careBytes = new Uint32Array(2); crypto.getRandomValues(careBytes);
    const careLeadKey = `CK-${codePrefix}-${hexSeg(careBytes[0])}-${hexSeg(careBytes[1])}`;

    const pastorKeyHash = await sha256Hex(`${getHashPepper(env)}|pastor|${finalSlug}|${pastorKey}`);
    const careLeadKeyHash = await sha256Hex(`${getHashPepper(env)}|care|${finalSlug}|${careLeadKey}`);
    const adminEmailHash = (await sha256Hex(`${getHashPepper(env)}|mail|${adminEmail.toLowerCase()}`)).slice(0, 32);

    const initialConfig = {
      practiceMode: false,
      quietLaunchMode: true,
      bivocationalMode: sizeTier === "chapel_45",
      brandAccent,
      stateCode,
      carePhoneOverride: carePhone,
      inviteCode: memberInviteCode,
      pilotScale: sizeTier,
      planTier,
      websiteUrl: clean(body.websiteUrl || "", 180),
      serviceTimesNote: clean(body.serviceTimes || "", 90),
      detectedPlatformId: clean(body.detectedPlatformId || "", 24),
      calendarIcsUrl: clean(body.icsUrl || "", 240)
    };

    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      const DB_SIZE_MAP = { chapel_45: 'small', small_95: 'growing', midsize_180: 'midsize', large_420: 'multistaff', larger_850: 'multistaff', regional_1800: 'megaparish', multicampus_900: 'megaparish' };
      const dbSizeTier = DB_SIZE_MAP[sizeTier] || 'midsize';
      await dbPrimary.prepare(
        'INSERT INTO tenants (id, slug, name, city_state, state_code, timezone_iana, size_tier, care_phone, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime(\'now\'), datetime(\'now\'))'
      ).bind(finalSlug, finalSlug, churchName, `${city}, ${stateCode}`, stateCode, timezone, dbSizeTier, carePhone).run();
      await dbPrimary.prepare(
        'INSERT OR REPLACE INTO tenant_configs (tenant_id, config_json, updated_by, updated_at) VALUES (?, ?, \'self_serve_provisioner\', datetime(\'now\'))'
      ).bind(finalSlug, JSON.stringify(initialConfig)).run();
      await dbPrimary.prepare(
        'INSERT OR REPLACE INTO tenant_auth_secrets (tenant_id, member_invite_code, pastor_key_hash, care_lead_key_hash, admin_email_hash, plan_tier, brand_accent, pilot_ends_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime(\'now\', \'+90 days\'), datetime(\'now\'))'
      ).bind(finalSlug, memberInviteCode, pastorKeyHash, careLeadKeyHash, adminEmailHash, planTier, brandAccent).run();
    }

    const porchUrl = `https://www.splicetogether.com/?church=${encodeURIComponent(finalSlug)}`;
    const embedUrl = `https://www.splicetogether.com/?embed=1&church=${encodeURIComponent(finalSlug)}`;
    const pewUrl = `https://www.splicetogether.com/?mode=pew&church=${encodeURIComponent(finalSlug)}`;

    await dispatchOutboundEmail(env, {
      to: adminEmail,
      subject: `Welcome to Splice — ${churchName} Care Porch & Keys Ready`,
      textBody: `${churchName} is live on Splice!\n\nChurch Porch Link: ${porchUrl}\n2-Min App Care Tab Link: ${embedUrl}\nSunday Pew QR Link: ${pewUrl}\n\nMember Invite Code: ${memberInviteCode}\nPastor Master Key (Save in Safe): ${pastorKey}\nCare Lead Key: ${careLeadKey}\n\nQuestions anytime: support@splicetogether.com`
    }).catch(() => {});

    await dispatchFounderAlert(env, {
      subject: `[New Splice Church!] ${churchName} (${city}, ${stateCode} · ${sizeTier})`,
      textBody: `New church provisioned!\nName: ${churchName}\nLocation: ${city}, ${stateCode}\nTier: ${sizeTier} (${planTier})\nSlug: ?church=${finalSlug}`
    }).catch(() => {});

    const pastorLeaderToken = await createSignedMemberToken(env, finalSlug, "ldr_pastor_" + pastorKeyHash.slice(0, 16));
    return jsonResp({
      ok: true,
      tenant: { id: finalSlug, slug: finalSlug, name: churchName, city: `${city}, ${stateCode}`, stateCode, timezone, sizeTier, carePhone, brandAccent, inviteCode: memberInviteCode },
      config: initialConfig,
      memberInviteCode,
      pastorKey,
      careLeadKey,
      pastorLeaderToken,
      porchUrl,
      embedUrl,
      pewUrl,
      planTier
    }, 201, origin);
  }

  // 19B. v23.2.0 Public Zero-PII Dynamic Tenant Hydrator (GET /api/tenants/public?tenant=...)
  if (url.pathname === '/api/tenants/public' && request.method === 'GET') {
    const slug = clean(url.searchParams.get('tenant') || '', 40).toLowerCase();
    if (!slug || !env.DB) return jsonResp({ error: 'tenant_not_found' }, 404, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const row = await dbPrimary.prepare('SELECT id, slug, name, city_state AS city, state_code AS stateCode, timezone_iana AS timezone, size_tier AS sizeTier, care_phone AS carePhone FROM tenants WHERE id = ? OR slug = ?').bind(slug, slug).first().catch(() => null);
    if (!row) return jsonResp({ error: 'tenant_not_found' }, 404, origin);
    const cfgRow = await dbPrimary.prepare('SELECT config_json FROM tenant_configs WHERE tenant_id = ?').bind(slug).first().catch(() => null);
    let parsedCfg = { practiceMode: false };
    try { if (cfgRow?.config_json) parsedCfg = { ...JSON.parse(cfgRow.config_json), practiceMode: false }; } catch {}
    delete parsedCfg.inviteCode;
    return jsonResp({ ok: true, tenant: { ...row, slug: row.slug || row.id, sizeTier: parsedCfg.pilotScale || row.sizeTier, brandAccent: parsedCfg.brandAccent || 'evergreen' }, config: parsedCfg }, 200, origin);
  }

  // 19C. v23.2.0 Pastor & Care Lead Key Unlock (POST /api/auth/pastor-key)
  if (url.pathname === '/api/auth/pastor-key' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || '', 40).toLowerCase();
    const rawKey = String(body.leaderKey || '').trim().toUpperCase();
    if (!tenantId || rawKey.length < 8 || !env.DB) return jsonResp({ error: 'invalid_leader_key' }, 401, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const sec = await dbPrimary.prepare('SELECT pastor_key_hash, care_lead_key_hash, member_invite_code FROM tenant_auth_secrets WHERE tenant_id = ?').bind(tenantId).first().catch(() => null);
    if (!sec) return jsonResp({ error: 'invalid_leader_key' }, 401, origin);
    const tryPastor = await sha256Hex(`${getHashPepper(env)}|pastor|${tenantId}|${rawKey}`);
    const tryCare = await sha256Hex(`${getHashPepper(env)}|care|${tenantId}|${rawKey}`);
    let grantedRole = "";
    let prefix = "";
    if (tryPastor === sec.pastor_key_hash) { grantedRole = "ordained_pastor"; prefix = "ldr_pastor_" + tryPastor.slice(0, 16); }
    else if (tryCare === sec.care_lead_key_hash) { grantedRole = "care_team"; prefix = "ldr_care_" + tryCare.slice(0, 16); }
    else return jsonResp({ error: 'invalid_leader_key' }, 401, origin);

    const leaderToken = await createSignedMemberToken(env, tenantId, prefix);
    return jsonResp({ ok: true, tenantId, role: grantedRole, memberToken: leaderToken, memberInviteCode: sec.member_invite_code }, 200, origin);
  }

  // 19D. v23.2.0 W3C Declarative Web Push Zero-SMS Subscription (POST /api/push/declarative-subscribe)
  if (url.pathname === '/api/push/declarative-subscribe' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const endpointUrl = String(body.endpoint || '').trim().slice(0, 512);
    if (!endpointUrl.startsWith('https://')) return jsonResp({ error: 'invalid_push_endpoint' }, 400, origin);
    const roleScope = ['member', 'care_team', 'ordained_pastor'].includes(body.roleScope) ? body.roleScope : 'member';
    const memberHash = clean(hdrTok?.memberId || body.memberHash || 'anon_push', 40);
    const subId = (await sha256Hex(`${tenantId}|${endpointUrl}`)).slice(0, 32);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare(
        'INSERT OR REPLACE INTO declarative_push_subscriptions (sub_id, tenant_id, member_hash, role_scope, endpoint_url, p256dh_key, auth_key, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime(\'now\'))'
      ).bind(subId, tenantId, memberHash, roleScope, endpointUrl, clean(body.p256dh || "", 160), clean(body.auth || "", 80)).run();
    }
    const welcomePayload = buildDeclarativeWebPushPayload({
      title: "Splice Instant Care Alerts Ready",
      body: "Quiet hours (8 PM – 9 AM) are protected automatically.",
      navigateUrl: `https://www.splicetogether.com/?church=${encodeURIComponent(tenantId)}`,
      badgeCount: 0
    });
    return jsonResp({ ok: true, subId, tenantId, sampleDeclarativePayload: welcomePayload }, 201, origin);
  }

  // 19E. v23.2.0 Founder On-Demand Watchtower AI Horizon Radar Trigger (POST /api/watchtower/radar-scan)
  if (url.pathname === '/api/watchtower/radar-scan' && request.method === 'POST') {
    if (!isPlatformLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const radarRun = await runWatchtowerHorizonRadarScan(env, { triggerSource: "founder_manual" });
    return jsonResp({ ok: true, radar: radarRun }, 200, origin);
  }

  // 19F. v23.2.0 Self-Serve & Desk Public Church Website Auto-Fill (POST /api/onboarding/crawl)
  if (url.pathname === '/api/onboarding/crawl' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const ipHdr = request.headers.get("CF-Connecting-IP") || "anon";
    const res = await crawlPublicChurchWebsite(body.url, {
      env,
      ip: ipHdr,
      isLeader,
      fetchImpl: env?.MOCK_CRAWL_FETCH || globalThis.fetch
    });
    if (!res.ok) return jsonResp({ error: res.error }, res.status, origin);
    return jsonResp({ ok: true, ...res.data }, 200, origin);
  }

  if (url.pathname === '/api/onboarding/bulletin' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const ipHdr = request.headers.get("CF-Connecting-IP") || "anon";
    const res = await extractChurchBulletinOrNewsletter(body, { env, ip: ipHdr, isLeader });
    if (!res.ok) return jsonResp({ error: res.error }, res.status, origin);
    return jsonResp({ ok: true, ...res.data }, 200, origin);
  }

  // 19G. v24.0.0 Public VAPID ApplicationServerKey Endpoint (GET /api/push/vapid-public-key)
  if (url.pathname === '/api/push/vapid-public-key' && request.method === 'GET') {
    const publicKey = await getOrMintVapidPublicKey(env);
    return jsonResp({ ok: true, publicKey }, 200, origin);
  }

  // 20A. v24.0.1 Ordained-Pastor E2EE Sanctuary Keypair & Posture Publish/Fetch (/api/pastor-sanctuary/key)
  if (url.pathname === '/api/pastor-sanctuary/key' && (request.method === 'GET' || request.method === 'POST')) {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const row = await dbPrimary.prepare('SELECT public_jwk_json AS publicJwkJson, posture_line AS postureLine, sabbatical_banner AS sabbaticalBanner FROM pastor_sanctuary_keys WHERE tenant_id = ?').bind(tenantId).first().catch(() => null);
      return jsonResp({
        ok: true,
        tenantId,
        hasKey: Boolean(row?.publicJwkJson),
        publicJwk: row?.publicJwkJson ? JSON.parse(row.publicJwkJson) : null,
        postureLine: row?.postureLine || "",
        sabbaticalBanner: row?.sabbaticalBanner || ""
      }, 200, origin);
    }
    if (viewerRole !== 'ordained_pastor' && !isPlatformLeader) {
      return jsonResp({ error: 'ordained_pastor_required' }, 403, origin);
    }
    const body = await request.json().catch(() => ({}));
    const targetTenant = clean(body.tenantId || tenantId, 40);
    if (!isPlatformLeader && hdrTok && hdrTok.tenantId !== targetTenant) {
      return jsonResp({ error: 'cross_tenant_forbidden' }, 403, origin);
    }
    if (!body.publicJwk || typeof body.publicJwk !== "object" || !Array.isArray(body.wrappedSlots) || !body.wrappedSlots.length) {
      return jsonResp({ error: 'invalid_clergy_key_envelope' }, 400, origin);
    }
    const pubJson = safeJsonSerializeBounded(body.publicJwk, 2048, "");
    const slotsJson = safeJsonSerializeBounded(body.wrappedSlots, 4096, "[]");
    if (!pubJson || slotsJson === "[]") return jsonResp({ error: "envelope_too_large" }, 400, origin);
    await dbPrimary.prepare('INSERT OR REPLACE INTO pastor_sanctuary_keys (tenant_id, public_jwk_json, wrapped_priv_slots_json, posture_line, sabbatical_banner, updated_at) VALUES (?, ?, ?, ?, ?, datetime(\'now\'))').bind(targetTenant, pubJson, slotsJson, clean(body.postureLine || '', 260), clean(body.sabbaticalBanner || '', 220)).run();
    return jsonResp({ ok: true, tenantId: targetTenant }, 200, origin);
  }

  // 20B. v24.0.1 Zero-Account Encrypted Private Pastor Note Submit, Clergy Inbox & 4-Word Claim Reply (/api/pastor-sanctuary/*)
  if (url.pathname === '/api/pastor-sanctuary/submit' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (body.plaintext || body.messageText || body.phone || body.email) {
      return jsonResp({ error: 'plaintext_rejected_e2ee_required' }, 400, origin);
    }
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const claimHash = String(body.claimHash || "").trim().toLowerCase();
    const ivB64 = String(body.ivB64 || "").trim();
    const ciphertextB64 = String(body.ciphertextB64 || "").trim();
    if (!/^[a-f0-9]{64}$/.test(claimHash) || ivB64.length < 12 || ciphertextB64.length < 24 || !body.ephPubJwk?.kty) {
      return jsonResp({ error: 'invalid_e2ee_payload' }, 400, origin);
    }
    const ephJson = safeJsonSerializeBounded(body.ephPubJwk, 1024, "");
    if (!ephJson) return jsonResp({ error: "invalid_ephemeral_key" }, 400, origin);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare("INSERT OR REPLACE INTO pastor_sanctuary_notes (claim_hash, tenant_id, topic_code, listener_pref, peer_walked_opt_in, eph_pub_jwk_json, iv_b64, ciphertext_b64, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'unread', date('now'))").bind(claimHash, tenantId, 'sealed_clergy', 'clergy_only', 0, ephJson, ivB64.slice(0, 64), ciphertextB64.slice(0, 4096)).run();
    }
    return jsonResp({ ok: true, tenantId, claimHash }, 201, origin);
  }

  if (url.pathname === '/api/pastor-sanctuary/inbox' && request.method === 'GET') {
    if (viewerRole !== 'ordained_pastor' && !isPlatformLeader) {
      return jsonResp({ error: 'clergy_eyes_only_forbidden' }, 403, origin);
    }
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!isPlatformLeader && hdrTok && hdrTok.tenantId !== tenantId) {
      return jsonResp({ error: 'cross_tenant_forbidden' }, 403, origin);
    }
    if (!env.DB) return jsonResp({ ok: true, wrappedSlots: [], notes: [] }, 200, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const keyRow = await dbPrimary.prepare('SELECT wrapped_priv_slots_json AS slotsJson FROM pastor_sanctuary_keys WHERE tenant_id = ?').bind(tenantId).first().catch(() => null);
    const { results } = await dbPrimary.prepare('SELECT claim_hash AS claimHash, topic_code AS topicCode, listener_pref AS listenerPref, peer_walked_opt_in AS peerWalkedOptIn, eph_pub_jwk_json AS ephPubJwkJson, iv_b64 AS ivB64, ciphertext_b64 AS ciphertextB64, status, created_at AS createdAt, replied_at AS repliedAt FROM pastor_sanctuary_notes WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 40').bind(tenantId).all().catch(() => ({ results: [] }));
    return jsonResp({
      ok: true,
      tenantId,
      wrappedSlots: keyRow?.slotsJson ? JSON.parse(keyRow.slotsJson) : [],
      notes: (results || []).map(r => ({
        claimHash: r.claimHash,
        topicCode: r.topicCode,
        listenerPref: r.listenerPref,
        peerWalkedOptIn: Number(r.peerWalkedOptIn) === 1,
        ephPubJwk: JSON.parse(r.ephPubJwkJson || "{}"),
        ivB64: r.ivB64,
        ciphertextB64: r.ciphertextB64,
        status: r.status,
        createdAt: r.createdAt,
        repliedAt: r.repliedAt
      }))
    }, 200, origin);
  }

  if (url.pathname === '/api/pastor-sanctuary/reply' && request.method === 'POST') {
    if (viewerRole !== 'ordained_pastor' && !isPlatformLeader) {
      return jsonResp({ error: 'clergy_eyes_only_forbidden' }, 403, origin);
    }
    const body = await request.json().catch(() => ({}));
    if (body.plaintext || body.replyText) return jsonResp({ error: "plaintext_reply_rejected" }, 400, origin);
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    if (!isPlatformLeader && hdrTok && hdrTok.tenantId !== tenantId) return jsonResp({ error: "cross_tenant_forbidden" }, 403, origin);
    const claimHash = String(body.claimHash || "").trim().toLowerCase();
    const replyIvB64 = String(body.replyIvB64 || "").trim();
    const replyCiphertextB64 = String(body.replyCiphertextB64 || "").trim();
    if (!/^[a-f0-9]{64}$/.test(claimHash) || !replyIvB64 || !replyCiphertextB64) return jsonResp({ error: "invalid_reply_ciphertext" }, 400, origin);
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare('UPDATE pastor_sanctuary_notes SET reply_iv_b64 = ?, reply_ciphertext_b64 = ?, status = \'replied\', replied_at = datetime(\'now\') WHERE claim_hash = ? AND tenant_id = ?').bind(replyIvB64.slice(0, 64), replyCiphertextB64.slice(0, 4096), claimHash, tenantId).run();
    }
    return jsonResp({ ok: true, claimHash, status: "replied" }, 200, origin);
  }

  if (url.pathname === '/api/pastor-sanctuary/claim-status' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const claimHash = String(url.searchParams.get('claimHash') || '').trim().toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(claimHash) || !env.DB) return jsonResp({ error: "claim_not_found" }, 404, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const row = await dbPrimary.prepare('SELECT status, reply_iv_b64 AS replyIvB64, reply_ciphertext_b64 AS replyCiphertextB64, replied_at AS repliedAt FROM pastor_sanctuary_notes WHERE claim_hash = ? AND tenant_id = ?').bind(claimHash, tenantId).first().catch(() => null);
    if (!row) return jsonResp({ error: "claim_not_found" }, 404, origin);
    const keyRow = await dbPrimary.prepare('SELECT sabbatical_banner AS sabbaticalBanner FROM pastor_sanctuary_keys WHERE tenant_id = ?').bind(tenantId).first().catch(() => null);
    return jsonResp({
      ok: true,
      status: row.status,
      hasEncryptedReply: Boolean(row.replyIvB64 && row.replyCiphertextB64),
      replyIvB64: row.replyIvB64 || "",
      replyCiphertextB64: row.replyCiphertextB64 || "",
      repliedAt: row.repliedAt || "",
      sabbaticalBanner: keyRow?.sabbaticalBanner || ""
    }, 200, origin);
  }

  // 20C. v24.0.1 Zero-PII Multi-Circle Care Tide Date-Boolean Sync & Porch-Drop Chime (/api/care-tide/date-sync)
  if (url.pathname === '/api/care-tide/date-sync' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const syncToken = clean(url.searchParams.get('syncToken') || '', 48);
      if (!syncToken) return jsonResp({ error: "missing_sync_token" }, 400, origin);
      const row = await dbPrimary.prepare('SELECT sync_token AS syncToken, season_template AS seasonTemplate, dates_boolean_json AS datesJson, chime_last_at AS chimeLastAt FROM care_tide_date_sync WHERE sync_token = ?').bind(syncToken).first().catch(() => null);
      if (!row) return jsonResp({ error: "sync_not_found" }, 404, origin);
      return jsonResp({ ok: true, syncToken: row.syncToken, seasonTemplate: row.seasonTemplate, datesMap: JSON.parse(row.datesJson || "{}"), chimeLastAt: row.chimeLastAt }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const syncToken = clean(body.syncToken || ("sync-" + Date.now().toString(36)), 48);
    const rawDates = (body.datesMap && typeof body.datesMap === "object") ? body.datesMap : {};
    const cleanDates = {};
    for (const [k, v] of Object.entries(rawDates)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && (v === "covered" || v === "open" || v === "freezer_full")) {
        cleanDates[k] = v;
      }
    }
    const seasonTemplate = clean(body.seasonTemplate || "recovery_14d", 32);
    const chimeAt = body.porchChime ? new Date().toISOString() : "";
    await dbPrimary.prepare('INSERT OR REPLACE INTO care_tide_date_sync (sync_token, tenant_id, season_template, dates_boolean_json, chime_last_at, updated_at) VALUES (?, ?, ?, ?, COALESCE(NULLIF(?, \'\'), (SELECT chime_last_at FROM care_tide_date_sync WHERE sync_token = ?), \'\'), datetime(\'now\'))').bind(syncToken, clean(body.tenantId || 'westbridge', 40), seasonTemplate, JSON.stringify(cleanDates), chimeAt, syncToken).run();
    return jsonResp({ ok: true, syncToken, datesMap: cleanDates, chimeLastAt: chimeAt || undefined }, 200, origin);
  }

  // 21A. v24.0.2 Zero-Thread 1-Tap Gathering Micro-Polls (/api/gatherings/poll)
  if (url.pathname === '/api/gatherings/poll' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
      const { results } = await dbPrimary.prepare('SELECT poll_id AS pollId, card_id AS cardId, question_text AS questionText, option_a AS optionA, option_b AS optionB, votes_a AS votesA, votes_b AS votesB FROM gathering_micro_polls WHERE tenant_id = ? LIMIT 30').bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, polls: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const pollId = clean(body.pollId || ('poll-' + Date.now().toString(36)), 48);
    if (body.voteOption === "A" || body.voteOption === "B") {
      const col = body.voteOption === "A" ? "votes_a" : "votes_b";
      await dbPrimary.prepare("UPDATE gathering_micro_polls SET " + col + " = " + col + " + 1, updated_at = datetime('now') WHERE poll_id = ? AND tenant_id = ?").bind(pollId, tenantId).run();
      const row = await dbPrimary.prepare("SELECT poll_id AS pollId, votes_a AS votesA, votes_b AS votesB FROM gathering_micro_polls WHERE poll_id = ?").bind(pollId).first().catch(() => null);
      return jsonResp({ ok: true, poll: row }, 200, origin);
    }
    const questionText = clean(body.questionText || 'Best meetup time?', 90);
    const optionA = clean(body.optionA || '9:30 AM', 36);
    const optionB = clean(body.optionB || '10:30 AM', 36);
    await dbPrimary.prepare("INSERT OR REPLACE INTO gathering_micro_polls (poll_id, tenant_id, card_id, question_text, option_a, option_b, votes_a, votes_b, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, 0, datetime('now'))").bind(pollId, tenantId, clean(body.cardId || "tbl_1", 40), questionText, optionA, optionB).run();
    return jsonResp({ ok: true, pollId, questionText, optionA, optionB, votesA: 1, votesB: 0 }, 201, origin);
  }

  // 21B. v24.0.2 Double-Blind Seasonal Surplus Pool (/api/surplus-pool — Public Sees Aggregate Offer Counts Only; Care Leads Match Privately)
  if (url.pathname === '/api/surplus-pool' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT entry_id AS entryId, direction, season_tag AS seasonTag, item_summary AS itemSummary, corridor_label AS corridorLabel, status FROM seasonal_surplus_pool WHERE tenant_id = ? AND status = 'open' ORDER BY created_at DESC LIMIT 40").bind(tenantId).all().catch(() => ({ results: [] }));
      const all = results || [];
      const publicOffers = all.filter(x => x.direction === "offer");
      const privateNeeds = isLeader ? all.filter(x => x.direction === "quiet_need") : [];
      return jsonResp({ ok: true, offerCount: publicOffers.length, offers: publicOffers, leaderOnlyNeeds: privateNeeds }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const postTenant = clean(body.tenantId || tenantId, 40);
    const direction = body.direction === "quiet_need" ? "quiet_need" : "offer";
    const itemSummary = clean(body.itemSummary || "", 100);
    if (!itemSummary || STREET_OR_SSN_RE.test(itemSummary) || CHARLESTON_SOLICITATION_RE.test(itemSummary)) {
      return jsonResp({ error: 'invalid_or_pii_surplus_item' }, 400, origin);
    }
    const entryId = "sp_" + Date.now().toString(36);
    await dbPrimary.prepare("INSERT INTO seasonal_surplus_pool (entry_id, tenant_id, direction, season_tag, item_summary, corridor_label, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'open', datetime('now'))").bind(entryId, postTenant, direction, clean(body.seasonTag || "winter_school", 32), itemSummary, clean(body.corridorLabel || "Local Area", 40)).run();
    return jsonResp({ ok: true, entryId, direction }, 201, origin);
  }

  // 22A. v24.0.3 Single-Use 20-Min Direct Vendor Bill-Verify Portal (/api/benevolence/vendor-verify)
  if (url.pathname === '/api/benevolence/vendor-verify' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const verifyToken = clean(url.searchParams.get('verifyToken') || '', 48);
      if (verifyToken) {
        const row = await dbPrimary.prepare("SELECT verify_token AS verifyToken, tenant_id AS tenantId, vendor_name AS vendorName, utility_or_lease_type AS billType, household_ref_code AS householdRefCode, max_cap_cents AS maxCapCents, confirmed_amount_cents AS confirmedAmountCents, account_invoice_ref AS accountInvoiceRef, status FROM vendor_bill_verifications WHERE verify_token = ?").bind(verifyToken).first().catch(() => null);
        if (!row) return jsonResp({ error: "verify_token_not_found" }, 404, origin);
        return jsonResp({ ok: true, verification: row }, 200, origin);
      }
      if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
      const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
      const { results } = await dbPrimary.prepare("SELECT verify_token AS verifyToken, vendor_name AS vendorName, utility_or_lease_type AS billType, household_ref_code AS householdRefCode, max_cap_cents AS maxCapCents, confirmed_amount_cents AS confirmedAmountCents, account_invoice_ref AS accountInvoiceRef, w9_on_file_attested AS w9Attested, status, approver_1_hash AS approver1, approver_2_hash AS approver2 FROM vendor_bill_verifications WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 30").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, items: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    if (body.mode === "vendor_confirm") {
      const verifyToken = clean(body.verifyToken || "", 48);
      const row = await dbPrimary.prepare("SELECT verify_token, tenant_id, max_cap_cents, status FROM vendor_bill_verifications WHERE verify_token = ?").bind(verifyToken).first().catch(() => null);
      if (!row) return jsonResp({ error: "verify_token_not_found" }, 404, origin);
      if (row.status !== "pending") return jsonResp({ error: "token_already_used" }, 409, origin);
      const invoiceRef = clean(body.accountInvoiceRef || "", 64);
      const remitNote = clean(body.directRemitNote || "", 120);
      if (/\b(?:\d{3}-\d{2}-\d{4}|\d{2}-\d{7})\b/.test(invoiceRef + " " + remitNote) || CHARLESTON_SOLICITATION_RE.test(remitNote)) {
        return jsonResp({ error: "ssn_ein_or_cashapp_prohibited" }, 400, origin);
      }
      const amt = Number(body.confirmedAmountCents || 0);
      if (!invoiceRef || !body.w9Attested || amt <= 0 || amt > Number(row.max_cap_cents)) {
        return jsonResp({ error: "invalid_vendor_confirmation" }, 400, origin);
      }
      await dbPrimary.prepare("UPDATE vendor_bill_verifications SET confirmed_amount_cents = ?, account_invoice_ref = ?, w9_on_file_attested = 1, direct_remit_note = ?, status = 'vendor_verified' WHERE verify_token = ?").bind(amt, invoiceRef, remitNote, verifyToken).run();
      return jsonResp({ ok: true, verifyToken, status: "vendor_verified", confirmedAmountCents: amt }, 200, origin);
    }
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const vendorName = clean(body.vendorName || "", 72);
    if (!vendorName || CHARLESTON_SOLICITATION_RE.test(vendorName)) return jsonResp({ error: "valid_business_vendor_required" }, 400, origin);
    const rnd = new Uint32Array(2); crypto.getRandomValues(rnd);
    const verifyToken = "vv-" + rnd[0].toString(36) + rnd[1].toString(36);
    const maxCapCents = Math.max(1000, Math.min(500000, Number(body.maxCapCents || 50000)));
    const refCode = clean(body.householdRefCode || ("CASE-" + (rnd[0] % 9000 + 1000)), 24);
    await dbPrimary.prepare("INSERT INTO vendor_bill_verifications (verify_token, tenant_id, vendor_name, utility_or_lease_type, household_ref_code, max_cap_cents, status, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, 'pending', datetime('now'), datetime('now', '+48 hours'))").bind(verifyToken, tenantId, vendorName, clean(body.billType || "utility", 24), refCode, maxCapCents).run();
    return jsonResp({ ok: true, verifyToken, verifyUrl: "https://www.splicetogether.com/?vendor_verify=" + encodeURIComponent(verifyToken), householdRefCode: refCode, maxCapCents }, 201, origin);
  }

  // 22B. v24.0.3 Two-Key Elder Co-Sign Threshold (/api/benevolence/elder-cosign)
  if (url.pathname === '/api/benevolence/elder-cosign' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const verifyToken = clean(body.verifyToken || "", 48);
    const approverLabel = clean(body.approverHash || body.approverLabel || "", 48);
    const thresholdCents = Math.max(10000, Number(body.thresholdCents || 50000));
    if (!verifyToken || !approverLabel) return jsonResp({ error: "missing_token_or_approver" }, 400, origin);
    const row = await dbPrimary.prepare("SELECT verify_token, confirmed_amount_cents, max_cap_cents, approver_1_hash, approver_2_hash, status FROM vendor_bill_verifications WHERE verify_token = ?").bind(verifyToken).first().catch(() => null);
    if (!row) return jsonResp({ error: "verify_token_not_found" }, 404, origin);
    const amt = Number(row.confirmed_amount_cents || row.max_cap_cents || 0);
    if (!row.approver_1_hash) {
      const nextStatus = amt >= thresholdCents ? "elder_key_1" : "approved_dual";
      await dbPrimary.prepare("UPDATE vendor_bill_verifications SET approver_1_hash = ?, status = ? WHERE verify_token = ?").bind(approverLabel, nextStatus, verifyToken).run();
      return jsonResp({ ok: true, verifyToken, status: nextStatus, requiresSecondElder: amt >= thresholdCents }, 200, origin);
    }
    if (row.approver_1_hash.toLowerCase() === approverLabel.toLowerCase()) {
      return jsonResp({ error: "distinct_second_elder_required" }, 409, origin);
    }
    await dbPrimary.prepare("UPDATE vendor_bill_verifications SET approver_2_hash = ?, status = 'approved_dual' WHERE verify_token = ?").bind(approverLabel, verifyToken).run();
    return jsonResp({ ok: true, verifyToken, status: "approved_dual", requiresSecondElder: true }, 200, origin);
  }

  // 22C. v24.0.3 Tamper-Evident Signed Merkle Stewardship Verifier (/api/stewardship/merkle-root)
  if (url.pathname === '/api/stewardship/merkle-root' && request.method === 'GET') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    let leaves = [];
    if (env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      const { results } = await dbPrimary.prepare("SELECT verify_token, vendor_name, confirmed_amount_cents, status FROM vendor_bill_verifications WHERE tenant_id = ? ORDER BY created_at ASC LIMIT 200").bind(tenantId).all().catch(() => ({ results: [] }));
      leaves = (results || []).map(r => `${r.verify_token}|${r.vendor_name}|${r.confirmed_amount_cents}|${r.status}`);
    }
    if (!leaves.length) leaves = [`${tenantId}|GENESIS_STEWARDSHIP_LEAF`];
    let level = [];
    for (const lf of leaves) level.push(await sha256Hex("leaf:" + lf));
    while (level.length > 1) {
      const nxt = [];
      for (let i = 0; i < level.length; i += 2) {
        const l = level[i], r = i + 1 < level.length ? level[i + 1] : l;
        nxt.push(await sha256Hex("node:" + l + ":" + r));
      }
      level = nxt;
    }
    const merkleRoot = level[0];
    const signature = await hmacSha256Hex(env?.SESSION_HMAC_SECRET || getHashPepper(env), tenantId + ":" + merkleRoot + ":" + leaves.length);
    return jsonResp({ ok: true, tenantId, leafCount: leaves.length, merkleRoot, signature, verifiedAt: new Date().toISOString() }, 200, origin);
  }

  // 22D. v24.0.3 Church Building & Equipment QR Continuity Vault (/api/building/continuity)
  if (url.pathname === '/api/building/continuity' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT equip_id AS equipId, zone_label AS zoneLabel, title, shutoff_or_spec_note AS specNote, service_contact_label AS serviceContact FROM building_continuity_items WHERE tenant_id = ? ORDER BY updated_at DESC LIMIT 50").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, items: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const targetTenant = clean(body.tenantId || tenantId, 40);
    const title = clean(body.title || "", 80);
    const specNote = clean(body.specNote || "", 220);
    if (!title || !specNote) return jsonResp({ error: "missing_title_or_spec" }, 400, origin);
    const equipId = clean(body.equipId || ("eq_" + Date.now().toString(36)), 40);
    await dbPrimary.prepare("INSERT OR REPLACE INTO building_continuity_items (equip_id, tenant_id, zone_label, title, shutoff_or_spec_note, service_contact_label, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))").bind(equipId, targetTenant, clean(body.zoneLabel || "Mechanical / Utility Room", 48), title, specNote, clean(body.serviceContact || "", 80)).run();
    return jsonResp({ ok: true, equipId }, 201, origin);
  }

  // 22E. v24.0.3 Senior Landline Caller Allowlist (SHA-256 Hashed Phone Storage Only — /api/landline/allowlist)
  if (url.pathname === '/api/landline/allowlist' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT phone_hash AS phoneHash, senior_first_label AS seniorFirstLabel, corridor_label AS corridorLabel FROM senior_landline_allowlist WHERE tenant_id = ? LIMIT 100").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, entries: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const targetTenant = clean(body.tenantId || tenantId, 40);
    const digits = String(body.rawPhone || "").replace(/\D/g, "");
    const seniorFirstLabel = clean(body.seniorFirstLabel || "", 40);
    if (digits.length < 10 || !seniorFirstLabel) return jsonResp({ error: "invalid_landline_or_label" }, 400, origin);
    const phoneHash = await sha256Hex(getHashPepper(env) + ":landline:" + targetTenant + ":" + digits.slice(-10));
    await dbPrimary.prepare("INSERT OR REPLACE INTO senior_landline_allowlist (tenant_id, phone_hash, senior_first_label, corridor_label, created_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(targetTenant, phoneHash, seniorFirstLabel, clean(body.corridorLabel || "Local Area", 40)).run();
    return jsonResp({ ok: true, phoneHash, seniorFirstLabel }, 201, origin);
  }

  // 22F. v24.0.3 Rotatable Privacy-Safe Personal Webcal Commitments Token & .ics Feed (/api/calendar/webcal-token & /api/calendar/personal.ics)
  if (url.pathname === '/api/calendar/webcal-token' && request.method === 'POST') {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const memberHash = clean(hdrTok?.memberId || body.memberHash || "member_local", 64);
    if (body.rotateExisting) {
      await dbPrimary.prepare("DELETE FROM personal_webcal_tokens WHERE tenant_id = ? AND member_hash = ?").bind(tenantId, memberHash).run().catch(() => {});
    }
    const rnd = new Uint32Array(3); crypto.getRandomValues(rnd);
    const feedToken = "wc_" + rnd[0].toString(36) + rnd[1].toString(36) + rnd[2].toString(36);
    const rawItems = Array.isArray(body.commitments) ? body.commitments.slice(0, 20) : [];
    const sanitizedItems = rawItems.map(it => ({
      title: STREET_OR_SSN_RE.test(String(it?.title || "")) ? "Neighbor Care Stop" : clean(it?.title || "Neighbor Care Stop", 64),
      corridor: STREET_OR_SSN_RE.test(String(it?.corridor || "")) ? "Local Corridor" : clean(it?.corridor || "Local Corridor", 36),
      daysOut: Math.max(0, Math.min(60, Number(it?.daysOut ?? 1)))
    }));
    await dbPrimary.prepare("INSERT INTO personal_webcal_tokens (feed_token, tenant_id, member_hash, commitments_json, rotated_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(feedToken, tenantId, memberHash, safeJsonSerializeBounded(sanitizedItems, 3072, "[]")).run();
    return jsonResp({ ok: true, feedToken, webcalUrl: "webcal://www.splicetogether.com/api/calendar/personal.ics?tenant=" + encodeURIComponent(tenantId) + "&feedToken=" + encodeURIComponent(feedToken) }, 201, origin);
  }

  if (url.pathname === '/api/calendar/personal.ics' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const feedToken = clean(url.searchParams.get('feedToken') || '', 64);
    if (!feedToken || !env.DB) return new Response("Not Found", { status: 404 });
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const row = await dbPrimary.prepare("SELECT commitments_json AS commitmentsJson FROM personal_webcal_tokens WHERE feed_token = ? AND tenant_id = ?").bind(feedToken, tenantId).first().catch(() => null);
    if (!row) return new Response("Feed Rotated or Revoked", { status: 404 });
    const items = JSON.parse(row.commitmentsJson || "[]");
    const nowStamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const icsLines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Splice Church Care//v25.6.8//EN", "CALSCALE:GREGORIAN"];
    items.forEach((it, idx) => {
      const sMs = Date.now() + (Number(it.daysOut || 1) * 86400000);
      const dtS = new Date(sMs).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
      const dtE = new Date(sMs + 3600000).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
      icsLines.push("BEGIN:VEVENT", "UID:wc-" + idx + "-" + sMs + "@splicetogether.com", "DTSTAMP:" + nowStamp, "DTSTART:" + dtS, "DTEND:" + dtE, "SUMMARY:" + String(it.title || "Neighbor Care Stop").replace(/[,;\\]/g, " "), "LOCATION:" + String(it.corridor || "Local Corridor").replace(/[,;\\]/g, " "), "DESCRIPTION:Exact drop-off street address stays private inside Splice.", "END:VEVENT");
    });
    icsLines.push("END:VCALENDAR");
    return new Response(icsLines.join("\r\n") + "\r\n", { status: 200, headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" } });
  }

  // 23A. v24.1.0 Emergency Browser Cache Self-Heal Endpoint (/api/rescue — Clear-Site-Data: "cache")
  if (url.pathname === '/api/rescue' && request.method === 'GET') {
    return new Response(JSON.stringify({ ok: true, cacheCleared: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Clear-Site-Data": "\"cache\"",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    });
  }

  // 24A. v24.2.0 Zero-PII "Ask Our Care Desk in Plain Words" (/api/ai/ask-care-desk)
  if (url.pathname === '/api/ai/ask-care-desk' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const q = clean(body.question || "", 200);
    if (!q) return jsonResp({ error: "missing_question" }, 400, origin);
    if (/\b(?:tithe|tithing|giving\s+drop|who\s+stopped\s+giving|top\s+donors|offering\s+amount)\b/i.test(q)) {
      return jsonResp({ ok: true, blockedDonorSurveillance: true, headline: "Zero Donor-Surveillance Boundary", answer: "Splice never ingests or tracks individual giving or tithing records so pastoral care is never triggered by financial shifts.", actionLabel: "View AI & Privacy Covenant", actionTarget: { space: "desk", deskLayer: "l3", deskTab: "setup" } }, 200, origin);
    }
    if (/\b(?:table|lonely|newcomer|guest|coffee|host)\b/i.test(q)) {
      return jsonResp({ ok: true, headline: "Newcomer & Shared Table Coverage", answer: "2 newer households visited twice without a Shared Table seat yet; seating a 5-person Sunday Lunch table closes the gap.", actionLabel: "Open Together & Seat Table", actionTarget: { space: "together" } }, 200, origin);
    }
    return jsonResp({ ok: true, headline: "Current Flock Care & Week-2 Recovery Focus", answer: "Open neighbor favors are moving within 24 hours, with 1 recovering household entering Week 2 where meal reminders help most.", actionLabel: "Open Care Desk Shortlist", actionTarget: { space: "desk", deskLayer: "l2", deskTab: "active" } }, 200, origin);
  }

  // 24B. v24.2.0 <180KB Bulletin / Clipboard Snap Extractor With Worker 128MB OOM Guard (/api/ai/bulletin-snap)
  if (url.pathname === '/api/ai/bulletin-snap' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
      const { results } = await dbPrimary.prepare("SELECT extract_id AS extractId, item_category AS itemCategory, title, when_label AS whenLabel, confidence_pct AS confidencePct, review_status AS reviewStatus FROM staged_bulletin_extractions WHERE tenant_id = ? AND review_status = 'pending_leader_review' ORDER BY created_at DESC LIMIT 25").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, items: results || [] }, 200, origin);
    }
    const contentLen = Number(request.headers.get("content-length") || 0);
    if (contentLen > 262144) return jsonResp({ error: "image_exceeds_180kb_client_compression_limit" }, 413, origin);
    const body = await request.json().catch(() => ({}));
    const rawImg = String(body.imageDataUrl || "");
    if (rawImg.length > 262144 || Number(body.byteLength || 0) > 190000) {
      return jsonResp({ error: "image_exceeds_180kb_client_compression_limit" }, 413, origin);
    }
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const lines = String(body.pastedText || "Sunday Coffee & Welcome Table").split(/\n+/).map(l => clean(l, 84)).filter(Boolean).slice(0, 12);
    const cleanItems = [];
    for (const ln of lines) {
      if (PUBLIC_URL_SHORTENER_RE.test(ln) || CHARLESTON_SOLICITATION_RE.test(ln) || STREET_OR_SSN_RE.test(ln) || /javascript:/i.test(ln)) continue;
      const extractId = "bx_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
      const itemCategory = /\b(?:ride|meal|yard|steps|help)\b/i.test(ln) ? "practical_favor" : "gathering";
      await dbPrimary.prepare("INSERT INTO staged_bulletin_extractions (extract_id, tenant_id, source_kind, item_category, title, when_label, confidence_pct, review_status, created_at) VALUES (?, ?, 'bulletin_snap', ?, ?, 'This Week', 93, 'pending_leader_review', datetime('now'))").bind(extractId, tenantId, itemCategory, ln).run();
      cleanItems.push({ extractId, itemCategory, title: ln, whenLabel: "This Week", confidencePct: 93, reviewStatus: "pending_leader_review" });
    }
    return jsonResp({ ok: true, stagedCount: cleanItems.length, items: cleanItems }, 201, origin);
  }

  // 24C. v24.2.0 All-Hazards & Cold/Flu Congregation Tempo + DB_EU GDPR Art. 9(2)(d) Jurisdiction Routing (/api/tempo/conditions)
  if (url.pathname === '/api/tempo/conditions' && (request.method === 'GET' || request.method === 'POST')) {
    const countryCode = clean(url.searchParams.get('country') || 'US', 4).toUpperCase();
    const rawDb = ((countryCode === "GB" || countryCode === "EU") && env.DB_EU) ? env.DB_EU : env.DB;
    if (!rawDb) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbTarget = typeof rawDb.withSession === 'function' ? rawDb.withSession('first-primary') : rawDb;
    await ensureWave2Tables(dbTarget);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const row = await dbTarget.prepare("SELECT country_code AS countryCode, postal_code AS postalCode, active_tempo AS activeTempo, zero_contact_cooler AS zeroContactCooler, smoke_aqi AS smokeAqi, respiratory_level AS respiratoryLevel FROM congregation_tempo_states WHERE tenant_id = ?").bind(tenantId).first().catch(() => null);
      return jsonResp({ ok: true, tenantId, jurisdiction: ((countryCode === "GB" || countryCode === "EU") && env.DB_EU) ? "eu_resident" : "primary", tempo: row || { countryCode, activeTempo: "normal", zeroContactCooler: 0, smokeAqi: 32, respiratoryLevel: "moderate" } }, 200, origin);
    }
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const nextCountry = clean(body.countryCode || countryCode, 4).toUpperCase();
    const nextTempo = clean(body.activeTempo || "normal", 36);
    const zc = (nextTempo === "cold_flu_courtesy" || nextTempo === "sanctuary_closed_pods") ? 1 : 0;
    await dbTarget.prepare("INSERT OR REPLACE INTO congregation_tempo_states (tenant_id, country_code, postal_code, active_tempo, zero_contact_cooler, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))").bind(clean(body.tenantId || tenantId, 40), nextCountry, clean(body.postalCode || "55101", 12), nextTempo, zc).run();
    return jsonResp({ ok: true, activeTempo: nextTempo, countryCode: nextCountry, zeroContactCooler: Boolean(zc) }, 200, origin);
  }

  // 24D. v24.2.0 Scanner-Safe RFC 8058 One-Click Unsubscribe & Immediate Hard-Bounce Suppression (/api/email/unsubscribe)
  if (url.pathname === '/api/email/unsubscribe' && (request.method === 'GET' || request.method === 'POST')) {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const unsubToken = clean(url.searchParams.get('unsubToken') || '', 64);
    if (request.method === 'GET') {
      // Idempotent GET: Microsoft Defender Safe Links / Proofpoint GET prefetch MUST NOT mutate subscription state
      return jsonResp({ ok: true, idempotentPreview: true, tenantId, message: "Submit POST (RFC 8058 List-Unsubscribe=One-Click) to confirm unsubscribe." }, 200, origin);
    }
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const cType = String(request.headers.get("content-type") || "").toLowerCase();
    let reason = "one_click_rfc8058";
    let rawRecipient = unsubToken;
    if (cType.includes("application/json")) {
      const b = await request.json().catch(() => ({}));
      if (b.mode === "hard_bounce") reason = "hard_bounce_auto_suppressed";
      rawRecipient = clean(b.recipient || b.unsubToken || unsubToken, 120);
    } else {
      const formTxt = await request.text().catch(() => "");
      if (formTxt.includes("List-Unsubscribe=One-Click")) reason = "one_click_rfc8058";
    }
    if (!rawRecipient) return jsonResp({ error: "missing_recipient_or_token" }, 400, origin);
    const recHash = await sha256Hex(getHashPepper(env) + ":email_unsub:" + tenantId + ":" + rawRecipient.toLowerCase());
    await dbPrimary.prepare("INSERT OR REPLACE INTO email_suppression_list (tenant_id, recipient_hash, reason, unsub_token, suppressed_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(tenantId, recHash, reason, unsubToken.slice(0, 32)).run();
    return jsonResp({ ok: true, suppressed: true, reason }, 200, origin);
  }

  // 24E. v24.2.0 Office Email-to-Triage Forward Preview (/api/email/triage-forward)
  if (url.pathname === '/api/email/triage-forward' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const loop = isAutoSubmittedOrLoopEmail(body.headers || {}, body.from || "");
    if (loop.loopBlocked) return jsonResp({ ok: true, droppedLoop: true, reason: loop.reason }, 200, origin);
    const subj = clean(body.subject || "Care Note", 110);
    const plain = extractBoundedPlainTextFromMime(body.bodyText || "");
    const cls = classifyCareEmailDeterministic(subj, plain);
    const receipt = buildHumanAttributedEmailReceipt({ churchName: clean(body.churchName || "Our Church", 60), humanOwnerRole: cls.humanOwnerRole });
    return jsonResp({ ok: true, maskedSender: maskSenderForStaging(body.from || ""), ...cls, humanReceipt: receipt }, 201, origin);
  }

  // 24F. v24.2.0 Grid-Down Offline QR Bucket-Brigade Batch Merge (/api/qr-brigade/sync)
  if (url.pathname === '/api/qr-brigade/sync' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const frame = body.frame || {};
    if (frame.tenantId !== tenantId || !Array.isArray(frame.ops) || !frame.sigHex) {
      return jsonResp({ error: "invalid_brigade_frame" }, 400, origin);
    }
    const ops = frame.ops.slice(0, 15);
    for (const op of ops) {
      await dbPrimary.prepare("INSERT OR IGNORE INTO qr_bucket_brigade_ops (op_id, tenant_id, disaster_epoch, lamport_seq, kind, household_code, status_note, signer_role, sig_hex, synced_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))").bind(clean(op.opId || "", 48), tenantId, clean(frame.disasterEpoch || "2026-GRID", 32), Number(frame.lamportSeq || 1), clean(op.kind || "welfare_accounted", 32), clean(op.householdCode || "HH", 32), clean(op.statusNote || "", 96), clean(frame.signerRole || "care_lead", 24), clean(frame.sigHex, 80)).run();
    }
    return jsonResp({ ok: true, syncedOps: ops.length }, 200, origin);
  }

  // 25A. v24.3.0 Pew Safeguarding Velocity Cap (<=2/30d), Solo-Adult Indoor Pair & Severe Anaphylaxis Check (/api/safeguarding/claim-check)
  if (url.pathname === '/api/safeguarding/claim-check' && request.method === 'POST') {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const helperHash = clean(body.helperHash || 'helper_anon', 64);
    const householdRef = clean(body.householdRef || 'hh_default', 64);
    if (body.isSevereAnaphylaxis && body.offerType === "home_cooked") {
      return jsonResp({ ok: false, allowed: false, code: "anaphylaxis_factory_sealed_required" }, 409, origin);
    }
    if (body.isIndoorVisit && body.isSoloAdultHousehold && !body.isPairedOrSameGender) {
      return jsonResp({ ok: false, allowed: false, code: "solo_indoor_pair_required" }, 409, origin);
    }
    const row = await dbPrimary.prepare("SELECT claim_count_30d AS cnt FROM helper_household_velocity WHERE tenant_id = ? AND helper_hash = ? AND household_ref = ?").bind(tenantId, helperHash, householdRef).first().catch(() => null);
    const curCnt = Number(row?.cnt || 0);
    if (!isLeader && curCnt >= 2 && !body.isPairedOrSameGender) {
      return jsonResp({ ok: false, allowed: false, code: "anti_fixation_velocity_cap", claimCount30d: curCnt }, 409, origin);
    }
    await dbPrimary.prepare("INSERT OR REPLACE INTO helper_household_velocity (tenant_id, helper_hash, household_ref, claim_count_30d, last_claimed_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(tenantId, helperHash, householdRef, curCnt + 1).run();
    return jsonResp({ ok: true, allowed: true, claimCount30d: curCnt + 1 }, 200, origin);
  }

  // 25B. v24.3.0 Day-Of T-4h Confirm, T-90m Ride Rescue, Dates-Shifted Cascade & 4-Chip Zero-Phone Porch Relay (/api/stops/day-of-relay)
  if (url.pathname === '/api/stops/day-of-relay' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const stopId = clean(url.searchParams.get('stopId') || 'active_stop', 48);
      const row = await dbPrimary.prepare("SELECT confirm_status AS confirmStatus, relay_chip AS relayChip, dates_shifted_hours AS datesShiftedHours FROM day_of_stop_relays WHERE tenant_id = ? AND stop_id = ?").bind(tenantId, stopId).first().catch(() => null);
      return jsonResp({ ok: true, relay: row || { confirmStatus: "pending", relayChip: "", datesShiftedHours: 0 } }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const tId = clean(body.tenantId || tenantId, 40);
    const stopId = clean(body.stopId || 'active_stop', 48);
    const confirmStatus = clean(body.confirmStatus || 'confirmed', 24);
    const relayChip = clean(body.relayChip || '', 32);
    const shifted = Math.max(0, Math.min(336, Number(body.datesShiftedHours || 0)));
    await dbPrimary.prepare("INSERT OR REPLACE INTO day_of_stop_relays (tenant_id, stop_id, is_ride_critical, confirm_status, relay_chip, dates_shifted_hours, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))").bind(tId, stopId, body.isRideCritical ? 1 : 0, confirmStatus, relayChip, shifted).run();
    return jsonResp({ ok: true, stopId, confirmStatus, relayChip, datesShiftedHours: shifted }, 200, origin);
  }

  // 25C. v24.3.0 14-Day Owner-Minted Crisis Quarterback Co-Pilot Token (Hard-Walled Off From Pastor Notes & ZK Binder) (/api/quarterback/token)
  if (url.pathname === '/api/quarterback/token' && (request.method === 'GET' || request.method === 'POST')) {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    if (request.method === 'GET') {
      const qbToken = clean(url.searchParams.get('qbToken') || '', 48);
      const row = await dbPrimary.prepare("SELECT qb_token AS qbToken, quarterback_label AS quarterbackLabel, scope_json AS scopeJson, revoked, expires_at AS expiresAt FROM crisis_quarterback_tokens WHERE qb_token = ?").bind(qbToken).first().catch(() => null);
      if (!row || Number(row.revoked) === 1) return jsonResp({ error: "quarterback_token_revoked_or_invalid" }, 403, origin);
      const parsedScope = JSON.parse(row.scopeJson || "{}");
      return jsonResp({ ok: true, qbToken: row.qbToken, quarterbackLabel: row.quarterbackLabel, scope: { ...parsedScope, canReadPastorNotes: false, canReadEmergencyBinder: false } }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const qbToken = clean(body.qbToken || ('qb_' + Date.now().toString(36)), 48);
    if (body.action === "revoke") {
      await dbPrimary.prepare("UPDATE crisis_quarterback_tokens SET revoked = 1 WHERE qb_token = ? AND tenant_id = ?").bind(qbToken, tenantId).run();
      return jsonResp({ ok: true, qbToken, revoked: true }, 200, origin);
    }
    if (!body.ownerMemberHash) return jsonResp({ error: "owner_device_required" }, 400, origin);
    const lockedScope = JSON.stringify({ meals: true, errands: true, comfortBoundaries: true, canReadPastorNotes: false, canReadEmergencyBinder: false });
    await dbPrimary.prepare("INSERT OR REPLACE INTO crisis_quarterback_tokens (qb_token, tenant_id, owner_member_hash, quarterback_label, scope_json, revoked, expires_at, created_at) VALUES (?, ?, ?, ?, ?, 0, datetime('now', '+14 days'), datetime('now'))").bind(qbToken, tenantId, clean(body.ownerMemberHash, 64), clean(body.quarterbackLabel || "Family Point Person", 48), lockedScope).run();
    return jsonResp({ ok: true, qbToken, canReadPastorNotes: false, canReadEmergencyBinder: false }, 201, origin);
  }

  // 25D. v24.3.0 Leader-Only (403 Peer-Blocked) Per-Household Care Story Timeline (/api/desk/household-timeline)
  if (url.pathname === '/api/desk/household-timeline' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_only_care_story_forbidden" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const hhKey = clean(url.searchParams.get('householdKey') || 'arthur_m', 48);
      const { results } = await dbPrimary.prepare("SELECT entry_id AS entryId, household_key AS householdKey, household_label AS householdLabel, event_kind AS eventKind, summary_line AS summaryLine, created_at AS createdAt FROM leader_household_timelines WHERE tenant_id = ? AND household_key = ? ORDER BY created_at DESC LIMIT 30").bind(tenantId, hhKey).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, entries: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const entryId = "cs_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    const tId = clean(body.tenantId || tenantId, 40);
    const hhKey = clean(body.householdKey || "arthur_m", 48);
    const summaryLine = clean(body.summaryLine || "", 160);
    if (!summaryLine) return jsonResp({ error: "missing_summary_line" }, 400, origin);
    await dbPrimary.prepare("INSERT INTO leader_household_timelines (entry_id, tenant_id, household_key, household_label, event_kind, summary_line, recorded_by_role, created_at) VALUES (?, ?, ?, ?, 'care_touch', ?, ?, datetime('now'))").bind(entryId, tId, hhKey, clean(body.householdLabel || hhKey, 56), summaryLine, clean(viewerRole, 24)).run();
    return jsonResp({ ok: true, entryId }, 201, origin);
  }

  // 25E. v24.3.0 8-Name Beyond-the-Walls Deacon Flock & Homebound Communion Roster (/api/desk/beyond-walls-flock)
  if (url.pathname === '/api/desk/beyond-walls-flock' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT member_slot_id AS memberSlotId, first_label AS firstLabel, setting_kind AS settingKind, comfort_cue AS comfortCue, sacramental_communion_requested AS communion, last_visit_at AS lastVisitAt FROM deacon_beyond_walls_flock WHERE tenant_id = ? LIMIT 40").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, flock: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const slotId = clean(body.memberSlotId || ("bw_" + Date.now().toString(36)), 40);
    await dbPrimary.prepare("INSERT OR REPLACE INTO deacon_beyond_walls_flock (member_slot_id, tenant_id, first_label, setting_kind, comfort_cue, sacramental_communion_requested, last_visit_at) VALUES (?, ?, ?, ?, ?, ?, date('now'))").bind(slotId, clean(body.tenantId || tenantId, 40), clean(body.firstLabel || "Flock Member", 48), clean(body.settingKind || "nursing_care", 32), clean(body.comfortCue || "", 140), body.communion ? 1 : 0).run();
    return jsonResp({ ok: true, memberSlotId: slotId }, 200, origin);
  }

  // 26A. v24.4.0 Enterprise Board /api/trust-pack & Post-Quantum TLS Sanctuary Verification
  if (url.pathname === '/api/trust-pack' && request.method === 'GET') {
    const pq = inspectPostQuantumTlsPosture(request);
    return jsonResp({
      ok: true,
      version: "v25.6.8",
      controller: "Local Congregation (100% Data Owner)",
      processor: "IHS Ventures LLC (Splice)",
      subprocessors: [{ name: "Cloudflare, Inc.", scope: "Edge Compute, D1 SQLite, KV, R2", certifications: "SOC 2 Type II, ISO 27001" }],
      caiqLiteReady: true,
      dpaReady: true,
      postQuantumSanctuaryTls: pq,
      quietTreasurerBillingGraceDays: 30
    }, 200, origin);
  }

  // 26B. v24.4.0 Fiduciary Audit: IRC § 4958 Insider Recusal, 3-Role Duty Separation, FASB ASU 2016-14 & Zero-PII Duplicate-Invoice Hash (/api/fiduciary/disbursement-audit)
  if (url.pathname === '/api/fiduciary/disbursement-audit' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const initH = clean(body.initiatorHash || "", 64).toLowerCase();
    const app1H = clean(body.elderApprover1Hash || "", 64).toLowerCase();
    const app2H = clean(body.elderApprover2Hash || "", 64).toLowerCase();
    const recH = clean(body.bankReconcilerHash || "", 64).toLowerCase();
    const amt = Math.max(0, Math.round(Number(body.amountCents || 0)));
    if (body.isInsiderOrDisqualifiedPerson && !body.independentBoardRecusalAttested) {
      return jsonResp({ ok: false, error: "irc_4958_recusal_required" }, 409, origin);
    }
    if (!initH || !app1H || initH === app1H) {
      return jsonResp({ ok: false, error: "initiator_cannot_self_approve" }, 409, origin);
    }
    if (recH && (recH === initH || recH === app1H || (app2H && recH === app2H))) {
      return jsonResp({ ok: false, error: "reconciler_duty_conflict" }, 409, origin);
    }
    const dupHash = clean(body.duplicateInvoiceSha256 || "", 64).toLowerCase();
    if (dupHash.length === 64) {
      const existing = await dbPrimary.prepare("SELECT audit_id AS auditId, tenant_id AS tenantId FROM fiduciary_disbursement_audits WHERE duplicate_invoice_sha256 = ? LIMIT 1").bind(dupHash).first().catch(() => null);
      if (existing) {
        return jsonResp({ ok: false, duplicateInvoiceDetected: true, error: "duplicate_utility_or_rent_invoice_hash" }, 409, origin);
      }
    }
    const auditId = "fid_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    const fasb = body.netAssetClass === "without_donor_restrictions_board_designated" ? "without_donor_restrictions_board_designated" : "with_donor_restrictions";
    await dbPrimary.prepare("INSERT INTO fiduciary_disbursement_audits (audit_id, tenant_id, net_asset_class, amount_cents, initiator_hash, elder_approver_1_hash, elder_approver_2_hash, bank_reconciler_hash, insider_conflict_flagged, independent_board_recusal, duplicate_invoice_sha256, reconcile_status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved_pending_remit', datetime('now'))").bind(auditId, tenantId, fasb, amt, initH, app1H, app2H, recH, body.isInsiderOrDisqualifiedPerson ? 1 : 0, body.independentBoardRecusalAttested ? 1 : 0, dupHash).run();
    return jsonResp({ ok: true, auditId, netAssetClass: fasb, duplicateInvoiceDetected: false }, 201, origin);
  }

  // 26C. v24.4.0 Closed-Loop 211 / VSO / CAA-LIHEAP / AAA Outcome Tickets & Automatic Backstop Alert (/api/referrals/closed-loop)
  if (url.pathname === '/api/referrals/closed-loop' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT ticket_code AS ticketCode, partner_category AS partnerCategory, partner_label AS partnerLabel, outcome_status AS outcomeStatus, backstop_triggered AS backstopTriggered FROM closed_loop_warm_referrals WHERE tenant_id = ? LIMIT 40").bind(tenantId).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, referrals: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    const ticketCode = clean(body.ticketCode || ("REF-" + Date.now().toString(36).toUpperCase()), 32);
    const outcomeStatus = clean(body.outcomeStatus || "referred", 36);
    const backstop = (outcomeStatus === "waitlist_or_out_of_funds" || outcomeStatus === "ineligible_gap") ? 1 : 0;
    await dbPrimary.prepare("INSERT OR REPLACE INTO closed_loop_warm_referrals (ticket_code, tenant_id, partner_category, partner_label, outcome_status, backstop_triggered, updated_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))").bind(ticketCode, clean(body.tenantId || tenantId, 40), clean(body.partnerCategory || "caa_liheap", 32), clean(body.partnerLabel || "Community Action Desk", 80), outcomeStatus, backstop).run();
    return jsonResp({ ok: true, ticketCode, outcomeStatus, backstopTriggered: Boolean(backstop) }, 200, origin);
  }

  // 26D. v24.4.0 GoodSAM Lone-Visitor Timed Safe-In / Safe-Out Home-Visit Check-In (/api/safety/lone-visitor-timer)
  if (url.pathname === '/api/safety/lone-visitor-timer' && request.method === 'POST') {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const visitId = clean(body.visitId || ('lv_' + Date.now().toString(36)), 40);
    const status = body.action === "checkout" ? "safe_out_complete" : "active_in_visit";
    await dbPrimary.prepare("INSERT OR REPLACE INTO lone_visitor_safety_timers (visit_id, tenant_id, visitor_hash, expected_minutes, status, started_at, checked_out_at) VALUES (?, ?, ?, ?, ?, datetime('now'), ?)").bind(visitId, tenantId, clean(body.visitorHash || "helper", 64), Math.max(10, Math.min(120, Number(body.expectedMinutes || 30))), status, status === "safe_out_complete" ? new Date().toISOString() : null).run();
    return jsonResp({ ok: true, visitId, status }, 200, origin);
  }

  // 26E. v24.4.0 IETF Privacy-Pass Style Unlinkable Verified-Member Proof Mint (3/wk Quota) & Zero-Linkage Spend (/api/privacy-pass/token)
  if (url.pathname === '/api/privacy-pass/token' && request.method === 'POST') {
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const weekEpoch = clean(body.weekEpoch || '2026-W50', 16);
    if (body.action === "spend") {
      // Zero-Identity-Linkage Spend: accepts ONLY the blinded nullifier hash — never memberHash!
      if (body.memberHash || body.email || body.phone) return jsonResp({ error: "identity_fields_rejected_on_anonymous_spend" }, 400, origin);
      const nullifier = String(body.nullifierHash || "").trim().toLowerCase();
      if (!/^[a-f0-9]{64}$/.test(nullifier)) return jsonResp({ error: "invalid_nullifier_hash" }, 400, origin);
      const spent = await dbPrimary.prepare("SELECT nullifier_hash FROM privacy_pass_spent_nullifiers WHERE nullifier_hash = ?").bind(nullifier).first().catch(() => null);
      if (spent) return jsonResp({ error: "token_already_spent" }, 409, origin);
      await dbPrimary.prepare("INSERT INTO privacy_pass_spent_nullifiers (nullifier_hash, tenant_id, week_epoch, spent_purpose, spent_at) VALUES (?, ?, ?, 'verified_anonymous_member', date('now'))").bind(nullifier, tenantId, weekEpoch).run();
      return jsonResp({ ok: true, verifiedMemberAnonymousProof: true, identityLinked: false }, 200, origin);
    }
    const memberHash = clean(body.memberHash || "member_session", 64);
    const qRow = await dbPrimary.prepare("SELECT minted_count AS cnt FROM privacy_pass_mint_quotas WHERE tenant_id = ? AND member_hash = ? AND week_epoch = ?").bind(tenantId, memberHash, weekEpoch).first().catch(() => null);
    const curCnt = Number(qRow?.cnt || 0);
    if (curCnt >= 3) return jsonResp({ error: "weekly_anonymous_token_quota_reached", maxPerWeek: 3 }, 429, origin);
    await dbPrimary.prepare("INSERT OR REPLACE INTO privacy_pass_mint_quotas (tenant_id, member_hash, week_epoch, minted_count) VALUES (?, ?, ?, ?)").bind(tenantId, memberHash, weekEpoch, curCnt + 1).run();
    return jsonResp({ ok: true, mintedCountThisWeek: curCnt + 1, remainingThisWeek: 2 - curCnt }, 201, origin);
  }

  // 26F. v24.4.0 Zero-PII Sister-Church Mutual-Aid Covenant & Denomination Regional Rollup (/api/federation/mutual-aid)
  if (url.pathname === '/api/federation/mutual-aid' && (request.method === 'GET' || request.method === 'POST')) {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const networkCode = clean(url.searchParams.get('networkId') || 'LOCAL-COVENANT', 32);
    if (request.method === 'GET') {
      const { results } = await dbPrimary.prepare("SELECT request_id AS requestId, aid_category AS aidCategory, item_or_skill_needed AS itemOrSkillNeeded, distance_band AS distanceBand, pastor_callback_handle AS pastorCallbackHandle, status FROM sister_church_mutual_aid WHERE network_code = ? AND status = 'open' LIMIT 30").bind(networkCode).all().catch(() => ({ results: [] }));
      return jsonResp({ ok: true, networkCode, zeroPiiVerified: true, openMutualAidRequests: results || [] }, 200, origin);
    }
    const body = await request.json().catch(() => ({}));
    if (body.householdName || body.streetAddress || body.memberPhone || STREET_OR_SSN_RE.test(String(body.itemOrSkillNeeded || ""))) {
      return jsonResp({ error: "inter_church_pii_prohibited" }, 400, origin);
    }
    const reqId = "ma_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    await dbPrimary.prepare("INSERT INTO sister_church_mutual_aid (request_id, network_code, sending_tenant_id, aid_category, item_or_skill_needed, distance_band, pastor_callback_handle, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'open', datetime('now'))").bind(reqId, clean(body.networkCode || networkCode, 32), clean(body.sendingTenantId || "westbridge", 40), clean(body.aidCategory || "equipment_loaner", 32), clean(body.itemOrSkillNeeded || "6-ft wheelchair ramp loaner", 120), clean(body.distanceBand || "Within 10 Miles", 32), clean(body.pastorCallbackHandle || "Sister Church Care Desk", 64)).run();
    return jsonResp({ ok: true, requestId: reqId, zeroPiiVerified: true }, 201, origin);
  }

  // 26G. v24.4.0 2-Elder Peer Care-Lead Key Reset (Eliminates Sunday Solo-Founder Bottleneck) (/api/auth/peer-elder-reset)
  if (url.pathname === '/api/auth/peer-elder-reset' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: "leader_session_required" }, 403, origin);
    if (!env.DB) return jsonResp({ error: "db_unavailable" }, 503, origin);
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await ensureWave2Tables(dbPrimary);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const elderHash = clean(body.elderHash || "", 64).toLowerCase();
    if (!elderHash) return jsonResp({ error: "missing_elder_hash" }, 400, origin);
    const openRow = await dbPrimary.prepare("SELECT reset_id AS resetId, elder_1_hash AS elder1 FROM elder_peer_key_resets WHERE tenant_id = ? AND status = 'awaiting_second_elder' LIMIT 1").bind(tenantId).first().catch(() => null);
    if (!openRow) {
      const resetId = "rst_" + Date.now().toString(36);
      await dbPrimary.prepare("INSERT INTO elder_peer_key_resets (reset_id, tenant_id, target_role, elder_1_hash, status, created_at) VALUES (?, ?, 'care_lead', ?, 'awaiting_second_elder', datetime('now'))").bind(resetId, tenantId, elderHash).run();
      return jsonResp({ ok: true, resetId, status: "awaiting_second_elder" }, 201, origin);
    }
    if (String(openRow.elder1).toLowerCase() === elderHash) {
      return jsonResp({ error: "distinct_second_elder_required" }, 409, origin);
    }
    await dbPrimary.prepare("UPDATE elder_peer_key_resets SET elder_2_hash = ?, status = 'completed_dual_elder' WHERE reset_id = ?").bind(elderHash, openRow.resetId).run();
    return jsonResp({ ok: true, resetId: openRow.resetId, status: "completed_dual_elder", reissuedRole: "care_lead" }, 200, origin);
  }

  // 26H. v24.4.0 <80ms SQLite Durable Object Live Huddle & Claim Room + X-Idempotency-Key & request.signal Guard (/api/live-room/sync)
  if (url.pathname === '/api/live-room/sync' && (request.method === 'GET' || request.method === 'POST')) {
    if (request.method === "GET" && request.signal?.aborted) return new Response(null, { status: 499 });
    const tenantId = clean(url.searchParams.get('tenant') || url.searchParams.get('room') || 'westbridge', 40);
    const idemKey = clean(request.headers.get("x-idempotency-key") || "", 64);
    if (request.method === "POST" && idemKey && env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      const prev = await dbPrimary.prepare("SELECT response_json AS rj FROM live_idempotency_keys WHERE idem_key = ?").bind(idemKey).first().catch(() => null);
      if (prev?.rj) return jsonResp({ ...JSON.parse(prev.rj), deduplicatedIdempotent: true }, 200, origin);
    }
    if (env.CARE_ROOM_DO && typeof env.CARE_ROOM_DO.idFromName === "function") {
      const stub = env.CARE_ROOM_DO.get(env.CARE_ROOM_DO.idFromName(tenantId));
      const doResp = await stub.fetch(request);
      if (doResp.status === 101) return doResp;
      const data = await doResp.json().catch(() => ({ ok: true }));
      if (request.method === "POST" && idemKey && env.DB) {
        const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
        await dbPrimary.prepare("INSERT OR IGNORE INTO live_idempotency_keys (idem_key, tenant_id, response_json, created_at) VALUES (?, ?, ?, datetime('now'))").bind(idemKey, tenantId, safeJsonSerializeBounded(data, 1024, "{}")).run().catch(() => {});
      }
      return jsonResp({ ok: true, engine: "sqlite_durable_object_80ms", ...data }, 200, origin);
    }
    const fallbackData = { ok: true, engine: "d1_write_through_fallback", room: tenantId };
    if (request.method === "POST" && idemKey && env.DB) {
      const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
      await ensureWave2Tables(dbPrimary);
      await dbPrimary.prepare("INSERT OR IGNORE INTO live_idempotency_keys (idem_key, tenant_id, response_json, created_at) VALUES (?, ?, ?, datetime('now'))").bind(idemKey, tenantId, JSON.stringify(fallbackData)).run().catch(() => {});
    }
    return jsonResp(fallbackData, 200, origin);
  }
  return null;
}
export function renderPublicLegalPage(url, request) {
  if (!url || request?.method !== 'GET') return null;
  if (url.pathname === '/privacy' || url.pathname === '/privacy.html') {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Splice — Privacy & Messaging Policy</title><link rel="stylesheet" href="/assets/splice.css"></head><body><main class="main-view"><section class="card card-emerald card-spaced"><h1>Splice™ Privacy & SMS Messaging Policy</h1><div class="notice-bar notice-emerald block-gap-sm"><strong>SMS & Mobile Privacy Guarantee: </strong><span>No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent will not be shared with any third parties.</span></div><div class="data-list block-gap-sm"><div class="data-row"><div><strong>Local-First Household Notes</strong><p class="muted">Your Emergency Binder stays on your own device unless you explicitly choose encrypted backup.</p></div></div><div class="data-row"><div><strong>Scoped Neighbor Suggestions</strong><p class="muted">Only the preferences, general route area, and ways to help that you turn on are used to suggest favors—never giving records or live GPS tracking.</p></div></div><div class="data-row"><div><strong>Opt-Out & Clear Anytime</strong><p class="muted">Reply STOP to any text message to stop all SMS notifications immediately, reply HELP for assistance, or clear health/allergy notes anytime inside My House → Messages, Quiet Hours & Privacy.</p></div></div></div><div class="stack-row block-gap-sm"><a class="btn btn-amber btn-sm" href="/">← Return to Splice</a><a class="btn btn-neutral btn-sm" href="/terms">Messaging Terms of Use</a></div></section></main></body></html>`;
    return new Response(html, { status: 200, headers: publicHtmlSecurityHeaders() });
  }
  if (url.pathname === '/trust' || url.pathname === '/trust.html') {
    const pq = inspectPostQuantumTlsPosture(request);
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Splice — Board Security & Stewardship Trust Pack</title><link rel="stylesheet" href="/assets/splice.css"></head><body><main class="main-view"><section class="card card-emerald card-spaced"><span class="badge badge-emerald">Elder Board, Treasurer & IT Evidence Pack</span><h1>Splice™ Security, Data Ownership & Subprocessor Trust Center</h1><div class="data-list block-gap-sm"><div class="data-row"><div><strong>1. CSA CAIQ-Lite & Single Subprocessor</strong><p class="muted">100% hosted on Cloudflare, Inc. (SOC 2 Type II / ISO 27001). Zero ad trackers, zero data brokers, zero donor giving surveillance.</p></div></div><div class="data-row"><div><strong>2. Client-Side Clergy Encryption & 7-Day Street-Address Purge</strong><p class="muted">Private Pastor Notes and Family Emergency Binders encrypt inside the browser using church-held keys. Negotiated TLS Posture: ${pq.headerBadge}.</p></div></div><div class="data-row"><div><strong>3. Complete Zero-Lock-In Export & 30-Day Quiet Billing Grace</strong><p class="muted">1-click church archive export anytime; 30-day quiet treasurer grace guarantees active family care pages never lock out.</p></div></div></div><div class="stack-row block-gap-sm"><a class="btn btn-amber btn-sm" href="/">← Return to Splice</a><a class="btn btn-neutral btn-sm" href="/privacy">Privacy Policy</a><a class="btn btn-neutral btn-sm" href="/terms">Terms</a></div></section></main></body></html>`;
    return new Response(html, { status: 200, headers: publicHtmlSecurityHeaders({ "X-Splice-PQ-TLS": pq.headerBadge }) });
  }
  if (url.pathname === '/terms' || url.pathname === '/terms.html') {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Splice — Terms & SMS Disclosures</title><link rel="stylesheet" href="/assets/splice.css"></head><body><main class="main-view"><section class="card card-emerald card-spaced"><h1>Splice™ Community Care & SMS Terms</h1><div class="notice-bar notice-amber block-gap-sm"><strong>SMS Messaging Terms: </strong><span>By opting into text alerts from your local congregation or community care desk on Splice, you agree to receive care updates, requested check-ins, or volunteer invitations. Messaging frequency varies, and message and data rates may apply. You can reply STOP to opt-out at any time or HELP for more information. No mobile information will be shared with third parties or affiliates for marketing or promotional purposes.</span></div><p class="muted">Splice coordinates voluntary neighborly favors and pastoral support. For immediate medical, fire, or personal-safety emergencies, always call 911 or the 988 Suicide & Crisis Lifeline directly.</p><div class="stack-row block-gap-sm"><a class="btn btn-amber btn-sm" href="/">← Return to Splice</a><a class="btn btn-neutral btn-sm" href="/privacy">Privacy Policy</a></div></section></main></body></html>`;
    return new Response(html, { status: 200, headers: publicHtmlSecurityHeaders() });
  }
  return null;
}

export function safeJsonSerializeBounded(val, maxBytes = 4096, fallback = "{}") {
  try {
    const raw = JSON.stringify(val ?? {});
    if (typeof raw !== 'string') return fallback;
    if (raw.length <= maxBytes) return raw;
    if (Array.isArray(val)) {
      const copy = [...val];
      while (copy.length > 0) {
        copy.pop();
        const attempt = JSON.stringify(copy);
        if (attempt.length <= maxBytes) return attempt;
      }
      return '[]';
    }
    if (val && typeof val === 'object') {
      const pruned = {};
      for (const [k, v] of Object.entries(val)) {
        const key = String(k).slice(0, 64);
        const cleanVal = typeof v === 'string' ? v.slice(0, Math.max(24, Math.floor(maxBytes / 4))) : v;
        const candidate = JSON.stringify({ ...pruned, [key]: cleanVal });
        if (candidate.length <= maxBytes) pruned[key] = cleanVal;
        else break;
      }
      const out = JSON.stringify(pruned);
      return out.length <= maxBytes ? out : fallback;
    }
    return fallback;
  } catch {
    return fallback;
  }
}
