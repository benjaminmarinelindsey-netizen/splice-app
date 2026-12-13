-- Splice v23.2.0: Self-Serve Church Provisioning Secrets, Declarative Web Push & Watchtower AI Horizon Radar Runs
CREATE TABLE IF NOT EXISTS tenant_auth_secrets (
  tenant_id TEXT PRIMARY KEY,
  member_invite_code TEXT NOT NULL,
  pastor_key_hash TEXT NOT NULL,
  care_lead_key_hash TEXT NOT NULL,
  admin_email_hash TEXT NOT NULL DEFAULT '',
  plan_tier TEXT NOT NULL DEFAULT 'founding_pilot_90d',
  brand_accent TEXT NOT NULL DEFAULT 'evergreen',
  pilot_ends_at TEXT NOT NULL DEFAULT (datetime('now', '+90 days')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS declarative_push_subscriptions (
  sub_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  member_hash TEXT NOT NULL,
  role_scope TEXT NOT NULL DEFAULT 'member',
  endpoint_url TEXT NOT NULL,
  p256dh_key TEXT NOT NULL DEFAULT '',
  auth_key TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_decl_push_tenant_role ON declarative_push_subscriptions (tenant_id, role_scope);

CREATE TABLE IF NOT EXISTS watchtower_radar_runs (
  run_id TEXT PRIMARY KEY,
  trigger_source TEXT NOT NULL DEFAULT 'weekly_cron',
  signals_found INTEGER NOT NULL DEFAULT 0,
  new_churches_count INTEGER NOT NULL DEFAULT 0,
  open_feedback_count INTEGER NOT NULL DEFAULT 0,
  ai_summary TEXT NOT NULL,
  proposals_json TEXT NOT NULL DEFAULT '[]',
  digest_dispatched INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
