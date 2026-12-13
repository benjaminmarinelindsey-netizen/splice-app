-- Splice v23.1.1: COPPA-Safe Sunday School & Youth Parent-to-Parent Class Friend Bridge
CREATE TABLE IF NOT EXISTS family_class_bridge_relays (
  relay_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  circle_id TEXT NOT NULL,
  circle_label TEXT NOT NULL,
  child_first_cue TEXT NOT NULL,
  meetup_idea TEXT NOT NULL,
  sender_parent_label TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  responder_parent_label TEXT NOT NULL DEFAULT '',
  responder_contact_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_family_bridge_tenant_circle ON family_class_bridge_relays (tenant_id, circle_id, status, created_at);
