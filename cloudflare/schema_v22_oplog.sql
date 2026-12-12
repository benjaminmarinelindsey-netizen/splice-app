-- ============================================================================
-- Splice™ v22.0 Additive Delta Op-Log & Porch-Pass Projection Schema (D1 SQLite)
-- Atomic via env.DB.batch(); deduplicated by (tenant_id, owner_hash, op_id).
-- ============================================================================

CREATE TABLE IF NOT EXISTS porch_signal_oplog (
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  owner_hash TEXT NOT NULL,
  op_id TEXT NOT NULL,
  epoch INTEGER NOT NULL DEFAULT 1 CHECK (epoch >= 1),
  seq INTEGER NOT NULL CHECK (seq >= 1),
  op_verb TEXT NOT NULL
    CHECK (op_verb IN ('EQUIP','PAUSE','UNEQUIP','SET_TRIAD','SET_LOCK','SET_SCENE','SET_META','WIPE_HEALTH_EPOCH')),
  signal_id TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  is_health_signal INTEGER NOT NULL DEFAULT 0 CHECK (is_health_signal IN (0, 1)),
  client_ts TEXT NOT NULL,
  server_received_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, owner_hash, op_id)
);

CREATE INDEX IF NOT EXISTS idx_pso_owner_epoch_seq
  ON porch_signal_oplog(tenant_id, owner_hash, epoch, seq ASC);

CREATE INDEX IF NOT EXISTS idx_pso_owner_health
  ON porch_signal_oplog(tenant_id, owner_hash, is_health_signal);

CREATE TABLE IF NOT EXISTS porch_pass_projection (
  owner_hash TEXT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  current_epoch INTEGER NOT NULL DEFAULT 1,
  last_seq INTEGER NOT NULL DEFAULT 0,
  life_scene TEXT NOT NULL DEFAULT 'open_porch'
    CHECK (life_scene IN ('open_porch','thin_margin','away_sabbatical','heavy_season')),
  equipped_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (owner_hash, tenant_id)
);
