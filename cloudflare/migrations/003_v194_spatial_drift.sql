-- Splice v19.4 Migration 003: Mission Field Phase 2 (H3 Privacy) & Shepherd's Watch Drift Engine
-- Strict Privacy Rules: Zero street coordinates, zero under-13 PII, zero financial giving columns.

CREATE TABLE IF NOT EXISTS member_spatial_cells (
  tenant_id TEXT NOT NULL,
  member_hash TEXT NOT NULL,
  h3_res8 TEXT NOT NULL,
  h3_res7 TEXT NOT NULL,
  corridor_id TEXT NOT NULL,
  has_shed_gear INTEGER NOT NULL DEFAULT 0,
  has_open_table INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (tenant_id, member_hash)
);

CREATE TABLE IF NOT EXISTS h3_spatial_snapshots (
  tenant_id TEXT NOT NULL,
  h3_cell TEXT NOT NULL,
  layer_type TEXT NOT NULL,          -- 'readiness' (k>=5) | 'crisis' (k>=11)
  banded_count TEXT NOT NULL,        -- e.g., '5-9', '10-19', '11-19', 'Suppressed'
  suppressed INTEGER NOT NULL DEFAULT 0,
  computed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (tenant_id, h3_cell, layer_type)
);

CREATE TABLE IF NOT EXISTS household_rhythm_baselines (
  tenant_id TEXT NOT NULL,
  household_hash TEXT NOT NULL,
  corridor_id TEXT NOT NULL DEFAULT 'central',
  baseline_90d_weekly REAL NOT NULL DEFAULT 1.0,
  current_28d_weekly REAL NOT NULL DEFAULT 1.0,
  blockout_until TEXT,
  quiet_until TEXT,
  space_honored INTEGER NOT NULL DEFAULT 0,
  drift_stage TEXT NOT NULL DEFAULT 'steady',  -- 'steady' | 'before' | 'during' | 'after'
  last_alerted_at TEXT,
  last_evaluated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (tenant_id, household_hash)
);

CREATE INDEX IF NOT EXISTS idx_spatial_cells_tenant_h3
  ON member_spatial_cells (tenant_id, h3_res8);

CREATE INDEX IF NOT EXISTS idx_spatial_snapshots_tenant_layer
  ON h3_spatial_snapshots (tenant_id, layer_type);

CREATE INDEX IF NOT EXISTS idx_rhythm_baselines_tenant_stage
  ON household_rhythm_baselines (tenant_id, drift_stage, space_honored);