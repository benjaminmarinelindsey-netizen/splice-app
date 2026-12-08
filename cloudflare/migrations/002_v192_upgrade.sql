-- ============================================================================
-- Splice™ Live D1 Upgrade Migration -> v19.2
-- Aligned to live care_events, care_pages, and keep_separate_pairs schemas
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Add only the missing v19.2 columns to live care_events
ALTER TABLE care_events ADD COLUMN lane TEXT NOT NULL DEFAULT 'help';
ALTER TABLE care_events ADD COLUMN is_proxy INTEGER NOT NULL DEFAULT 0;
ALTER TABLE care_events ADD COLUMN proxy_consented INTEGER NOT NULL DEFAULT 1;
ALTER TABLE care_events ADD COLUMN is_motorized INTEGER NOT NULL DEFAULT 0;
ALTER TABLE care_events ADD COLUMN workflow_instance_id TEXT;
ALTER TABLE care_events ADD COLUMN metadata_json TEXT;
ALTER TABLE care_events ADD COLUMN escalated_at TEXT;

CREATE INDEX IF NOT EXISTS idx_care_events_purge
  ON care_events(address_purge_at);

-- 2. Add missing v19.1/v19.2 columns to live care_pages
ALTER TABLE care_pages ADD COLUMN freezer_full INTEGER NOT NULL DEFAULT 0;
ALTER TABLE care_pages ADD COLUMN low_energy_day INTEGER NOT NULL DEFAULT 0;
ALTER TABLE care_pages ADD COLUMN slots_json TEXT NOT NULL DEFAULT '[]';

-- 3. Create new v19.2 automation & governance tables
CREATE TABLE IF NOT EXISTS tenant_configs (
  tenant_id TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  config_json TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS member_pace (
  member_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  preferred_lang TEXT NOT NULL DEFAULT 'en'
    CHECK (preferred_lang IN ('en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh', 'kar', 'om', 'uk')),
  monthly_cap INTEGER NOT NULL DEFAULT 2 CHECK (monthly_cap BETWEEN 0 AND 12),
  serves_this_month INTEGER NOT NULL DEFAULT 0,
  serves_last_14d INTEGER NOT NULL DEFAULT 0,
  sabbath_day TEXT NOT NULL DEFAULT 'Sunday',
  quiet_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (member_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS guest_welcomes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  contact_channel TEXT NOT NULL,
  contact_hash TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'web_porch',
  requested_gift TEXT,
  status TEXT NOT NULL DEFAULT 'unassigned',
  follow_up_due_at TEXT NOT NULL,
  no_ask_until TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_guest_due
  ON guest_welcomes(tenant_id, status, follow_up_due_at);

CREATE TABLE IF NOT EXISTS long_tail_anchors (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  source_event_id TEXT NOT NULL,
  anchor_label TEXT NOT NULL,
  household_label TEXT NOT NULL,
  due_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_anchors_due
  ON long_tail_anchors(status, due_at);

CREATE TABLE IF NOT EXISTS screening_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL,
  clearance_tier TEXT NOT NULL,
  verified_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  nudge_sent_at TEXT
);

CREATE TABLE IF NOT EXISTS shed_loans (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  borrower_label TEXT NOT NULL,
  is_motorized INTEGER NOT NULL DEFAULT 0,
  due_back_at TEXT NOT NULL,
  returned_at TEXT,
  nudge_sent_at TEXT
);

CREATE TABLE IF NOT EXISTS automation_tasks (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  task_type TEXT NOT NULL,
  ref_id TEXT NOT NULL,
  practice_mode INTEGER NOT NULL DEFAULT 1,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_automation_tasks_tenant
  ON automation_tasks(tenant_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS watchdog_checks (
  id TEXT PRIMARY KEY,
  resource_url TEXT NOT NULL,
  http_status INTEGER NOT NULL,
  ok INTEGER NOT NULL,
  checked_at TEXT NOT NULL DEFAULT (datetime('now'))
);