-- ============================================================================
-- Splice™ v21.0 Additive Living-Body Graph & Acuity-Capacity Schema (D1 SQLite)
-- Non-destructive overlay alongside v20.5.0 tables; zero OFFSET keyset indexed.
-- ============================================================================

CREATE TABLE IF NOT EXISTS body_graph_nodes (
  node_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_hash TEXT NOT NULL,
  entity_type TEXT NOT NULL
    CHECK (entity_type IN ('person','household','skill','asset','need','space','civic','season')),
  taxonomy_code TEXT NOT NULL,
  label TEXT NOT NULL,
  attributes_json TEXT NOT NULL DEFAULT '{}',
  visibility_tier TEXT NOT NULL DEFAULT 'care_match'
    CHECK (visibility_tier IN ('pastor_clergy','care_lead','care_match','church_body')),
  is_health_signal INTEGER NOT NULL DEFAULT 0 CHECK (is_health_signal IN (0, 1)),
  smart_match_paused INTEGER NOT NULL DEFAULT 0 CHECK (smart_match_paused IN (0, 1)),
  confidence REAL NOT NULL DEFAULT 1.0 CHECK (confidence BETWEEN 0.0 AND 1.0),
  h3_corridor TEXT,
  expires_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_bgn_keyset
  ON body_graph_nodes(tenant_id, node_id);

CREATE INDEX IF NOT EXISTS idx_bgn_corridor_match
  ON body_graph_nodes(tenant_id, h3_corridor, entity_type, visibility_tier);

CREATE INDEX IF NOT EXISTS idx_bgn_owner_health
  ON body_graph_nodes(tenant_id, owner_hash, is_health_signal);

CREATE TABLE IF NOT EXISTS body_graph_edges (
  edge_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_hash TEXT NOT NULL,
  src_node_id TEXT NOT NULL,
  edge_verb TEXT NOT NULL
    CHECK (edge_verb IN (
      'OFFERS','KNOWS','TEACHES','WANTS_TO_LEARN','PASSES_CORRIDOR','PASSES_STORE',
      'EXPERIENCING_SEASON','WALKED_READY','WALKED_HEALING','CHOSEN_KIN',
      'KEEP_SEPARATE','PACT_COHORT','TRUSTS'
    )),
  dst_node_id TEXT NOT NULL,
  weight REAL NOT NULL DEFAULT 1.0,
  consent_scope TEXT NOT NULL DEFAULT 'ask_first',
  is_health_signal INTEGER NOT NULL DEFAULT 0 CHECK (is_health_signal IN (0, 1)),
  valid_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, src_node_id, edge_verb, dst_node_id)
);

CREATE INDEX IF NOT EXISTS idx_bge_src
  ON body_graph_edges(tenant_id, src_node_id, edge_verb);

CREATE INDEX IF NOT EXISTS idx_bge_dst
  ON body_graph_edges(tenant_id, dst_node_id, edge_verb);

CREATE INDEX IF NOT EXISTS idx_bge_owner_health
  ON body_graph_edges(tenant_id, owner_hash, is_health_signal);

CREATE TABLE IF NOT EXISTS care_team_capacity (
  member_hash TEXT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  responsibility_tier TEXT NOT NULL DEFAULT 'care_helper'
    CHECK (responsibility_tier IN ('ordained_pastor','elder_deacon','care_helper','phone_encourager','apprentice')),
  monthly_points_max REAL NOT NULL DEFAULT 15.0 CHECK (monthly_points_max BETWEEN 0.0 AND 120.0),
  points_allocated REAL NOT NULL DEFAULT 0.0,
  max_acuity_willing REAL NOT NULL DEFAULT 4.5 CHECK (max_acuity_willing IN (1.0, 2.5, 4.5, 8.0)),
  home_h3 TEXT,
  work_h3 TEXT,
  max_drive_mins INTEGER NOT NULL DEFAULT 20,
  spoken_langs_json TEXT NOT NULL DEFAULT '["en"]',
  clearance_tier TEXT NOT NULL DEFAULT 'general',
  driver_attested INTEGER NOT NULL DEFAULT 0 CHECK (driver_attested IN (0, 1)),
  apprentice_mentor_hash TEXT,
  pouring_in_anchor INTEGER NOT NULL DEFAULT 0 CHECK (pouring_in_anchor IN (0, 1)),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (member_hash, tenant_id)
);

CREATE INDEX IF NOT EXISTS idx_ctc_tenant_active
  ON care_team_capacity(tenant_id, active, responsibility_tier);

CREATE TABLE IF NOT EXISTS household_acuity_state (
  household_hash TEXT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  household_label TEXT NOT NULL,
  h3_corridor TEXT,
  acuity_points REAL NOT NULL DEFAULT 1.0 CHECK (acuity_points BETWEEN 1.0 AND 12.0),
  acuity_reason_code TEXT NOT NULL DEFAULT 'steady_rhythm',
  assigned_primary_hash TEXT,
  assigned_backup_hash TEXT,
  next_decay_at TEXT,
  decay_target_points REAL NOT NULL DEFAULT 1.0,
  last_meaningful_touch_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (household_hash, tenant_id)
);

CREATE INDEX IF NOT EXISTS idx_has_tenant_primary
  ON household_acuity_state(tenant_id, assigned_primary_hash, acuity_points DESC);

CREATE TABLE IF NOT EXISTS action_recipe_runs (
  run_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  recipe_id TEXT NOT NULL,
  recipe_version TEXT NOT NULL DEFAULT '21.0',
  household_hash TEXT NOT NULL,
  acuity_points REAL NOT NULL,
  decision_trace_json TEXT NOT NULL,
  leader_overridden INTEGER NOT NULL DEFAULT 0 CHECK (leader_overridden IN (0, 1)),
  override_reason TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','completed','cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_arr_tenant_status
  ON action_recipe_runs(tenant_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS recipe_seat_assignments (
  seat_run_id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL REFERENCES action_recipe_runs(run_id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  seat_id TEXT NOT NULL,
  role_title TEXT NOT NULL,
  care_points_cost REAL NOT NULL DEFAULT 1.5,
  whisper_candidates_json TEXT NOT NULL DEFAULT '[]',
  claimed_by_hash TEXT,
  status TEXT NOT NULL DEFAULT 'whisper_stage_1'
    CHECK (status IN ('whisper_stage_1','whisper_stage_2','escalated_backup','claimed','completed')),
  stage_2_due_at TEXT NOT NULL,
  escalate_due_at TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rsa_due
  ON recipe_seat_assignments(status, stage_2_due_at, escalate_due_at);

CREATE TABLE IF NOT EXISTS peer_gift_endorsements (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  recipient_hash TEXT NOT NULL,
  endorser_hash TEXT NOT NULL,
  taxonomy_code TEXT NOT NULL,
  gift_label TEXT NOT NULL,
  context_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_recipient'
    CHECK (status IN ('pending_recipient','accepted','dismissed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pge_recipient
  ON peer_gift_endorsements(tenant_id, recipient_hash, status);
