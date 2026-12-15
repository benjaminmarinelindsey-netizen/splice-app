-- Splice v24.4.0 (Build D — Final Pre-Freeze): Fiduciary FASB/4958 Audit, Zero-PII Duplicate-Invoice Hashes, Closed-Loop Referrals, Lone-Visitor Timer, Unlinkable Privacy-Pass Nullifiers, Sister-Church Mutual Aid & 2-Elder Peer Key Reset
CREATE TABLE IF NOT EXISTS fiduciary_disbursement_audits (
  audit_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  verify_token TEXT NOT NULL DEFAULT '',
  net_asset_class TEXT NOT NULL DEFAULT 'with_donor_restrictions',
  amount_cents INTEGER NOT NULL DEFAULT 0,
  initiator_hash TEXT NOT NULL,
  elder_approver_1_hash TEXT NOT NULL,
  elder_approver_2_hash TEXT NOT NULL DEFAULT '',
  bank_reconciler_hash TEXT NOT NULL DEFAULT '',
  insider_conflict_flagged INTEGER NOT NULL DEFAULT 0,
  independent_board_recusal INTEGER NOT NULL DEFAULT 0,
  duplicate_invoice_sha256 TEXT NOT NULL DEFAULT '',
  reconcile_status TEXT NOT NULL DEFAULT 'approved_pending_remit',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_fiduciary_dup_invoice ON fiduciary_disbursement_audits (duplicate_invoice_sha256);

CREATE TABLE IF NOT EXISTS closed_loop_warm_referrals (
  ticket_code TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  partner_category TEXT NOT NULL DEFAULT 'caa_liheap',
  partner_label TEXT NOT NULL,
  corridor_label TEXT NOT NULL DEFAULT 'Local Area',
  outcome_status TEXT NOT NULL DEFAULT 'referred',
  backstop_triggered INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_closed_loop_tenant ON closed_loop_warm_referrals (tenant_id, outcome_status);

CREATE TABLE IF NOT EXISTS lone_visitor_safety_timers (
  visit_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  visitor_hash TEXT NOT NULL,
  corridor_label TEXT NOT NULL DEFAULT 'Local Area',
  expected_minutes INTEGER NOT NULL DEFAULT 30,
  status TEXT NOT NULL DEFAULT 'active_in_visit',
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  checked_out_at TEXT
);

CREATE TABLE IF NOT EXISTS campus_emergency_pins (
  pin_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  kit_kind TEXT NOT NULL DEFAULT 'aed_defibrillator',
  room_location TEXT NOT NULL,
  cabinet_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS privacy_pass_mint_quotas (
  tenant_id TEXT NOT NULL,
  member_hash TEXT NOT NULL,
  week_epoch TEXT NOT NULL,
  minted_count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, member_hash, week_epoch)
);

CREATE TABLE IF NOT EXISTS privacy_pass_spent_nullifiers (
  nullifier_hash TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  week_epoch TEXT NOT NULL,
  spent_purpose TEXT NOT NULL DEFAULT 'anonymous_verified_member_note',
  spent_at TEXT NOT NULL DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS sister_church_mutual_aid (
  request_id TEXT PRIMARY KEY,
  network_code TEXT NOT NULL,
  sending_tenant_id TEXT NOT NULL,
  aid_category TEXT NOT NULL,
  item_or_skill_needed TEXT NOT NULL,
  distance_band TEXT NOT NULL DEFAULT 'Within 10 Miles',
  pastor_callback_handle TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sister_mutual_aid_net ON sister_church_mutual_aid (network_code, status);

CREATE TABLE IF NOT EXISTS tenant_billing_exemptions (
  tenant_id TEXT PRIMARY KEY,
  billing_cycle TEXT NOT NULL DEFAULT 'annual_ach_check',
  plan_code TEXT NOT NULL DEFAULT 'founding_19',
  tax_exempt_501c3_attested INTEGER NOT NULL DEFAULT 1,
  state_code TEXT NOT NULL DEFAULT 'MN',
  exemption_cert_ref TEXT NOT NULL DEFAULT '',
  grace_started_at TEXT NOT NULL DEFAULT '',
  live_sealed INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS elder_peer_key_resets (
  reset_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'care_lead',
  elder_1_hash TEXT NOT NULL,
  elder_2_hash TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'awaiting_second_elder',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS live_idempotency_keys (
  idem_key TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  response_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);