/**
 * Splice™ v24.2.0 — Zero-Dependency Cloudflare Email Routing Triage Worker (care@<church>.splicetogether.com)
 * Bounded <32 KB plain-text extractor, MTA auto-reply loop blocker, PII masker, typed lane classifier & human-attributed receipt builder.
 */
const AUTO_LOOP_FROM_RE = /\b(?:mailer-daemon|postmaster|no-?reply|donotreply|bounce|auto-?confirm)\b/i;
const VOIP_VOICEMAIL_FROM_RE = /(?:@ringcentral\.com|voice-noreply@google\.com|@grasshopper\.com|@nextiva\.com|@vonage\.com|@comcast\.net|voicemail@)/i;
const VOIP_VOICEMAIL_SUBJECT_RE = /\b(?:voicemail|voice\s*message|new\s*message\s*from|missed\s*call)\b/i;
const SSN_OR_CARD_RE = /\b(?:\d{3}-\d{2}-\d{4}|\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4})\b/g;
const SHORTENER_OR_CASH_RE = /\b(?:bit\.ly|tinyurl\.com|t\.co|venmo|cashapp|cash\s*app|zelle|gofundme)\b/gi;

export function isAutoSubmittedOrLoopEmail(headers = {}, fromAddress = '', { subject = '', allowedVoicemailSenders = [] } = {}) {
  const getH = k => {
    if (typeof headers?.get === 'function') return String(headers.get(k) || '');
    const hit = Object.keys(headers || {}).find(x => x.toLowerCase() === k.toLowerCase());
    return hit ? String(headers[hit] || '') : '';
  };
  const from = String(fromAddress || getH('from') || '').trim();
  const subj = String(subject || getH('subject') || '').trim();
  const fromLower = from.toLowerCase();
  const isAllowedCustomVm = Array.isArray(allowedVoicemailSenders) && allowedVoicemailSenders.some(s => s && fromLower.includes(String(s).toLowerCase()));
  if ((VOIP_VOICEMAIL_FROM_RE.test(from) || isAllowedCustomVm) && VOIP_VOICEMAIL_SUBJECT_RE.test(subj) && !/\b(?:mailer-daemon|postmaster|bounce)\b/i.test(from)) {
    return { loopBlocked: false, reason: '', isVerifiedVoicemail: true };
  }
  if (AUTO_LOOP_FROM_RE.test(from)) return { loopBlocked: true, reason: 'system_sender' };

  const autoSub = getH('auto-submitted').trim().toLowerCase();
  if (autoSub && autoSub !== 'no') return { loopBlocked: true, reason: 'auto_submitted_header' };

  const prec = getH('precedence').trim().toLowerCase();
  if (prec === 'bulk' || prec === 'list' || prec === 'junk' || prec === 'auto_reply') {
    return { loopBlocked: true, reason: 'bulk_or_list_precedence' };
  }
  if (getH('x-loop') || getH('list-unsubscribe') || getH('x-autoreply')) {
    return { loopBlocked: true, reason: 'mailing_list_or_xloop' };
  }
  const refs = getH('references');
  if (refs && (refs.match(/</g) || []).length >= 80) {
    return { loopBlocked: true, reason: 'excessive_references_chain' };
  }
  return { loopBlocked: false, reason: '' };
}

export function extractBoundedPlainTextFromMime(rawMime = '', maxBytes = 32768) {
  const bounded = String(rawMime || '').slice(0, maxBytes);
  const splitIdx = bounded.search(/\r?\n\r?\n/);
  let body = splitIdx >= 0 ? bounded.slice(splitIdx).trim() : bounded.trim();

  // If multipart MIME, prefer text/plain part
  const plainPartMatch = body.match(/Content-Type:\s*text\/plain[^\r\n]*\r?\n(?:Content-[^\r\n]*\r?\n)*\r?\n([\s\S]*?)(?:\r?\n--[-A-Za-z0-9_]+|$)/i);
  if (plainPartMatch && plainPartMatch[1]) {
    body = plainPartMatch[1];
  }

  // Decode basic quoted-printable soft breaks and =20 spaces
  body = body
    .replace(/=\r?\n/g, '')
    .replace(/=20/g, ' ')
    .replace(/=3D/gi, '=')
    .replace(/<[^>]{1,200}>/g, ' ')
    .replace(SSN_OR_CARD_RE, '[REDACTED-ID]')
    .replace(SHORTENER_OR_CASH_RE, '[FILTERED]')
    .replace(/\s+/g, ' ')
    .trim();

  return body.slice(0, 1200);
}

export function maskSenderForStaging(rawFrom = '') {
  const em = String(rawFrom || '').trim();
  const m = em.match(/([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/);
  if (!m) return 'Office Forwarded Caller';
  const local = m[1];
  const maskedLocal = local.slice(0, 2) + '***';
  return `${maskedLocal}@${m[2].toLowerCase()}`;
}

export function classifyCareEmailDeterministic(subject = '', plainBody = '') {
  const blob = `${subject} ${plainBody}`.toLowerCase();
  if (/\b(?:hospital|icu|er|passed\s+away|funeral|hospice|emergency|fire|evict)\b/.test(blob)) {
    return { routedLane: 'urgent_pastoral_or_tide', urgencyTier: 'within_2h', humanOwnerRole: 'ordained_pastor', confidencePct: 96 };
  }
  if (/\b(?:surgery|new\s+baby|discharge|chemo|radiation|meals|recuperat)\b/.test(blob)) {
    return { routedLane: 'care_tide_14d', urgencyTier: 'within_12h', humanOwnerRole: 'care_lead', confidencePct: 94 };
  }
  if (/\b(?:electric\s+bill|utility|shutoff|rent|landlord|water\s+bill)\b/.test(blob)) {
    return { routedLane: 'direct_vendor_bill_verify', urgencyTier: 'within_24h', humanOwnerRole: 'care_fund_deacon', confidencePct: 93 };
  }
  if (/\b(?:private|confess|marriage|counsel|pastor\s+only|baptism)\b/.test(blob)) {
    return { routedLane: 'pastor_callback', urgencyTier: 'within_24h', humanOwnerRole: 'ordained_pastor', confidencePct: 92 };
  }
  return { routedLane: 'practical_favor', urgencyTier: 'within_24h', humanOwnerRole: 'care_lead', confidencePct: 89 };
}

export function buildHumanAttributedEmailReceipt({
  churchName = 'Local Church',
  humanOwnerRole = 'care_lead',
  responseWindow = 'within 24 hours'
} = {}) {
  const roleTitle = humanOwnerRole === 'ordained_pastor'
    ? 'an ordained pastor'
    : (humanOwnerRole === 'care_fund_deacon' ? 'a Care Fund deacon' : 'a Care Team lead');
  return `Received by ${churchName}: Your note has been placed directly on our private Care Desk so ${roleTitle} can follow up with you personally (${responseWindow}). Note: This is a simple delivery confirmation—no automated chatbot counsels or replies on behalf of our church. For immediate life or medical emergencies, please call local emergency services (911 / 999 / 112 / 000).`;
}

export async function handleInboundCareEmail(message, env) {
  const fromAddr = String(message?.from || '');
  const toAddr = String(message?.to || '');
  const loopCheck = isAutoSubmittedOrLoopEmail(message?.headers, fromAddr);
  if (loopCheck.loopBlocked) return { ok: true, droppedLoop: true, reason: loopCheck.reason };

  const atParts = toAddr.toLowerCase().split('@');
  const localPart = atParts[0] || '';
  const subParts = (atParts[1] || '').split('.');
  const plusMatch = localPart.match(/^care[+-]([a-z0-9_-]{2,40})$/);
  const tenantId = plusMatch ? plusMatch[1] : ((subParts.length >= 3 && subParts[0] !== 'splicetogether') ? subParts[0].replace(/[^a-z0-9_-]/g, '').slice(0, 40) : 'westbridge');

  let rawText = '';
  if (message?.raw) {
    const reader = message.raw.getReader ? message.raw.getReader() : null;
    if (reader) {
      const chunks = [];
      let total = 0;
      while (total < 32768) {
        const { done, value } = await reader.read();
        if (done || !value) break;
        chunks.push(value);
        total += value.byteLength || value.length || 0;
      }
      const merged = new Uint8Array(total);
      let off = 0;
      for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
      rawText = new TextDecoder().decode(merged);
    }
  }
  const subject = String(message?.headers?.get?.('subject') || 'Care Note').slice(0, 110);
  const cleanBody = extractBoundedPlainTextFromMime(rawText || subject);
  const cls = classifyCareEmailDeterministic(subject, cleanBody);
  const triageId = 'em_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);

  if (env?.DB) {
    const dbPrimary = typeof env.DB.withSession === 'function' ? env.DB.withSession('first-primary') : env.DB;
    await dbPrimary.prepare(
      "CREATE TABLE IF NOT EXISTS inbound_email_triage_queue (triage_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, sender_masked TEXT NOT NULL, subject_clean TEXT NOT NULL, routed_lane TEXT NOT NULL DEFAULT 'practical_favor', urgency_tier TEXT NOT NULL DEFAULT 'within_24h', human_owner_role TEXT NOT NULL DEFAULT 'care_lead', status TEXT NOT NULL DEFAULT 'staged', created_at TEXT NOT NULL DEFAULT (datetime('now')))"
    ).run().catch(() => {});
    await dbPrimary.prepare(
      "INSERT INTO inbound_email_triage_queue (triage_id, tenant_id, sender_masked, subject_clean, routed_lane, urgency_tier, human_owner_role, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'staged', datetime('now'))"
    ).bind(triageId, tenantId, maskSenderForStaging(fromAddr), subject.replace(SSN_OR_CARD_RE, '[REDACTED]'), cls.routedLane, cls.urgencyTier, cls.humanOwnerRole).run().catch(() => {});
  }
  return { ok: true, triageId, tenantId, ...cls };
}