-- Splice v24.2.0 (Build B): Congregation Tempo, Bulletin Snap Staging, Inbound Email Triage, RFC 8058 Suppression & Offline QR Bucket-Brigade Sync
CREATE TABLE IF NOT EXISTS congregation_tempo_states (
  tenant_id TEXT PRIMARY KEY,
  country_code TEXT NOT NULL DEFAULT 'US',
  postal_code TEXT NOT NULL DEFAULT '55376',
  active_tempo TEXT NOT NULL DEFAULT 'normal',
  zero_contact_cooler INTEGER NOT NULL DEFAULT 0,
  smoke_aqi INTEGER NOT NULL DEFAULT 35,
  weather_alert_summary TEXT NOT NULL DEFAULT '',
  respiratory_level TEXT NOT NULL DEFAULT 'moderate',
  sanctuary_closed_phone_tree INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS staged_bulletin_extractions (
  extract_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  source_kind TEXT NOT NULL DEFAULT 'bulletin_photo',
  item_category TEXT NOT NULL DEFAULT 'gathering',
  title TEXT NOT NULL,
  when_label TEXT NOT NULL DEFAULT 'This Week',
  confidence_pct INTEGER NOT NULL DEFAULT 92,
  review_status TEXT NOT NULL DEFAULT 'pending_leader_review',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bulletin_extract_tenant ON staged_bulletin_extractions (tenant_id, review_status);

CREATE TABLE IF NOT EXISTS inbound_email_triage_queue (
  triage_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  sender_masked TEXT NOT NULL,
  subject_clean TEXT NOT NULL,
  routed_lane TEXT NOT NULL DEFAULT 'practical_favor',
  urgency_tier TEXT NOT NULL DEFAULT 'within_24h',
  human_owner_role TEXT NOT NULL DEFAULT 'care_lead',
  status TEXT NOT NULL DEFAULT 'staged',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_email_triage_tenant ON inbound_email_triage_queue (tenant_id, status);

CREATE TABLE IF NOT EXISTS email_suppression_list (
  tenant_id TEXT NOT NULL,
  recipient_hash TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT 'one_click_rfc8058',
  unsub_token TEXT NOT NULL DEFAULT '',
  suppressed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, recipient_hash)
);

CREATE TABLE IF NOT EXISTS qr_bucket_brigade_ops (
  op_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  disaster_epoch TEXT NOT NULL,
  lamport_seq INTEGER NOT NULL DEFAULT 1,
  kind TEXT NOT NULL DEFAULT 'welfare_accounted',
  household_code TEXT NOT NULL,
  status_note TEXT NOT NULL,
  signer_role TEXT NOT NULL DEFAULT 'care_lead',
  sig_hex TEXT NOT NULL,
  synced_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_qr_brigade_tenant ON qr_bucket_brigade_ops (tenant_id, disaster_epoch);