/**
 * Splice™ v24.0.3 — Wave 4 Tamper-Evident Merkle Stewardship Verifier, Vendor Bill-Verify & Two-Key Validators,
 * $0.14/mi Charitable Mileage Guard, Privacy-Safe Webcal ICS Builder, 1920x1080 Slide SVG & Platform-Aware NFC/Wallet Helpers.
 * Tier-2 Service Module (imports strictly from ./safety.js — Gate 6 DAG compliant).
 */
import { detectPeerOvershare } from './safety.js';

export const IRS_CHARITABLE_MILEAGE_CENTS_PER_MILE = 14; // Statutory $0.14/mile under IRC Sec. 170(i)
export const DEFAULT_TWO_KEY_ELDER_THRESHOLD_CENTS = 50000; // $500.00 dual-elder threshold

const SSN_OR_EIN_RE = /\b(?:\d{3}-\d{2}-\d{4}|\d{2}-\d{7})\b/;
const PEER_CASH_APP_RE = /\b(?:venmo|cashapp|cash\s*app|zelle|paypal|gofundme|gift\s*card|visa\s*card)\b/i;

async function sha256HexLocal(input) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(input ?? "")));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export async function computeSha256MerkleRoot(leafEntries = []) {
  if (!Array.isArray(leafEntries) || leafEntries.length === 0) {
    return { rootHash: await sha256HexLocal("SPLICE_EMPTY_STEWARDSHIP_TREE"), leafCount: 0 };
  }
  let level = [];
  for (const item of leafEntries) {
    const canonical = typeof item === "string" ? item : JSON.stringify(item);
    level.push(await sha256HexLocal("leaf:" + canonical));
  }
  const leafCount = level.length;
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i];
      const right = i + 1 < level.length ? level[i + 1] : left;
      next.push(await sha256HexLocal("node:" + left + ":" + right));
    }
    level = next;
  }
  return { rootHash: level[0], leafCount };
}

export function validateVendorBillVerification({
  vendorName = "",
  invoiceRef = "",
  confirmedAmountCents = 0,
  maxCapCents = 50000,
  directRemitNote = "",
  w9Attested = false
} = {}) {
  const blob = [vendorName, invoiceRef, directRemitNote].join(" ");
  if (!String(vendorName || "").trim() || !String(invoiceRef || "").trim()) {
    return { ok: false, error: "missing_vendor_or_invoice_ref" };
  }
  if (SSN_OR_EIN_RE.test(blob)) {
    return { ok: false, error: "ssn_or_ein_prohibited" };
  }
  if (PEER_CASH_APP_RE.test(blob)) {
    return { ok: false, error: "direct_business_payee_required" };
  }
  const amt = Number(confirmedAmountCents || 0);
  if (!Number.isFinite(amt) || amt <= 0 || amt > Number(maxCapCents || 50000)) {
    return { ok: false, error: "amount_exceeds_authorized_cap" };
  }
  if (!w9Attested) {
    return { ok: false, error: "w9_attestation_required" };
  }
  return { ok: true };
}

export function evaluateTwoKeyElderApproval({
  amountCents = 0,
  thresholdCents = DEFAULT_TWO_KEY_ELDER_THRESHOLD_CENTS,
  approverOneHash = "",
  approverTwoHash = ""
} = {}) {
  const a1 = String(approverOneHash || "").trim();
  const a2 = String(approverTwoHash || "").trim();
  if (!a1) return { approved: false, status: "awaiting_first_key", requiresSecondElder: amountCents >= thresholdCents };
  if (Number(amountCents) < Number(thresholdCents)) {
    return { approved: true, status: "approved_single_threshold", requiresSecondElder: false };
  }
  if (!a2) return { approved: false, status: "elder_key_1", requiresSecondElder: true };
  if (a1.toLowerCase() === a2.toLowerCase()) {
    return { approved: false, status: "distinct_second_elder_required", error: "same_approver_collision", requiresSecondElder: true };
  }
  return { approved: true, status: "approved_dual", requiresSecondElder: true };
}

export function calculateVolunteerMileageCapCents(miles = 0) {
  const m = Math.max(0, Math.min(500, Number(miles) || 0));
  return Math.round(m * IRS_CHARITABLE_MILEAGE_CENTS_PER_MILE);
}

export function buildPrivacySafePersonalIcs({ churchName = "Local Church", commitments = [] } = {}) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Splice Church Care//v24.0.3//EN",
    "CALSCALE:GREGORIAN",
    "X-WR-CALNAME:" + String(churchName).replace(/[,;\\]/g, " ") + " Care Commitments"
  ];
  const nowIso = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  for (const [idx, c] of (Array.isArray(commitments) ? commitments : []).entries()) {
    const rawTitle = String(c.title || "Neighbor Care Stop").slice(0, 70);
    const over = detectPeerOvershare(rawTitle + " " + String(c.corridor || ""), { maxChars: 160 });
    const safeSummary = over.flagged ? "Neighbor Care Stop (Open My Household for Private Details)" : rawTitle;
    const safeArea = over.flagged ? "Local Corridor" : String(c.corridor || "Local Corridor").slice(0, 40);
    const startMs = Date.now() + (Number(c.daysOut ?? (idx + 1)) * 86400000);
    const dtStart = new Date(startMs).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const dtEnd = new Date(startMs + 3600000).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    lines.push(
      "BEGIN:VEVENT",
      "UID:splice-w4-" + idx + "-" + startMs + "@splicetogether.com",
      "DTSTAMP:" + nowIso,
      "DTSTART:" + dtStart,
      "DTEND:" + dtEnd,
      "SUMMARY:" + safeSummary.replace(/[,;\\]/g, " "),
      "LOCATION:" + safeArea.replace(/[,;\\]/g, " "),
      "DESCRIPTION:Privacy-shielded feed — exact drop-off street address stays inside Splice.",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

const AMP = String.fromCharCode(38);
const O = String.fromCharCode(60);
const C = String.fromCharCode(62);
function escSvgText(str) {
  return String(str || "")
    .replaceAll(AMP, AMP + "amp;")
    .replaceAll(O, AMP + "lt;")
    .replaceAll(C, AMP + "gt;")
    .replaceAll("\x22", AMP + "quot;")
    .replaceAll("\x27", AMP + "#39;");
}

export function buildCelebrationSlideSvgString({
  churchName = "Local Church",
  mealsAndFavorsCount = 18,
  careTidesCount = 3,
  answeredPrayersCount = 7,
  periodLabel = "This Month Across Our Church Family"
} = {}) {
  return [
    O + 'svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080" role="img" aria-label="Sunday Celebration Slide"' + C,
    O + 'rect width="1920" height="1080" fill="#18392B"/' + C,
    O + 'rect x="64" y="64" width="1792" height="952" rx="36" fill="#FAF7F0" stroke="#C9822B" stroke-width="6"/' + C,
    O + 'text x="960" y="185" text-anchor="middle" fill="#C9822B" font-family="system-ui, sans-serif" font-size="32" font-weight="bold"' + C + escSvgText(periodLabel.toUpperCase()) + O + "/text" + C,
    O + 'text x="960" y="278" text-anchor="middle" fill="#18392B" font-family="Georgia, serif" font-size="68" font-weight="bold"' + C + escSvgText(churchName.slice(0, 42)) + O + "/text" + C,
    O + 'rect x="160" y="380" width="480" height="360" rx="28" fill="#EEF5F0" stroke="#1B5E43" stroke-width="3"/' + C,
    O + 'text x="400" y="545" text-anchor="middle" fill="#1B5E43" font-family="Georgia, serif" font-size="116" font-weight="bold"' + C + Number(mealsAndFavorsCount || 0) + O + "/text" + C,
    O + 'text x="400" y="645" text-anchor="middle" fill="#1E2A23" font-family="system-ui, sans-serif" font-size="30" font-weight="bold"' + C + "Meals " + AMP + " 20-Min Favors Covered" + O + "/text" + C,
    O + 'rect x="720" y="380" width="480" height="360" rx="28" fill="#FDF4E7" stroke="#C9822B" stroke-width="3"/' + C,
    O + 'text x="960" y="545" text-anchor="middle" fill="#B7791F" font-family="Georgia, serif" font-size="116" font-weight="bold"' + C + Number(careTidesCount || 0) + O + "/text" + C,
    O + 'text x="960" y="645" text-anchor="middle" fill="#1E2A23" font-family="system-ui, sans-serif" font-size="30" font-weight="bold"' + C + "Households Wrapped in Care Tides" + O + "/text" + C,
    O + 'rect x="1280" y="380" width="480" height="360" rx="28" fill="#EEF4F8" stroke="#2C5282" stroke-width="3"/' + C,
    O + 'text x="1520" y="545" text-anchor="middle" fill="#2C5282" font-family="Georgia, serif" font-size="116" font-weight="bold"' + C + Number(answeredPrayersCount || 0) + O + "/text" + C,
    O + 'text x="1520" y="645" text-anchor="middle" fill="#1E2A23" font-family="system-ui, sans-serif" font-size="30" font-weight="bold"' + C + "Answered Prayers Celebrated" + O + "/text" + C,
    O + 'text x="960" y="885" text-anchor="middle" fill="#18392B" font-family="Georgia, serif" font-size="38"' + C + "Thank you for quietly carrying one another\u2019s burdens — zero names published." + O + "/text" + C,
    O + "/svg" + C
  ].join("");
}

export function detectPlatformCapabilities(win = typeof window !== "undefined" ? window : null) {
  return {
    canWriteWebNfc: Boolean(win && "NDEFReader" in win),
    canPresentDigitalCredential: Boolean(win && (typeof win.DigitalCredential !== "undefined" || navigator?.credentials?.get))
  };
}
