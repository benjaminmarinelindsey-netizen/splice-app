-- Splice v24.0.3 (Wave 4): 20-Min Vendor Bill-Verify, Two-Key Elder Threshold, Building QR Continuity Vault, Landline Allowlist & Privacy-Safe Webcal Feeds
CREATE TABLE IF NOT EXISTS vendor_bill_verifications (
  verify_token TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  utility_or_lease_type TEXT NOT NULL DEFAULT 'utility',
  household_ref_code TEXT NOT NULL,
  max_cap_cents INTEGER NOT NULL DEFAULT 50000,
  confirmed_amount_cents INTEGER NOT NULL DEFAULT 0,
  account_invoice_ref TEXT NOT NULL DEFAULT '',
  w9_on_file_attested INTEGER NOT NULL DEFAULT 0,
  direct_remit_note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',
  approver_1_hash TEXT NOT NULL DEFAULT '',
  approver_2_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL DEFAULT (datetime('now', '+48 hours'))
);
CREATE INDEX IF NOT EXISTS idx_vendor_verify_tenant ON vendor_bill_verifications (tenant_id, status);

CREATE TABLE IF NOT EXISTS building_continuity_items (
  equip_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  zone_label TEXT NOT NULL,
  title TEXT NOT NULL,
  shutoff_or_spec_note TEXT NOT NULL,
  service_contact_label TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_building_cont_tenant ON building_continuity_items (tenant_id, zone_label);

CREATE TABLE IF NOT EXISTS senior_landline_allowlist (
  tenant_id TEXT NOT NULL,
  phone_hash TEXT NOT NULL,
  senior_first_label TEXT NOT NULL,
  corridor_label TEXT NOT NULL DEFAULT 'Local Area',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (tenant_id, phone_hash)
);

CREATE TABLE IF NOT EXISTS personal_webcal_tokens (
  feed_token TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  member_hash TEXT NOT NULL,
  commitments_json TEXT NOT NULL DEFAULT '[]',
  rotated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_webcal_member ON personal_webcal_tokens (tenant_id, member_hash);
