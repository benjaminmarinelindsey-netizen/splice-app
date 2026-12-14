-- Splice v24.0.2 (Wave 3): Blind-Table 4-6 Matchmaker, Gathering 1-Tap Polls, Double-Blind Seasonal Surplus Pool & Neuro-Welcome Passport
CREATE TABLE IF NOT EXISTS gathering_micro_polls (
  poll_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  card_id TEXT NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  votes_a INTEGER NOT NULL DEFAULT 0,
  votes_b INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_micro_polls_tenant ON gathering_micro_polls (tenant_id, card_id);

CREATE TABLE IF NOT EXISTS seasonal_surplus_pool (
  entry_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  direction TEXT NOT NULL DEFAULT 'offer',
  season_tag TEXT NOT NULL DEFAULT 'winter_warmth',
  item_summary TEXT NOT NULL,
  corridor_label TEXT NOT NULL DEFAULT 'Local Area',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_surplus_tenant_dir ON seasonal_surplus_pool (tenant_id, direction, status);
