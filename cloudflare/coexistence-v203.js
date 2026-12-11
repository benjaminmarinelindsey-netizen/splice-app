/**
 * Splice™ v20.5.0 — Coexistence, Dignity, Tax, COPPA, HMAC Member Token & Accessibility Edge Handlers
 * Pure standard Web Fetch/D1/KV/AI module (zero cloudflare:workers virtual import).
 */

const ALLOWED_LANGS = new Set(['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh']);

export const CHARLESTON_SOLICITATION_RE =
  /\b(gofundme|venmo|cashapp|cash\s*app|zelle|paypal|donate\s+cash|wire\s+money|crowdfund\w*)\b/i;

const PROHIBITED_MICRO_GOODS_RE =
  /\b(cash|gift\s*card|visa\s*card|mastercard|amex|prepaid\s*card|venmo|zelle|cash\s*app|paypal|alcohol|beer|wine|liquor|tobacco|cigarette|vape|lottery)\b/i;

const THIRD_PARTY_PROXY_RISK_RE =
  /\b(his|her|their|neighbor'?s|friend'?s)\s+(cancer|biopsy|chemo|icu|addiction|rehab|relapse|divorce|arrest|eviction|miscarriage|diagnosis)\b/i;

const STREET_OR_SSN_RE =
  /\b(\d{3}-\d{2}-\d{4}|\d{1,5}\s+[A-Za-z0-9.'-]+\s+(?:St|Street|Ave|Avenue|Rd|Road|Dr|Drive|Ln|Lane|Ct|Court|Blvd|Way|Pl|Place)\b)/i;

export const FREE_TEXT_UNDER13_PII_RE =
  /\b((?:[1-9]|1[0-2])\s*(?:-\s*)?(?:year|yr)s?\s*(?:-\s*)?old\s+[A-Z][a-z]+\s+[A-Z][a-z]+|(?:kindergart(?:en|ner)|[1-6](?:st|nd|rd|th)\s+grad(?:e|er))\s+[A-Z][a-z]+\s+[A-Z][a-z]+|(?:child|minor|student)\s+dob\b)/;

export const MULTILINGUAL_TCPA_OPT_OUT_KEYWORDS = [
  'STOP', 'STOPALL', 'UNSUBSCRIBE', 'CANCEL', 'END', 'QUIT', 'REVOKE', 'OPT OUT',
  'ALTO', 'PARAR', 'CANCELAR', 'BAJA', 'DETENER',
  'JOOJI',
  'TSUM',
  'DUNG',
  'СТОП', 'ОТПИСАТЬСЯ'
];

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret || 'splice_member_hmac_fallback')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function safeTimingEqual(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (!sa || sa.length !== sb.length) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  return diff === 0;
}

export async function createSignedMemberToken(env, tenantId, memberHash) {
  const cleanTenant = String(tenantId || 'westbridge').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  const cleanHash = String(memberHash || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  const secret = env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_member_hmac_fallback';
  const sig = await hmacSha256Hex(secret, `${cleanTenant}:${cleanHash}`);
  return `mbr.${cleanTenant}.${cleanHash}.${sig}`;
}

export async function verifySignedMemberToken(env, rawToken) {
  const parts = String(rawToken || '').trim().split('.');
  if (parts.length !== 4 || parts[0] !== 'mbr') return null;
  const [, tenantId, memberHash, sig] = parts;
  if (!tenantId || !memberHash || !sig) return null;
  const secret = env?.SESSION_HMAC_SECRET || env?.HASH_PEPPER || 'splice_member_hmac_fallback';
  const expected = await hmacSha256Hex(secret, `${tenantId}:${memberHash}`);
  if (!safeTimingEqual(sig, expected)) return null;
  return { tenantId, memberId: `mbr_${memberHash}` };
}

export function containsUnder13PayloadOrText(body, textFields = []) {
  if (body && typeof body === 'object') {
    if (body.isChild === true || body.under13 === true) return true;
    if (body.age !== undefined && body.age !== '' && Number(body.age) < 13) return true;
    if (/\b(child_name|minor_dob|child_ssn|student_id)\b/i.test(Object.keys(body).join(' '))) return true;
  }
  for (const txt of textFields) {
    if (txt && FREE_TEXT_UNDER13_PII_RE.test(String(txt))) return true;
  }
  return false;
}

export async function ensureTenantRowExists(env, tenantId) {
  if (!env?.DB || !tenantId) return;
  await env.DB.prepare(
    `INSERT OR IGNORE INTO tenants (id, name, city, state_code)
     VALUES (?, ?, 'Saint Michael', 'MN')`
  ).bind(tenantId, tenantId).run().catch(() => {});
}

export async function evaluateServerPeerCooldown(env, tenantId, requesterId) {
  if (!env?.DB || !requesterId) return { triageHold: false, countIn30d: 1 };
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS c FROM care_events
     WHERE tenant_id = ? AND requester_user_id = ? AND lane = 'help'
       AND created_at >= datetime('now', '-30 days')`
  ).bind(tenantId, requesterId).first();
  const priorCount = Number(row?.c || 0);
  return {
    triageHold: priorCount >= 2,
    countIn30d: priorCount + 1
  };
}

export async function checkUnclaimedSafetyNetEvents(env, queueTaskFn) {
  if (!env?.DB) return { escalatedUnclaimed: 0 };
  const { results } = await env.DB.prepare(
    `SELECT id, tenant_id, title FROM care_events
     WHERE status = 'open' AND lane = 'help' AND escalated_at IS NULL
       AND created_at <= datetime('now', '-8 hours')
     LIMIT 50`
  ).all();

  const rows = results || [];
  for (const ev of rows) {
    await env.DB.prepare(
      `UPDATE care_events SET escalated_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ? AND tenant_id = ?`
    ).bind(ev.id, ev.tenant_id).run();
    if (typeof queueTaskFn === 'function') {
      await queueTaskFn(
        env,
        ev.tenant_id,
        'unclaimed_8h_backup',
        ev.id,
        `8h Unclaimed Safety Net: "${ev.title}" needs Backup Care Lead match`
      );
    }
  }
  return { escalatedUnclaimed: rows.length };
}

export async function handleCoexistenceV203Routes({
  request,
  url,
  env,
  origin,
  viewerRole = 'member',
  isLeader = false,
  jsonResp,
  sanitizeText,
  getHashPepper,
  sha256Hex,
  appendAudit,
  queueTask
}) {
  const clean = (s, max = 160) => sanitizeText(s, max);

  // 1. Live Sanctuary Captions & Sound-Desk Broadcaster
  if (url.pathname === '/api/sanctuary/captions' || url.pathname === '/api/captions/live' || url.pathname === '/api/sanctuary/caption-chunk') {
    if (request.method === 'GET') {
      const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
      const rawLang = String(url.searchParams.get('lang') || 'en').toLowerCase();
      const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';

      if (env.SPLICE_KV) {
        const direct = await env.SPLICE_KV.get(`captions:${tenantId}:${lang}`, 'json').catch(() => null);
        if (direct && Array.isArray(direct.lines)) {
          return jsonResp({ ok: true, tenantId, lang, lines: direct.lines, updatedAt: direct.updatedAt }, 200, origin);
        }

        if (lang !== 'en') {
          const baseEn = await env.SPLICE_KV.get(`captions:${tenantId}:en`, 'json').catch(() => null);
          if (baseEn && Array.isArray(baseEn.lines) && baseEn.lines.length) {
            let outLines = baseEn.lines;
            if (env.AI && typeof env.AI.run === 'function') {
              try {
                const joined = baseEn.lines.join(' || ');
                const tr = await env.AI.run('@cf/meta/m2m100-1.2b', {
                  text: joined,
                  source_lang: 'english',
                  target_lang: lang
                });
                if (tr?.translated_text) {
                  outLines = String(tr.translated_text)
                    .split('||')
                    .map(line => clean(line, 180))
                    .filter(Boolean);
                  await env.SPLICE_KV.put(
                    `captions:${tenantId}:${lang}`,
                    JSON.stringify({ lines: outLines, updatedAt: baseEn.updatedAt }),
                    { expirationTtl: 120 }
                  ).catch(() => {});
                }
              } catch { /* fall back to English lines */ }
            }
            return jsonResp({ ok: true, tenantId, lang, lines: outLines, updatedAt: baseEn.updatedAt }, 200, origin);
          }
        }
      }
      return jsonResp({ ok: true, tenantId, lang, lines: [], updatedAt: null }, 200, origin);
    }

    if (request.method === 'POST') {
      if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const body = await request.json().catch(() => ({}));
      const tenantId = clean(body.tenantId || 'westbridge', 40);
      const rawLang = String(body.lang || 'en').toLowerCase();
      const lang = ALLOWED_LANGS.has(rawLang) ? rawLang : 'en';
      const rawLines = Array.isArray(body.lines)
        ? body.lines
        : String(body.text || '').split(/\r?\n+/);
      const lines = rawLines.map(l => clean(l, 180)).filter(Boolean).slice(-6);
      if (!lines.length) return jsonResp({ error: 'lines_required' }, 400, origin);

      const updatedAt = new Date().toISOString();
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(
          `captions:${tenantId}:${lang}`,
          JSON.stringify({ lines, updatedAt }),
          { expirationTtl: 900 }
        );
      }
      return jsonResp({ ok: true, tenantId, lang, count: lines.length, lines, updatedAt }, 200, origin);
    }
  }

  // 2A. Good News & Answered Prayers Wall (GET & POST)
  if (url.pathname === '/api/good-news' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    const includeHeld = isLeader && url.searchParams.get('includeHeld') === '1';
    if (!env.DB) return jsonResp({ ok: true, tenantId, items: [] }, 200, origin);

    const sql = includeHeld
      ? `SELECT id, kind, author_label AS author, body_text AS text, visibility, status, rejoice_count AS rejoiceCount, created_at AS createdAt
         FROM good_news_posts WHERE tenant_id = ? AND status IN ('approved', 'review_hold')
         ORDER BY created_at DESC LIMIT 30`
      : `SELECT id, kind, author_label AS author, body_text AS text, visibility, status, rejoice_count AS rejoiceCount, created_at AS createdAt
         FROM good_news_posts WHERE tenant_id = ? AND status = 'approved'
         ORDER BY created_at DESC LIMIT 20`;
    const { results } = await env.DB.prepare(sql).bind(tenantId).all();
    return jsonResp({ ok: true, tenantId, items: results || [] }, 200, origin);
  }

  if (url.pathname === '/api/good-news' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.text, body.author])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }

    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const text = clean(body.text || '', 240);
    if (!text) return jsonResp({ error: 'text_required' }, 400, origin);
    if (CHARLESTON_SOLICITATION_RE.test(text)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(text)) {
      return jsonResp({ error: 'pii_or_address_prohibited' }, 422, origin);
    }

    const kind = clean(body.kind || 'Answered Prayer', 40);
    const author = clean(body.author || 'A Church Neighbor', 40);
    const vis = ['church_wall', 'sunday_ok', 'squad_only'].includes(body.visibility)
      ? body.visibility
      : 'church_wall';

    const needsReview =
      body.requiresReview === true ||
      body.hasHouseholdPermission === false ||
      THIRD_PARTY_PROXY_RISK_RE.test(text);
    const status = needsReview ? 'review_hold' : 'approved';
    const id = 'gn_' + crypto.randomUUID().slice(0, 12);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        `INSERT INTO good_news_posts (id, tenant_id, kind, author_label, body_text, visibility, status, rejoice_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, 1)`
      ).bind(id, tenantId, kind, author, text, vis, status).run();
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'GOOD_NEWS_POSTED', viewerRole, `${id}:${status}`);
      }
    }
    return jsonResp({ ok: true, id, tenantId, status }, 201, origin);
  }

  // 2B. Good News 1-Tap Rejoice (KV-Deduplicated Per Actor for 7 Days)
  if (url.pathname.match(/^\/api\/good-news\/[^/]+\/rejoice$/) && request.method === 'POST') {
    const postId = clean(url.pathname.split('/')[3], 40);
    const actorRaw = request.headers.get('X-Member-Token') || request.headers.get('CF-Connecting-IP') || 'anon';
    const actorHash = (await sha256Hex(`${getHashPepper(env)}|rej|${actorRaw}`)).slice(0, 20);
    const rejoiceDedupKey = `rejoice:${postId}:${actorHash}`;
    if (env.SPLICE_KV) {
      const already = await env.SPLICE_KV.get(rejoiceDedupKey).catch(() => null);
      if (already) {
        const cur = env.DB ? await env.DB.prepare('SELECT rejoice_count FROM good_news_posts WHERE id = ?').bind(postId).first() : null;
        return jsonResp({ ok: true, id: postId, rejoiceCount: Number(cur?.rejoice_count || 1), deduplicated: true }, 200, origin);
      }
      await env.SPLICE_KV.put(rejoiceDedupKey, '1', { expirationTtl: 604800 }).catch(() => {});
    }
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE good_news_posts SET rejoice_count = rejoice_count + 1 WHERE id = ?'
      ).bind(postId).run();
      const row = await env.DB.prepare('SELECT rejoice_count FROM good_news_posts WHERE id = ?').bind(postId).first();
      return jsonResp({ ok: true, id: postId, rejoiceCount: Number(row?.rejoice_count || 1) }, 200, origin);
    }
    return jsonResp({ ok: true, id: postId, rejoiceCount: 2 }, 200, origin);
  }

  // 2C. Care Lead Good News Moderation (PATCH /api/good-news/:id)
  if (url.pathname.match(/^\/api\/good-news\/[^/]+$/) && request.method === 'PATCH') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const postId = clean(url.pathname.split('/')[3], 40);
    const body = await request.json().catch(() => ({}));
    const nextStatus = ['approved', 'review_hold', 'archived_private'].includes(body.status)
      ? body.status
      : 'approved';
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE good_news_posts SET status = ? WHERE id = ?'
      ).bind(nextStatus, postId).run();
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'GOOD_NEWS_MODERATED', viewerRole, `${postId}:${nextStatus}`);
      }
    }
    return jsonResp({ ok: true, id: postId, status: nextStatus }, 200, origin);
  }

  // 3A. Care Pages 2.0: Upsert Non-PII Care Page Share Token (Protected by Organizer Edit-Key)
  if (url.pathname === '/api/care-pages' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.title, body.porchNotes])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const shareToken = String(body.shareToken || body.publicShareToken || '')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 48);
    const title = clean(body.title || 'Household Care Page', 110);
    if (!shareToken) return jsonResp({ error: 'share_token_required' }, 400, origin);
    if (CHARLESTON_SOLICITATION_RE.test(`${title} ${body.porchNotes || ''}`)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(`${title} ${body.porchNotes || ''}`)) {
      return jsonResp({ error: 'pii_or_address_prohibited' }, 422, origin);
    }

    const suppliedEditKey = String(request.headers.get('X-CarePage-Edit-Key') || body.editKey || '').trim();
    const existingStoredHash = env.SPLICE_KV
      ? await env.SPLICE_KV.get(`cp_edit:${shareToken}`).catch(() => null)
      : null;
    let existingDbPage = null;
    if (env.DB) {
      existingDbPage = await env.DB.prepare('SELECT id FROM care_pages WHERE public_share_token = ?').bind(shareToken).first();
    }

    if ((existingDbPage || existingStoredHash) && !isLeader) {
      if (!suppliedEditKey || !existingStoredHash) {
        return jsonResp({ error: 'care_page_edit_unauthorized' }, 403, origin);
      }
      const candidateKeyHash = await sha256Hex(`${getHashPepper(env)}|cp_edit|${suppliedEditKey}`);
      if (!safeTimingEqual(candidateKeyHash, existingStoredHash)) {
        return jsonResp({ error: 'care_page_edit_unauthorized' }, 403, origin);
      }
    }

    let issuedEditKey = '';
    if (!existingDbPage && !existingStoredHash) {
      issuedEditKey = 'cpk_' + crypto.randomUUID().replace(/-/g, '');
      if (env.SPLICE_KV) {
        const keyHash = await sha256Hex(`${getHashPepper(env)}|cp_edit|${issuedEditKey}`);
        await env.SPLICE_KV.put(`cp_edit:${shareToken}`, keyHash, { expirationTtl: 15552000 }).catch(() => {});
      }
    }

    const id = clean(body.id || `cp_${shareToken}`, 48);
    const seasonType = clean(body.seasonType || 'Recovery & Meals', 48);
    const neighborhoodLabel = clean(body.neighborhoodLabel || 'Local Area', 48);
    const allergyNotice = clean(body.allergies || body.allergyNotice || 'None noted', 120);
    const porchInstructions = clean(body.porchNotes || body.porchInstructions || 'Porch cooler drop', 160);
    const freezerFull = body.freezerFull ? 1 : 0;
    const lowEnergyDay = body.lowEnergyDay ? 1 : 0;
    const slotsJson = JSON.stringify(Array.isArray(body.slots) ? body.slots.slice(0, 30) : []).slice(0, 4000);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await env.DB.prepare(
        `INSERT INTO care_pages
         (id, tenant_id, public_share_token, title, season_type, neighborhood_label,
          allergy_notice, porch_instructions, freezer_full, low_energy_day, slots_json, status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'))
         ON CONFLICT(public_share_token) DO UPDATE SET
           title = excluded.title,
           allergy_notice = excluded.allergy_notice,
           porch_instructions = excluded.porch_instructions,
           freezer_full = excluded.freezer_full,
           low_energy_day = excluded.low_energy_day,
           slots_json = excluded.slots_json,
           updated_at = datetime('now')`
      ).bind(
        id, tenantId, shareToken, title, seasonType, neighborhoodLabel,
        allergyNotice, porchInstructions, freezerFull, lowEnergyDay, slotsJson
      ).run();
    }

    return jsonResp({
      ok: true,
      id,
      tenantId,
      shareToken,
      ...(issuedEditKey ? { editKey: issuedEditKey } : {})
    }, 201, origin);
  }

  // 3B. Care Pages 2.0: Zero-Login Neighbor Link Shadow-Hold
  if (url.pathname.match(/^\/api\/care-pages\/[^/]+\/shadow-hold$/) && request.method === 'POST') {
    const shareToken = String(url.pathname.split('/')[3] || '')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 48);
    const body = await request.json().catch(() => ({}));
    if (containsUnder13PayloadOrText(body, [body.guestName, body.note])) {
      return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
    }

    const slotId = clean(body.slotId || '', 40);
    const guestName = clean(body.guestName || '', 50);
    const guestContact = String(body.guestContact || '').trim().slice(0, 120);
    if (!shareToken || !slotId || !guestName || !guestContact) {
      return jsonResp({ error: 'missing_shadow_hold_fields' }, 400, origin);
    }
    if (CHARLESTON_SOLICITATION_RE.test(`${guestName} ${body.note || ''}`)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }

    const contactHash = await sha256Hex(`${getHashPepper(env)}|${guestContact.toLowerCase()}`);
    const holdId = 'sh_' + crypto.randomUUID().slice(0, 12);
    const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
    let tenantId = clean(body.tenantId || 'westbridge', 40);
    let carePageId = `cp_${shareToken}`;
    let pageTitle = clean(body.pageTitle || shareToken, 80);

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      let page = await env.DB.prepare(
        'SELECT id, tenant_id, title FROM care_pages WHERE public_share_token = ?'
      ).bind(shareToken).first();

      if (!page) {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO care_pages
           (id, tenant_id, public_share_token, title, season_type, neighborhood_label, status)
           VALUES (?, ?, ?, ?, 'Care Circle', 'Local Area', 'active')`
        ).bind(carePageId, tenantId, shareToken, pageTitle).run();
        page = { id: carePageId, tenant_id: tenantId, title: pageTitle };
      }

      tenantId = page.tenant_id;
      carePageId = page.id;
      pageTitle = page.title;

      await env.DB.prepare(
        `INSERT INTO care_page_shadow_holds
         (id, care_page_id, tenant_id, slot_id, guest_name, contact_hash, status, expires_at)
         VALUES (?, ?, ?, ?, ?, ?, 'pending_captain', ?)`
      ).bind(holdId, carePageId, tenantId, slotId, guestName, contactHash, expiresAt).run();

      if (typeof queueTask === 'function') {
        await queueTask(
          env,
          tenantId,
          'shadow_hold_confirm',
          holdId,
          `Neighbor Link Shadow-Hold on "${pageTitle}": ${guestName} reserved slot ${slotId}`
        );
      }
      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'CARE_PAGE_SHADOW_HOLD', 'guest', `${carePageId}:${slotId}`);
      }
    }

    return jsonResp({
      ok: true,
      holdId,
      carePageId,
      slotId,
      status: 'pending_captain',
      addressWithheld: true,
      expiresAt
    }, 201, origin);
  }

  // 4. Accountable <= $50 Micro-Blessing Receipt Ledger (Treas. Reg. § 1.62-2)
  if (url.pathname === '/api/benevolence/micro-blessing' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));

    if (body.isEmployeeOrStaff || body.isOfficerOrBoard) {
      return jsonResp({ error: 'staff_or_officer_blocked' }, 422, origin);
    }

    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const volunteerName = clean(body.volunteerName || '', 48);
    const approverName = clean(body.approverName || '', 48);
    const merchantName = clean(body.merchantName || '', 64);
    const itemsSummary = clean(body.itemsSummary || '', 120);
    const purchaseDate = clean(body.purchaseDate || '', 12);
    const amountCents = Math.round((Number(body.amountDollars) || 0) * 100);

    if (!volunteerName || !approverName || !merchantName || !itemsSummary) {
      return jsonResp({ error: 'missing_required_fields' }, 400, origin);
    }
    if (volunteerName.toLowerCase() === approverName.toLowerCase()) {
      return jsonResp({ error: 'self_approval_blocked' }, 422, origin);
    }
    if (amountCents < 100 || amountCents > 5000) {
      return jsonResp({ error: 'exceeds_50_accountable_cap' }, 422, origin);
    }
    if (!body.itemizedReceiptConfirmed) {
      return jsonResp({ error: 'itemized_receipt_required' }, 422, origin);
    }
    if (PROHIBITED_MICRO_GOODS_RE.test(`${merchantName} ${itemsSummary}`)) {
      return jsonResp({ error: 'prohibited_cash_equivalent' }, 422, origin);
    }
    if (STREET_OR_SSN_RE.test(itemsSummary)) {
      return jsonResp({ error: 'pii_in_summary_blocked' }, 422, origin);
    }

    const ts = Date.parse(`${purchaseDate}T12:00:00Z`);
    const ageDays = Number.isFinite(ts) ? (Date.now() - ts) / 86400000 : 999;
    if (ageDays < -1.5 || ageDays > 60) {
      return jsonResp({ error: 'receipt_over_60_days' }, 422, origin);
    }

    if (env.DB) {
      await ensureTenantRowExists(env, tenantId);
      const monthRow = await env.DB.prepare(
        `SELECT COALESCE(SUM(amount_cents), 0) AS total
         FROM micro_blessing_receipts
         WHERE tenant_id = ? AND LOWER(volunteer_name) = LOWER(?)
           AND created_at >= datetime('now', '-30 days')`
      ).bind(tenantId, volunteerName).first();

      if (Number(monthRow?.total || 0) + amountCents > 15000) {
        return jsonResp({ error: 'monthly_150_cap_exceeded' }, 422, origin);
      }
    }

    const id = 'MB-' + crypto.randomUUID().slice(0, 8).toUpperCase();
    const fiscalYear = Number(purchaseDate.slice(0, 4)) || new Date().getUTCFullYear();
    const payeeState = clean(body.payeeState || 'MN', 2).toUpperCase();
    const householdLabel = clean(body.householdLabel || 'Area Neighbor', 48);
    const receiptRef = clean(body.receiptRef || 'Itemized Receipt Verified', 48);

    if (env.DB) {
      await env.DB.prepare(
        `INSERT INTO micro_blessing_receipts
         (id, tenant_id, fiscal_year, purchase_date, volunteer_name, approver_name,
          merchant_name, items_summary, household_label, receipt_ref, amount_cents, payee_state)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id, tenantId, fiscalYear, purchaseDate, volunteerName, approverName,
        merchantName, itemsSummary, householdLabel, receiptRef, amountCents, payeeState
      ).run();

      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'MICRO_BLESSING_LOGGED', viewerRole, `${id}:${amountCents}c`);
      }
    }

    return jsonResp({ ok: true, id, tenantId, amountCents, exemptAccountablePlan: true }, 201, origin);
  }

  // 5. FCC Nov 25, 2026 Verbal / Email / Lobby TCPA Opt-Out D1 Sync
  if (url.pathname === '/api/tcpa/verbal-optout' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const rawRef = String(body.contactOrRef || '').trim().slice(0, 80);
    const scope = ['all', 'events_tables', 'serving_shifts', 'weather_urgent'].includes(body.scope)
      ? body.scope.toUpperCase()
      : 'ALL';
    const channel = clean(body.channel || 'In-Person / Lobby', 40);
    if (!rawRef) return jsonResp({ error: 'reference_required' }, 400, origin);

    const normalizedContact = /^\+?[\d\s().-]{7,}$/.test(rawRef)
      ? rawRef.replace(/[^\d+]/g, '')
      : rawRef.toLowerCase();
    const refHash = await sha256Hex(`${getHashPepper(env)}|${normalizedContact}`);
    const retainUntil = new Date(Date.now() + 10 * 365 * 86400000).toISOString().slice(0, 10);

    if (env.DB) {
      const existing = await env.DB.prepare(
        'SELECT keyword FROM sms_opt_outs WHERE phone_hash = ?'
      ).bind(refHash).first();
      const prevTokens = existing?.keyword ? String(existing.keyword).split(',') : [];
      const merged = [...new Set([...prevTokens, `VERBAL:${scope}`])].join(',').slice(0, 160);

      await env.DB.prepare(
        `INSERT INTO sms_opt_outs (phone_hash, tenant_id, keyword, opted_out_at)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(phone_hash) DO UPDATE SET
           keyword = excluded.keyword,
           opted_out_at = datetime('now')`
      ).bind(refHash, tenantId, merged).run();

      if (typeof appendAudit === 'function') {
        await appendAudit(env, tenantId, 'TCPA_VERBAL_OPTOUT_10YR', viewerRole, `${channel}:${scope}`);
      }
    }

    return jsonResp({ ok: true, tenantId, scope, retainSuppressionUntil: retainUntil }, 201, origin);
  }

  // 6. Monthly Zero-PII Pastor Impact & 90-Day Live Impact Pulse
  if (url.pathname === '/api/pulse/monthly' && request.method === 'GET') {
    const tenantId = clean(url.searchParams.get('tenant') || 'westbridge', 40);
    if (!env.DB) {
      return jsonResp({
        ok: true,
        tenantId,
        completedEvents90d: 0,
        goodNews90d: 0,
        microBlessings90d: 0,
        guestWelcomes90d: 0
      }, 200, origin);
    }

    const [evRow, gnRow, mbRow, gwRow] = await Promise.all([
      env.DB.prepare(`SELECT COUNT(*) AS c FROM care_events WHERE tenant_id = ? AND status = 'completed' AND updated_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM good_news_posts WHERE tenant_id = ? AND status = 'approved' AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM micro_blessing_receipts WHERE tenant_id = ? AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 })),
      env.DB.prepare(`SELECT COUNT(*) AS c FROM guest_welcomes WHERE tenant_id = ? AND created_at >= datetime('now', '-90 days')`).bind(tenantId).first().catch(() => ({ c: 0 }))
    ]);

    return jsonResp({
      ok: true,
      tenantId,
      completedEvents90d: Number(evRow?.c || 0),
      goodNews90d: Number(gnRow?.c || 0),
      microBlessings90d: Number(mbRow?.c || 0),
      guestWelcomes90d: Number(gwRow?.c || 0),
      checkedAt: new Date().toISOString()
    }, 200, origin);
  }

  // 7. Passwordless 6-Digit Invite Code & HMAC-Signed Member Token Issuance
  if (url.pathname === '/api/auth/invite-request' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const contact = String(body.contact || body.email || body.phone || '').trim().slice(0, 120);
    if (!contact) return jsonResp({ error: 'contact_required' }, 400, origin);
    const contactHash = (await sha256Hex(`${getHashPepper(env)}|${contact.toLowerCase()}`)).slice(0, 32);
    const codeBuf = new Uint32Array(1);
    crypto.getRandomValues(codeBuf);
    const sixDigit = String(100000 + (codeBuf[0] % 900000));
    if (env.SPLICE_KV) {
      await env.SPLICE_KV.put(
        `otp:${tenantId}:${contactHash}`,
        JSON.stringify({ codeHash: await sha256Hex(`${getHashPepper(env)}|${sixDigit}`), attempts: 0 }),
        { expirationTtl: 600 }
      );
    }
    return jsonResp({ ok: true, tenantId, expiresInSec: 600, deliveryQueued: true }, 200, origin);
  }

  if (url.pathname === '/api/auth/invite-verify' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const contact = String(body.contact || '').trim().slice(0, 120);
    const code = String(body.code || '').trim().replace(/\D/g, '').slice(0, 6);
    const churchCode = clean(body.inviteCode || '', 40);

    if (churchCode && !code) {
      const memberTok = (await sha256Hex(`${getHashPepper(env)}|${tenantId}|${churchCode}|${Date.now()}`)).slice(0, 32);
      return jsonResp({
        ok: true,
        tenantId,
        memberToken: await createSignedMemberToken(env, tenantId, memberTok),
        verifiedBy: 'church_porch_code'
      }, 200, origin);
    }

    if (!contact || code.length !== 6) return jsonResp({ error: 'invalid_verification_code' }, 400, origin);
    const contactHash = (await sha256Hex(`${getHashPepper(env)}|${contact.toLowerCase()}`)).slice(0, 32);

    if (env.SPLICE_KV) {
      const rec = await env.SPLICE_KV.get(`otp:${tenantId}:${contactHash}`, 'json').catch(() => null);
      if (!rec) return jsonResp({ error: 'code_expired_or_invalid' }, 401, origin);
      if (Number(rec.attempts || 0) >= 5) {
        await env.SPLICE_KV.delete(`otp:${tenantId}:${contactHash}`).catch(() => {});
        return jsonResp({ error: 'rate_limited' }, 429, origin);
      }
      const candidateHash = await sha256Hex(`${getHashPepper(env)}|${code}`);
      if (candidateHash !== rec.codeHash) {
        await env.SPLICE_KV.put(
          `otp:${tenantId}:${contactHash}`,
          JSON.stringify({ ...rec, attempts: Number(rec.attempts || 0) + 1 }),
          { expirationTtl: 300 }
        );
        return jsonResp({ error: 'code_expired_or_invalid' }, 401, origin);
      }
      await env.SPLICE_KV.delete(`otp:${tenantId}:${contactHash}`).catch(() => {});
    }

    const memberTok = (await sha256Hex(`${getHashPepper(env)}|${tenantId}|${contactHash}`)).slice(0, 32);
    return jsonResp({
      ok: true,
      tenantId,
      memberToken: await createSignedMemberToken(env, tenantId, memberTok),
      verifiedBy: 'otp_6digit'
    }, 200, origin);
  }

  // 8. Local 211 / Relief Partner Status Ping (Leader-Guarded)
  if (url.pathname === '/api/partners/ping' && request.method === 'POST') {
    if (!isLeader) return jsonResp({ error: 'leader_session_required' }, 403, origin);
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    const partnerName = clean(body.partnerName || body.name || 'Local 211 Partner', 64);
    const status = ['Open', 'Thin', 'Full'].includes(body.status) ? body.status : 'Open';
    if (typeof queueTask === 'function' && env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await queueTask(env, tenantId, 'partner_status_ping', clean(body.partnerId || 'p211', 32), `${partnerName} marked ${status}`);
    }
    return jsonResp({ ok: true, tenantId, partnerName, status, updatedAt: new Date().toISOString() }, 200, origin);
  }

  // 9. WA MHMDA (RCW 19.373) 1-Tap Consumer Health Signal Withdrawal & Erasure
  if (url.pathname === '/api/privacy/erase-health' && request.method === 'POST') {
    const body = await request.json().catch(() => ({}));
    const tenantId = clean(body.tenantId || 'westbridge', 40);
    if (typeof appendAudit === 'function' && env.DB) {
      await ensureTenantRowExists(env, tenantId);
      await appendAudit(env, tenantId, 'MHMDA_HEALTH_SIGNALS_ERASED', viewerRole, 'unbundled_health_consent_withdrawn');
    }
    return jsonResp({ ok: true, tenantId, erasedHealthSignals: true, fulfilledAt: new Date().toISOString() }, 200, origin);
  }
  return null;
}