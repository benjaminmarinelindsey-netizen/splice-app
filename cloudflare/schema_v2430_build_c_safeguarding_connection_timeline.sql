-- Splice v24.3.0 (Build C): Pew Safeguarding Velocity, Day-Of Porch Relay, Owner-Minted Crisis Quarterback, Leader-Only Care Story Timeline & Beyond-the-Walls Deacon Flock
CREATE TABLE IF NOT EXISTS helper_household_velocity (
  tenant_id TEXT NOT NULL,
  helper_hash TEXT NOT NULL,
  household_ref TEXT NOT NULL,
  claim_count_30d INTEGER NOT NULL DEFAULT 1,
  last_claimed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, helper_hash, household_ref)
);

CREATE TABLE IF NOT EXISTS day_of_stop_relays (
  tenant_id TEXT NOT NULL,
  stop_id TEXT NOT NULL,
  is_ride_critical INTEGER NOT NULL DEFAULT 0,
  confirm_status TEXT NOT NULL DEFAULT 'pending',
  relay_chip TEXT NOT NULL DEFAULT '',
  dates_shifted_hours INTEGER NOT NULL DEFAULT 0,
  due_at TEXT NOT NULL DEFAULT (datetime('now', '+4 hours')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, stop_id)
);

CREATE TABLE IF NOT EXISTS crisis_quarterback_tokens (
  qb_token TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  owner_member_hash TEXT NOT NULL,
  quarterback_label TEXT NOT NULL,
  scope_json TEXT NOT NULL DEFAULT '{"meals":true,"errands":true,"comfortBoundaries":true,"canReadPastorNotes":false,"canReadEmergencyBinder":false}',
  revoked INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL DEFAULT (datetime('now', '+14 days')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_qb_tokens_tenant ON crisis_quarterback_tokens (tenant_id, revoked);

CREATE TABLE IF NOT EXISTS leader_household_timelines (
  entry_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  household_key TEXT NOT NULL,
  household_label TEXT NOT NULL,
  event_kind TEXT NOT NULL DEFAULT 'care_touch',
  summary_line TEXT NOT NULL,
  next_milestone_date TEXT NOT NULL DEFAULT '',
  recorded_by_role TEXT NOT NULL DEFAULT 'pastor',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_leader_timeline_hh ON leader_household_timelines (tenant_id, household_key, created_at);

CREATE TABLE IF NOT EXISTS deacon_beyond_walls_flock (
  member_slot_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  flock_group TEXT NOT NULL DEFAULT 'Deacon Flock A (8 Names)',
  first_label TEXT NOT NULL,
  setting_kind TEXT NOT NULL DEFAULT 'nursing_care',
  comfort_cue TEXT NOT NULL DEFAULT '',
  sacramental_communion_requested INTEGER NOT NULL DEFAULT 0,
  assigned_deacon_label TEXT NOT NULL DEFAULT 'Deacon Team',
  last_visit_at TEXT NOT NULL DEFAULT (date('now'))
);
CREATE INDEX IF NOT EXISTS idx_beyond_walls_tenant ON deacon_beyond_walls_flock (tenant_id, setting_kind);