-- ============================================================================
-- Splice™ v19.8 — Chunk 2A Idempotent Migration
-- Adds synced .ics church calendar events, read-only connector metadata,
-- and signed HMAC webhook replay-protection receipts (Zero PII, Zero Giving).
-- ============================================================================

CREATE TABLE IF NOT EXISTS church_calendar_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  uid_hash TEXT NOT NULL,
  title TEXT NOT NULL,
  location_label TEXT,
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  all_day INTEGER NOT NULL DEFAULT 0,
  category_tag TEXT NOT NULL DEFAULT 'church_event',
  source_url_hash TEXT,
  synced_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, uid_hash, starts_at)
);

CREATE INDEX IF NOT EXISTS idx_church_cal_tenant_start
  ON church_calendar_events(tenant_id, starts_at ASC);

CREATE TABLE IF NOT EXISTS church_connector_configs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  provider_id TEXT NOT NULL,
  sync_mode TEXT NOT NULL DEFAULT 'read_only',
  ics_url TEXT,
  last_sync_at TEXT,
  last_sync_status TEXT,
  records_imported INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, provider_id)
);

CREATE TABLE IF NOT EXISTS webhook_receipts (
  receipt_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_webhook_receipts_expires
  ON webhook_receipts(expires_at);