/**
 * Splice\u2122 v23.0.0 \u2014 Wave 3 Multi-Slot Zero-Knowledge Household Emergency Vault (Pure Web Crypto)
 * - Generates a 256-bit AES-GCM Master DEK strictly on-device.
 * - Wraps the 32-byte Master DEK into independent slots (12-word printable recovery key, household passcode, and revocable 6-word Trusted Circle shares).
 * - Revoking a Trusted Circle share rotates a fresh Master DEK + increments epoch so revoked shares can never decrypt new saves.
 */
const PBKDF2_ITERATIONS = 210000;

const HOUSEHOLD_RECOVERY_WORDS = Object.freeze([
  "acorn","amber","anchor","apple","april","arbor","autumn","baker","barley","beacon","birch","blanket","blossom","bridge","brook","cabin",
  "candle","canyon","cedar","chapel","cherry","cider","clover","cobalt","coffee","compass","copper","coral","cottage","cotton","creek","cricket",
  "cypress","daisy","dawn","delta","dinner","dove","elm","ember","falcon","feather","fern","fiddle","field","finch","fireside","flannel",
  "forest","Fountain".toLowerCase(),"frost","garden","garnet","gentle","ginger","glacier","golden","granite","grove","harbor","harvest","hazel","hearth","heather",
  "heron","hickory","hilltop","hollow","honey","horizon","iris","island","ivory","jasper","juniper","kettle","kitchen","lake","lantern","lark",
  "laurel","lavender","ledger","lemon","linen","linden","maple","meadow","mercy","morning","moss","mountain","mulberry","nectar","north","nutmeg",
  "oak","olive","orchard","otter","paddle","pantry","pasture","pebble","pecan","penny","pepper","pine","pitcher","plum","porch","prairie",
  "quilt","rain","redwood","ribbon","ridge","river","robin","rose","rustic","saddle","saffron","sage","sandstone","shelter","silver","skillet",
  "sparrow","spruce","starlight","stone","summit","sunlight","sunrise","supper","sycamore","table","thistle","timber","trail","valley","velvet","veranda",
  "violet","walnut","water","wheat","willow","windmill","winter","woodland","wren","yard","zephyr","zinnia","almond","apron","basket","breeze"
]);

function toB64(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (typeof Buffer !== "undefined") return Buffer.from(u8).toString("base64");
  let bin = "";
  for (let i = 0; i < u8.length; i++) bin += String.fromCharCode(u8[i]);
  return btoa(bin);
}

function fromB64(b64) {
  const clean = String(b64 || "").trim();
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(clean, "base64"));
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function normalizeSecretPhrase(phrase = "") {
  return String(phrase || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function generateRecoveryWords(wordCount = 12) {
  const n = Math.max(6, Math.min(24, Number(wordCount) || 12));
  const rand = new Uint32Array(n);
  globalThis.crypto.getRandomValues(rand);
  const words = [];
  for (let i = 0; i < n; i++) {
    words.push(HOUSEHOLD_RECOVERY_WORDS[rand[i] % HOUSEHOLD_RECOVERY_WORDS.length]);
  }
  return words.join(" ");
}

async function deriveWrappingKek(secretString, saltBytes, iterations = PBKDF2_ITERATIONS) {
  const enc = new TextEncoder();
  const baseKey = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(secretString),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return globalThis.crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function wrapRawDekSlot({ rawDekBytes, secret, slotType, label = "", slotId = "" }) {
  const salt = new Uint8Array(16);
  const wrapIv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(salt);
  globalThis.crypto.getRandomValues(wrapIv);
  const normalized = slotType === "passphrase" ? String(secret || "").trim() : normalizeSecretPhrase(secret);
  const kek = await deriveWrappingKek(normalized, salt, PBKDF2_ITERATIONS);
  const wrappedBuf = await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv: wrapIv }, kek, rawDekBytes);
  return {
    slotId: slotId || ("slot_" + slotType + "_" + Math.random().toString(36).slice(2, 8)),
    slotType,
    label: String(label || slotType).slice(0, 48),
    iterations: PBKDF2_ITERATIONS,
    saltB64: toB64(salt),
    wrapIvB64: toB64(wrapIv),
    wrappedDekB64: toB64(wrappedBuf),
    createdAt: new Date().toISOString().slice(0, 10)
  };
}

async function unwrapRawDekFromEnvelope(envelope, secret) {
  const slots = Array.isArray(envelope?.slots) ? envelope.slots : [];
  const candidates = [String(secret || "").trim(), normalizeSecretPhrase(secret)].filter(Boolean);
  for (const slot of slots) {
    const salt = fromB64(slot.saltB64);
    const wrapIv = fromB64(slot.wrapIvB64);
    const wrapped = fromB64(slot.wrappedDekB64);
    const iters = Math.max(10000, Number(slot.iterations) || PBKDF2_ITERATIONS);
    for (const cand of candidates) {
      try {
        const kek = await deriveWrappingKek(cand, salt, iters);
        const rawBuf = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: wrapIv }, kek, wrapped);
        return { rawDekBytes: new Uint8Array(rawBuf), matchedSlot: slot };
      } catch { /* try next slot */ }
    }
  }
  return null;
}

async function encryptBinderPayloadWithRawDek(rawDekBytes, binderObject) {
  const dekKey = await globalThis.crypto.subtle.importKey("raw", rawDekBytes, { name: "AES-GCM" }, false, ["encrypt"]);
  const iv = new Uint8Array(12);
  globalThis.crypto.getRandomValues(iv);
  const encoded = new TextEncoder().encode(JSON.stringify(binderObject || {}));
  const cipherBuf = await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv }, dekKey, encoded);
  return { ivB64: toB64(iv), ciphertextB64: toB64(cipherBuf) };
}

export async function createEncryptedBinderEnvelope({
  binderData = {},
  recoveryPhrase = "",
  passphrase = "",
  epoch = 1
} = {}) {
  const phrase = normalizeSecretPhrase(recoveryPhrase) || generateRecoveryWords(12);
  const rawDek = new Uint8Array(32);
  globalThis.crypto.getRandomValues(rawDek);

  const slots = [
    await wrapRawDekSlot({ rawDekBytes: rawDek, secret: phrase, slotType: "recovery_phrase", label: "12-Word Fridge & Safe Key", slotId: "slot_primary_recovery" })
  ];
  if (String(passphrase || "").trim().length >= 4) {
    slots.push(await wrapRawDekSlot({ rawDekBytes: rawDek, secret: String(passphrase).trim(), slotType: "passphrase", label: "Household Passcode", slotId: "slot_household_passcode" }));
  }
  const { ivB64, ciphertextB64 } = await encryptBinderPayloadWithRawDek(rawDek, binderData);
  return {
    recoveryPhrase: phrase,
    envelope: {
      version: 1,
      epoch: Math.max(1, Number(epoch) || 1),
      ivB64,
      ciphertextB64,
      slots,
      updatedAt: new Date().toISOString()
    }
  };
}

export async function unlockEncryptedBinderEnvelope(envelope, secret) {
  if (!envelope || !envelope.ciphertextB64 || !envelope.ivB64) return { ok: false, error: "missing_envelope" };
  const unwrapped = await unwrapRawDekFromEnvelope(envelope, secret);
  if (!unwrapped) return { ok: false, error: "invalid_key" };
  try {
    const dekKey = await globalThis.crypto.subtle.importKey("raw", unwrapped.rawDekBytes, { name: "AES-GCM" }, false, ["decrypt"]);
    const plainBuf = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromB64(envelope.ivB64) },
      dekKey,
      fromB64(envelope.ciphertextB64)
    );
    const parsed = JSON.parse(new TextDecoder().decode(plainBuf));
    return { ok: true, data: parsed, matchedSlot: unwrapped.matchedSlot };
  } catch {
    return { ok: false, error: "corrupt_ciphertext" };
  }
}

export async function addTrustedShareSlot(envelope, ownerSecret, helperLabel = "Trusted Family Helper") {
  const unwrapped = await unwrapRawDekFromEnvelope(envelope, ownerSecret);
  if (!unwrapped) return { ok: false, error: "invalid_owner_key" };
  const shareWords = generateRecoveryWords(6);
  const shareSlot = await wrapRawDekSlot({
    rawDekBytes: unwrapped.rawDekBytes,
    secret: shareWords,
    slotType: "trusted_share",
    label: helperLabel
  });
  return {
    ok: true,
    shareWords,
    slotId: shareSlot.slotId,
    envelope: {
      ...envelope,
      slots: [...(envelope.slots || []), shareSlot],
      updatedAt: new Date().toISOString()
    }
  };
}

export async function revokeTrustedShareSlots(envelope, ownerRecoveryPhrase, passphrase = "") {
  const unlocked = await unlockEncryptedBinderEnvelope(envelope, ownerRecoveryPhrase);
  if (!unlocked.ok) return { ok: false, error: "invalid_owner_key" };
  const nextEpoch = Math.max(1, Number(envelope?.epoch) || 1) + 1;
  const rebuilt = await createEncryptedBinderEnvelope({
    binderData: unlocked.data,
    recoveryPhrase: ownerRecoveryPhrase,
    passphrase,
    epoch: nextEpoch
  });
  return { ok: true, envelope: rebuilt.envelope, epoch: nextEpoch };
}

// ===== v23.2.0 OPTIONAL HARDWARE BIOMETRIC (FACEID / FINGERPRINT / WINDOWS HELLO) SLOT =====
function bytesToHex(u8) {
  return Array.from(u8 instanceof Uint8Array ? u8 : new Uint8Array(u8))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

export function isBiometricPasskeyUnlockSupported() {
  return Boolean(
    typeof globalThis.PublicKeyCredential === "function" &&
    globalThis.navigator?.credentials &&
    typeof globalThis.navigator.credentials.create === "function" &&
    typeof globalThis.navigator.credentials.get === "function"
  );
}

export async function requestDeviceBiometricPrfSecret(credentialIdB64, prfSaltB64) {
  if (!isBiometricPasskeyUnlockSupported()) return { ok: false, error: "biometrics_unavailable" };
  const credId = fromB64(credentialIdB64);
  const saltBytes = fromB64(prfSaltB64);
  const challenge = new Uint8Array(32);
  globalThis.crypto.getRandomValues(challenge);
  try {
    const assertion = await globalThis.navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [{ type: "public-key", id: credId }],
        userVerification: "required",
        extensions: { prf: { eval: { first: saltBytes } } }
      }
    });
    const prfFirst = assertion?.getClientExtensionResults?.()?.prf?.results?.first;
    if (!prfFirst) return { ok: false, error: "device_passkey_prf_unsupported" };
    return { ok: true, prfSecretHex: bytesToHex(new Uint8Array(prfFirst)) };
  } catch {
    return { ok: false, error: "biometric_cancelled" };
  }
}

export async function enrollDeviceBiometricPrfSecret(householdLabel = "Household Emergency Binder") {
  if (!isBiometricPasskeyUnlockSupported()) return { ok: false, error: "biometrics_unavailable" };
  const challenge = new Uint8Array(32);
  const userId = new Uint8Array(16);
  const prfSalt = new Uint8Array(32);
  globalThis.crypto.getRandomValues(challenge);
  globalThis.crypto.getRandomValues(userId);
  globalThis.crypto.getRandomValues(prfSalt);
  try {
    const cred = await globalThis.navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: "Splice Household Binder" },
        user: { id: userId, name: "household-emergency-binder", displayName: householdLabel },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
        authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required", residentKey: "preferred" },
        extensions: { prf: { eval: { first: prfSalt } } }
      }
    });
    if (!cred?.rawId) return { ok: false, error: "credential_not_created" };
    const credentialIdB64 = toB64(new Uint8Array(cred.rawId));
    const prfSaltB64 = toB64(prfSalt);
    const ext = cred.getClientExtensionResults?.()?.prf;
    if (ext?.results?.first) {
      return { ok: true, credentialIdB64, prfSaltB64, prfSecretHex: bytesToHex(new Uint8Array(ext.results.first)) };
    }
    if (ext?.enabled) {
      const evalRes = await requestDeviceBiometricPrfSecret(credentialIdB64, prfSaltB64);
      if (evalRes.ok) return { ok: true, credentialIdB64, prfSaltB64, prfSecretHex: evalRes.prfSecretHex };
    }
    return { ok: false, error: "device_passkey_prf_unsupported" };
  } catch {
    return { ok: false, error: "biometric_cancelled" };
  }
}

export async function addBiometricQuickUnlockSlot(envelope, ownerSecret, prfSecretHex, {
  credentialIdB64 = "",
  prfSaltB64 = "",
  deviceLabel = "FaceID / Fingerprint Quick Unlock"
} = {}) {
  const hasPrimary12Word = Array.isArray(envelope?.slots) && envelope.slots.some(s => s.slotType === "recovery_phrase");
  if (!hasPrimary12Word) return { ok: false, error: "recovery_sheet_required_first" };
  if (!prfSecretHex || String(prfSecretHex).length < 32) return { ok: false, error: "invalid_biometric_secret" };
  const unwrapped = await unwrapRawDekFromEnvelope(envelope, ownerSecret);
  if (!unwrapped) return { ok: false, error: "invalid_owner_key" };
  const bioSlot = await wrapRawDekSlot({
    rawDekBytes: unwrapped.rawDekBytes,
    secret: String(prfSecretHex).trim(),
    slotType: "biometric_prf",
    label: deviceLabel,
    slotId: "slot_biometric_device"
  });
  bioSlot.credentialIdB64 = String(credentialIdB64 || "");
  bioSlot.prfSaltB64 = String(prfSaltB64 || "");
  const keptSlots = (envelope.slots || []).filter(s => s.slotType !== "biometric_prf");
  return {
    ok: true,
    slotId: bioSlot.slotId,
    envelope: {
      ...envelope,
      slots: [...keptSlots, bioSlot],
      updatedAt: new Date().toISOString()
    }
  };
}
