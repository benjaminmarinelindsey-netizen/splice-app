-- Splice v23.0.0 (Waves 2-6): Atomic Seat Claims, Double-Blind Warm Intros, Prayer Glows & Zero-Knowledge Encrypted Binder Vaults
CREATE TABLE IF NOT EXISTS care_seat_claims (
  tenant_id TEXT NOT NULL,
  seat_id TEXT NOT NULL,
  surface_type TEXT NOT NULL DEFAULT 'favor',
  claimed_by_hash TEXT NOT NULL,
  claimed_by_label TEXT NOT NULL DEFAULT 'A Church Neighbor',
  buddy_apprentice INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'claimed',
  version INTEGER NOT NULL DEFAULT 1,
  claimed_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, seat_id)
);
CREATE INDEX IF NOT EXISTS idx_seat_claims_tenant_status ON care_seat_claims (tenant_id, status, updated_at);

CREATE TABLE IF NOT EXISTS warm_intro_requests (
  intro_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  skill_signal_id TEXT NOT NULL,
  skill_label TEXT NOT NULL,
  target_member_hash TEXT NOT NULL,
  target_display_label TEXT NOT NULL,
  context_note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_by_role TEXT NOT NULL DEFAULT 'pastor',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  responded_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_warm_intros_tenant_status ON warm_intro_requests (tenant_id, status, created_at);

CREATE TABLE IF NOT EXISTS porch_prayer_glows (
  tenant_id TEXT NOT NULL,
  prayer_id TEXT NOT NULL,
  pray_count INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, prayer_id)
);

CREATE TABLE IF NOT EXISTS encrypted_binder_vaults (
  tenant_id TEXT NOT NULL,
  owner_hash TEXT NOT NULL,
  epoch INTEGER NOT NULL DEFAULT 1,
  iv_b64 TEXT NOT NULL,
  ciphertext_b64 TEXT NOT NULL,
  slots_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, owner_hash)
);
