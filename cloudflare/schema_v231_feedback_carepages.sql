-- Splice v23.1.0: Two-Lane Pastor/Founder Feedback Inbox & Standalone Zero-Ad 14-Day Family Care Pages
CREATE TABLE IF NOT EXISTS feedback_suggestions (
  feedback_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  lane TEXT NOT NULL DEFAULT 'church_desk',
  category TEXT NOT NULL DEFAULT 'idea',
  sender_role TEXT NOT NULL DEFAULT 'member',
  sender_label TEXT NOT NULL DEFAULT 'Anonymous Member',
  message_text TEXT NOT NULL,
  telemetry_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_feedback_lane_status ON feedback_suggestions (lane, tenant_id, status, created_at);

CREATE TABLE IF NOT EXISTS standalone_care_pages (
  share_token TEXT PRIMARY KEY,
  recipient_label TEXT NOT NULL,
  occasion_label TEXT NOT NULL,
  neighborhood_label TEXT NOT NULL,
  allergies_note TEXT NOT NULL DEFAULT '',
  porch_drop_note TEXT NOT NULL DEFAULT '',
  organizer_label TEXT NOT NULL DEFAULT 'A Friend',
  freezer_full INTEGER NOT NULL DEFAULT 0,
  days_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL DEFAULT (datetime('now', '+45 days'))
);
