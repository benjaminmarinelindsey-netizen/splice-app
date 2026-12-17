/**
 * Splice\u2122 v24.0.1 \u2014 Wave 2 E2EE Private Pastor Note Cryptography, Plain-Words Intent Parser & 5-Season Care Tide Models
 * Tier-2 Service Module (imports strictly from ../core/* and ./safety.js — Gate 6 DAG compliant).
 */
import { detectPeerOvershare } from './safety.js';

const CLAIM_WORDS = Object.freeze([
  'anchor','cedar','harbor','lantern','meadow','olive','porch','quiet',
  'river','shelter','timber','valley','warmth','willow','beacon','brook',
  'candle','clover','dawn','ember','field','garden','haven','hearth',
  'linen','maple','mercy','oak','peace','pine','ridge','stone'
]);

export const TWELVE_PRIVATE_STRUGGLE_LANES = Object.freeze([
  { id: 'chronic_caregiver', group: 'Health, Grief & Caregiving', label: 'Serious Diagnosis, Hospital, Dementia or Caregiver Fatigue', note: 'Steady pastoral accompaniment and 2-hour screened caregiver relief.' },
  { id: 'infertility_loss_grief', group: 'Health, Grief & Caregiving', label: 'Grief, Miscarriage, Infertility or Heavy Loss', note: 'Gentle, confidential care with male or female pastoral listeners.' },
  { id: 'neuro_special_needs', group: 'Health, Grief & Caregiving', label: 'Autism, ADHD or Special-Needs Family Exhaustion', note: 'Practical Sunday quiet-entry accommodations and respite support.' },
  { id: 'marriage_domestic_safety', group: 'Marriage, Parenting & Home Safety', label: 'Marriage Strain or Home Safety Concern', note: 'Individual safety-first listening (never forced joint sessions).' },
  { id: 'solo_parent_divorce', group: 'Marriage, Parenting & Home Safety', label: 'Parenting Strain, Divorce Recovery or Solo-Parent Exhaustion', note: 'Confidential encouragement plus practical village backup.' },
  { id: 'parenting_identity_faith', group: 'Marriage, Parenting & Home Safety', label: 'Parenting a Child Through Identity or Faith Struggles', note: 'Confidential wisdom and steady support for moms and dads.' },
  { id: 'estrangement_loneliness', group: 'Faith, Burnout & Loneliness', label: 'Anxiety, Exhaustion, Estrangement or Deep Loneliness', note: 'Warm human connection and a quiet place at the table.' },
  { id: 'church_hurt_doubt', group: 'Faith, Burnout & Loneliness', label: 'Faith Questions, Honest Doubt or Past Church Hurt', note: 'Safe space to talk honestly with zero pressure or defensiveness.' },
  { id: 'veteran_first_responder', group: 'Faith, Burnout & Loneliness', label: 'Military, Veteran or First-Responder Heavy Memories', note: 'Confidential pastoral ear without institutional red tape.' },
  { id: 'betting_debt_shame', group: 'Personal Struggles & Financial Strain', label: 'Financial Strain, Hidden Debt or Online Betting', note: 'Practical confidential next steps before financial pressure snowballs.' },
  { id: 'compulsion_recovery', group: 'Personal Struggles & Financial Strain', label: 'Substance, Pornography or Digital Compulsion', note: 'Private pastoral conversation with unwaived clergy confidentiality.' },
  { id: 'identity_dysphoria', group: 'Personal Struggles & Financial Strain', label: 'Personal Identity, Gender Questions or Detransition', note: 'Unhurried pastoral listening in full Biblical conviction and personal grace.' }
]);

export const FIVE_CARE_TIDE_SEASONS = Object.freeze([
  { id: 'recovery_14d', label: 'Surgery or New Baby (14-Day Meals)', badge: '14-Day Meals', defaultTasks: ['Porch cooler dinner drop', 'Quick pharmacy pickup', 'Playdate or sibling ride'] },
  { id: 'hospital_home_72h', label: '72-Hour Coming Home From Hospital', badge: '72-Hr Discharge', defaultTasks: ['Day-1 milk, bread & fruit drop', 'Prescription pickup on way home', 'Step-free entry / loaner ramp check'] },
  { id: 'homegoing_96h', label: '96-Hour Funeral & Family Vigil Week', badge: 'Homegoing Week', defaultTasks: ['Out-of-town family supper dish', 'Fellowship-hall reception setup/cleanup', 'Paper goods & cooler ice drop'], screenedOnlyTask: 'Screened House-Sitter During Funeral Hour (Care Helper / Deacons Only)' },
  { id: 'foster_welcome_72h', label: '72-Hour Welcome Gear & Meals (Zero Child Names)', badge: '72-Hr Foster Welcome', defaultTasks: ['Age/size coat, pajamas & diaper drop (no child names)', '3 kid-friendly freezer meals', 'Loaner crib / car-seat check'] },
  { id: 'cocare_split', label: 'Two-House or Adult-Sibling Shared Care', badge: 'Shared Co-Care', defaultTasks: ['Week-A house meal drop', 'Week-B house meal drop', 'Clinic ride & 3-question doctor recap'] }
]);

export const PAY_IT_FORWARD_WAYS = Object.freeze([
  'Happy to lend yard/garage tools later',
  'Glad to share a pot of soup when back on my feet',
  'Happy to offer a 20-min trade/career second look later',
  'Glad to pray for neighbors from home right now'
]);

const CRISIS_IMMEDIATE_RE = /\b(?:suicide|kill\s+myself|end\s+my\s+life|overdose|not\s+safe\s+at\s+home|hitting\s+me|chest\s+pain|stroke\s+symptoms)\b/i;

function toB64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]);
  return btoa(s);
}
function fromB64(b64) {
  const bin = atob(String(b64 || ""));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function generateFourWordClaimPass() {
  const rnd = new Uint32Array(4);
  crypto.getRandomValues(rnd);
  return Array.from(rnd, n => CLAIM_WORDS[n % CLAIM_WORDS.length]).join("-");
}

export async function hashClaimPassHex(claimPass, tenantId = "westbridge") {
  const norm = String(claimPass || "").trim().toLowerCase().replace(/\s+/g, "-");
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(tenantId + "::" + norm));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function derivePassphraseAesKey(passphrase, saltBytes, usages) {
  const baseKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(String(passphrase || "")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations: 210000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    usages
  );
}

export async function mintClergySanctuaryKeyEnvelope(pastorMasterKey, backupPastorKey = "") {
  const kp = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey", "deriveBits"]);
  const publicJwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  const privateJwkBytes = new TextEncoder().encode(JSON.stringify(await crypto.subtle.exportKey("jwk", kp.privateKey)));
  const wrapForSecret = async (secret, slotLabel) => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const wrapKey = await derivePassphraseAesKey(secret, salt, ["encrypt"]);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, wrapKey, privateJwkBytes));
    return { slotLabel, saltB64: toB64(salt), ivB64: toB64(iv), ctB64: toB64(ct) };
  };
  const slots = [await wrapForSecret(pastorMasterKey, "primary_pastor_key")];
  if (String(backupPastorKey || "").trim().length >= 8) {
    slots.push(await wrapForSecret(String(backupPastorKey).trim(), "backup_clergy_key"));
  }
  return { publicJwk, wrappedSlots: slots };
}

export async function unwrapClergyPrivateKey(wrappedSlots = [], pastorKeyInput = "") {
  const secret = String(pastorKeyInput || "").trim();
  if (!secret || !Array.isArray(wrappedSlots)) return null;
  for (const slot of wrappedSlots) {
    try {
      const wrapKey = await derivePassphraseAesKey(secret, fromB64(slot.saltB64), ["decrypt"]);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(slot.ivB64) }, wrapKey, fromB64(slot.ctB64));
      const privJwk = JSON.parse(new TextDecoder().decode(pt));
      return await crypto.subtle.importKey("jwk", privJwk, { name: "ECDH", namedCurve: "P-256" }, false, ["deriveKey", "deriveBits"]);
    } catch { /* try next slot */ }
  }
  return null;
}

export async function encryptNoteForOrdainedPastor({ publicJwk, claimPass, messageText, firstNameOrAlias = "A Neighbor", safeReplyNote = "", topicCode = "general_pastoral", listenerPref = "any_pastor" }) {
  const pastorPub = await crypto.subtle.importKey("jwk", publicJwk, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveKey"]);
  const ephPubJwk = await crypto.subtle.exportKey("jwk", eph.publicKey);
  const sharedAes = await crypto.subtle.deriveKey({ name: "ECDH", public: pastorPub }, eph.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = JSON.stringify({
    alias: String(firstNameOrAlias || "A Neighbor").slice(0, 40),
    message: String(messageText || "").slice(0, 900),
    safeReplyNote: String(safeReplyNote || "").slice(0, 140),
    topicCode: String(topicCode || "general_pastoral").slice(0, 48),
    listenerPref: String(listenerPref || "any_pastor").slice(0, 24),
    claimPass: String(claimPass || ""),
    sentAt: new Date().toISOString()
  });
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, sharedAes, new TextEncoder().encode(payload)));
  return { ephPubJwk, ivB64: toB64(iv), ciphertextB64: toB64(ct) };
}

export async function decryptNoteAsOrdainedPastor({ clergyPrivateKey, ephPubJwk, ivB64, ciphertextB64 }) {
  const senderPub = await crypto.subtle.importKey("jwk", ephPubJwk, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const sharedAes = await crypto.subtle.deriveKey({ name: "ECDH", public: senderPub }, clergyPrivateKey, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(ivB64) }, sharedAes, fromB64(ciphertextB64));
  return JSON.parse(new TextDecoder().decode(pt));
}

export async function encryptPastorReplyForClaimPass(claimPass, replyText, pastorDisplayName = "Pastor") {
  const salt = new TextEncoder().encode("splice_sanctuary_reply_v2401");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derivePassphraseAesKey(String(claimPass || "").trim().toLowerCase(), salt, ["encrypt"]);
  const body = JSON.stringify({ pastorDisplayName: String(pastorDisplayName).slice(0, 48), replyText: String(replyText || "").slice(0, 900), repliedAt: new Date().toISOString() });
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(body)));
  return { replyIvB64: toB64(iv), replyCiphertextB64: toB64(ct) };
}

export async function decryptPastorReplyWithClaimPass(claimPass, replyIvB64, replyCiphertextB64) {
  const salt = new TextEncoder().encode("splice_sanctuary_reply_v2401");
  const key = await derivePassphraseAesKey(String(claimPass || "").trim().toLowerCase(), salt, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(replyIvB64) }, key, fromB64(replyCiphertextB64));
  return JSON.parse(new TextDecoder().decode(pt));
}

export function parsePlainWordsCareIntent(rawInput = "") {
  const text = String(rawInput || "").trim().slice(0, 320);
  if (!text) return { empty: true };
  if (CRISIS_IMMEDIATE_RE.test(text)) {
    return { immediateCrisis: true, door: "crisis", summary: "Immediate life or home safety support", suggestBedside: true };
  }
  const overshare = detectPeerOvershare(text, { maxChars: 320 });
  const hasGateOrPin = /\b(?:gate\s*code|door\s*code|pin\s*is|lockbox)\b/i.test(text);
  const lower = text.toLowerCase();
  const detectedAllergies = [];
  if (/\b(?:peanut|nut[-\s]?free|tree\s*nut)\b/i.test(lower)) detectedAllergies.push("Peanut / Tree-Nut Free");
  if (/\b(?:gluten|celiac)\b/i.test(lower)) detectedAllergies.push("Gluten / Celiac Safe");
  if (/\b(?:dairy|lactose|milk[-\s]?free)\b/i.test(lower)) detectedAllergies.push("Dairy Free");
  if (/\b(?:sesame)\b/i.test(lower)) detectedAllergies.push("Sesame Free");
  if (/\b(?:low[-\s]?sodium|low\s*salt)\b/i.test(lower)) detectedAllergies.push("Low Sodium");

  let seasonTemplate = "";
  let recommendedAction = "favor";
  let title = "20-Minute Practical Neighbor Hand";
  if (/\b(?:funeral|passed\s+away|homegoing|hospice|memorial)\b/i.test(lower)) {
    recommendedAction = "care_tide"; seasonTemplate = "homegoing_96h"; title = "96-Hour Funeral & Family Vigil Care Tide";
  } else if (/\b(?:foster|kinship|placement)\b/i.test(lower)) {
    recommendedAction = "care_tide"; seasonTemplate = "foster_welcome_72h"; title = "72-Hour Welcome Gear & Meals Tide";
  } else if (/\b(?:discharg|coming\s+home\s+from\s+hospital|hospital\s+bed)\b/i.test(lower)) {
    recommendedAction = "care_tide"; seasonTemplate = "hospital_home_72h"; title = "72-Hour Coming Home From Hospital Tide";
  } else if (/\b(?:surgery|rotator|knee|hip|new\s+baby|postpartum|chemo|two\s+weeks|meals)\b/i.test(lower)) {
    recommendedAction = "care_tide"; seasonTemplate = "recovery_14d"; title = "14-Day Meal & Recovery Care Tide";
  } else if (/\b(?:pastor|pray\s+privately|dysphoria|marriage|addiction|betting|debt|church\s+hurt|confess)\b/i.test(lower)) {
    recommendedAction = "pastor_sanctuary"; title = "Private Encrypted Note to an Ordained Pastor";
  } else if (/\b(?:ride|drive|clinic|appointment|physical\s+therapy|pharmacy)\b/i.test(lower)) {
    recommendedAction = "favor"; title = "Curb-to-Door Clinic Ride or Pharmacy Pickup";
  } else if (/\b(?:snow|shovel|steps|mower|yard|furnace|heat)\b/i.test(lower)) {
    recommendedAction = "favor"; title = "20-Minute Home, Steps or Heat Check";
  }

  return {
    empty: false,
    immediateCrisis: false,
    recommendedAction,
    seasonTemplate,
    title,
    detectedAllergies,
    suggestBedside: /\b(?:hospital|surgery|er|icu|bedside|pain)\b/i.test(lower),
    overshareFlagged: Boolean(overshare.flagged || hasGateOrPin),
    overshareWarning: hasGateOrPin
      ? "We spotted a door or gate code — keep codes out of public cards; only your confirmed helper sees private drop-off notes."
      : (overshare.flagged ? overshare.nudge : "")
  };
}
