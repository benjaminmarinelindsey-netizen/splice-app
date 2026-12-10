-- ============================================================================
-- Splice™ v20.3 — Production Cloudflare D1 Schema (SQLite)
-- Zero-PII-by-Default · Multi-Tenant Isolation · Optimistic Concurrency
-- 7-Day Address Auto-Purge · Keep-Separate · Burnout/Sabbath Enforcement
-- IRS Pub. 3833 7-Year Benevolence Separation · Treas. Reg. 1.62-2 <= $50 Receipts
-- Restored Good News Proxy-Safety Queue · Zero-Login Care Page Shadow-Holds
-- FCC Nov 2026 TCPA Compliance · Hardened .ics Sync & R2 Spatial Pack Manifests
-- ============================================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  state_code TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'America/Chicago',
  size_tier TEXT NOT NULL DEFAULT 'midsize',
  care_phone TEXT,
  brand_color TEXT DEFAULT '#235347',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tenant_configs (
  tenant_id TEXT PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
  config_json TEXT NOT NULL,
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS care_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  lane TEXT NOT NULL DEFAULT 'help',
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  requester_user_id TEXT,
  claimed_by_name TEXT,
  claimed_by_user_id TEXT,
  claimed_at TEXT,
  escalated_at TEXT,
  window_label TEXT,
  street_address TEXT,
  address_purge_at TEXT,
  is_proxy INTEGER NOT NULL DEFAULT 0,
  proxy_consented INTEGER NOT NULL DEFAULT 1,
  is_motorized INTEGER NOT NULL DEFAULT 0,
  workflow_instance_id TEXT,
  metadata_json TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_care_events_tenant_status
  ON care_events(tenant_id, status, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_care_events_purge
  ON care_events(address_purge_at);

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

CREATE TABLE IF NOT EXISTS keep_separate_pairs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_a_id TEXT NOT NULL,
  user_b_id TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'member_private',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tenant_id, user_a_id, user_b_id)
);

CREATE INDEX IF NOT EXISTS idx_keep_separate_lookup
  ON keep_separate_pairs(tenant_id, user_a_id, user_b_id);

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

CREATE TABLE IF NOT EXISTS care_pages (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  public_share_token TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  season_type TEXT NOT NULL,
  neighborhood_label TEXT NOT NULL,
  allergy_notice TEXT,
  porch_instructions TEXT,
  freezer_full INTEGER NOT NULL DEFAULT 0,
  low_energy_day INTEGER NOT NULL DEFAULT 0,
  slots_json TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS care_page_shadow_holds (
  id TEXT PRIMARY KEY,
  care_page_id TEXT NOT NULL REFERENCES care_pages(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  slot_id TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  contact_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_captain'
    CHECK (status IN ('pending_captain', 'confirmed', 'released')),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_shadow_holds_page
  ON care_page_shadow_holds(care_page_id, status);

CREATE TABLE IF NOT EXISTS good_news_posts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'Answered Prayer',
  author_label TEXT NOT NULL DEFAULT 'A Church Neighbor',
  body_text TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'church_wall'
    CHECK (visibility IN ('church_wall', 'sunday_ok', 'squad_only')),
  status TEXT NOT NULL DEFAULT 'approved'
    CHECK (status IN ('approved', 'review_hold', 'archived_private')),
  rejoice_count INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_good_news_tenant_status
  ON good_news_posts(tenant_id, status, created_at DESC);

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

CREATE TABLE IF NOT EXISTS benevolence_ledger (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  fiscal_year INTEGER NOT NULL,
  vendor_name TEXT NOT NULL,
  vendor_type TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  intake_actor TEXT NOT NULL,
  approver_1 TEXT NOT NULL,
  approver_2 TEXT NOT NULL,
  disburser_treasurer TEXT NOT NULL,
  related_party_clear INTEGER NOT NULL DEFAULT 1,
  w9_on_file INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (intake_actor <> approver_1 AND approver_1 <> approver_2 AND disburser_treasurer <> intake_actor)
);

CREATE INDEX IF NOT EXISTS idx_benev_tenant_year
  ON benevolence_ledger(tenant_id, fiscal_year, vendor_name);

CREATE TABLE IF NOT EXISTS micro_blessing_receipts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  fiscal_year INTEGER NOT NULL,
  purchase_date TEXT NOT NULL,
  volunteer_name TEXT NOT NULL,
  approver_name TEXT NOT NULL,
  merchant_name TEXT NOT NULL,
  items_summary TEXT NOT NULL,
  household_label TEXT NOT NULL DEFAULT 'Area Neighbor',
  receipt_ref TEXT NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents BETWEEN 100 AND 5000),
  payee_state TEXT NOT NULL DEFAULT 'MN',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (volunteer_name <> approver_name)
);

CREATE INDEX IF NOT EXISTS idx_micro_blessing_tenant_vol
  ON micro_blessing_receipts(tenant_id, volunteer_name, created_at DESC);

CREATE TABLE IF NOT EXISTS salted_hash_mesh (
  hash_digest TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  disbursed_date TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_mesh_expires ON salted_hash_mesh(expires_at);

CREATE TABLE IF NOT EXISTS sms_opt_outs (
  phone_hash TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  keyword TEXT NOT NULL,
  opted_out_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_chain (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  payload_summary TEXT NOT NULL,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_tenant_seq ON audit_chain(tenant_id, seq DESC);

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

CREATE TABLE IF NOT EXISTS spatial_pack_manifests (
  region_code TEXT PRIMARY KEY,
  pack_kind TEXT NOT NULL DEFAULT 'state_bundle',
  pmtiles_key TEXT NOT NULL,
  pmtiles_etag TEXT,
  overture_key TEXT,
  overture_release TEXT,
  storm_pack_key TEXT,
  byte_size INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);