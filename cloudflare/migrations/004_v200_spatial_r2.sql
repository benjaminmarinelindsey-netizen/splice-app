-- ============================================================================
-- Splice™ v20.0 (F-080) — R2 PMTiles, Overture & Offline County Storm Manifests
-- ============================================================================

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

INSERT OR IGNORE INTO spatial_pack_manifests
  (region_code, pack_kind, pmtiles_key, pmtiles_etag, overture_key, overture_release, storm_pack_key, byte_size)
VALUES
  ('MN', 'state_bundle', 'tiles/MN/base.pmtiles', 'seed-v20-mn', 'overture/27171/places.parquet', '2026-11-18.0', 'weather/MN/storm_pack.json', 0);