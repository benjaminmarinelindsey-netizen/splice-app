-- Splice v24.0.1 (Wave 2): Ordained-Clergy E2EE Sanctuary Vaults & Multi-Season Care Tide Sync
CREATE TABLE IF NOT EXISTS pastor_sanctuary_keys (
  tenant_id TEXT PRIMARY KEY,
  public_jwk_json TEXT NOT NULL,
  wrapped_priv_slots_json TEXT NOT NULL,
  posture_line TEXT NOT NULL DEFAULT '',
  sabbatical_banner TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pastor_sanctuary_notes (
  claim_hash TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  topic_code TEXT NOT NULL DEFAULT 'general_pastoral',
  listener_pref TEXT NOT NULL DEFAULT 'any_pastor',
  peer_walked_opt_in INTEGER NOT NULL DEFAULT 0,
  eph_pub_jwk_json TEXT NOT NULL,
  iv_b64 TEXT NOT NULL,
  ciphertext_b64 TEXT NOT NULL,
  reply_iv_b64 TEXT NOT NULL DEFAULT '',
  reply_ciphertext_b64 TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'unread',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  replied_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_sanctuary_notes_tenant_status ON pastor_sanctuary_notes (tenant_id, status, created_at);

CREATE TABLE IF NOT EXISTS care_tide_date_sync (
  sync_token TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL DEFAULT 'westbridge',
  season_template TEXT NOT NULL DEFAULT 'recovery_14d',
  dates_boolean_json TEXT NOT NULL DEFAULT '{}',
  journal_public_json TEXT NOT NULL DEFAULT '[]',
  chime_last_at TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
