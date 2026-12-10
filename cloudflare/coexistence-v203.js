/**
 * Splice™ v20.3 — Coexistence, Dignity, Tax & Accessibility Edge Handlers
 * Pure standard Web Fetch/D1/KV/AI module (zero cloudflare:workers virtual import)
 * so both Cloudflare workerd and Node E2E contract tests execute the exact same code.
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

function hasUnder13Fields(body) {
  if (!body || typeof body !== 'object') return false;
  if (body.isChild === true || body.under13 === true) return true;
  if (body.age !== undefined && Number(body.age) < 13) return true;
  return /\b(child_name|minor_dob|child_ssn|student_id)\b/i.test(Object.keys(body).join(' '));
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

  // 1. Live Sanctuary Captions (8-Language Stream Listener & Sound-Desk Publisher)
  if (url.pathname === '/api/sanctuary/captions' || url.pathname === '/api/captions/live') {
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
      const rawLines = Array.isArray(body.lines) ? body.lines : [body.text || ''];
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
      return jsonResp({ ok: true, tenantId, lang, count: lines.length, updatedAt }, 200, origin);
    }
  }

  // 2. Restored Good News & Answered Prayers Wall (With Proxy-Safety Hold)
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
    if (hasUnder13Fields(body)) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);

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

  if (url.pathname.match(/^\/api\/good-news\/[^/]+\/rejoice$/) && request.method === 'POST') {
    const postId = clean(url.pathname.split('/')[3], 40);
    if (env.DB) {
      await env.DB.prepare(
        'UPDATE good_news_posts SET rejoice_count = rejoice_count + 1 WHERE id = ?'
      ).bind(postId).run();
      const row = await env.DB.prepare('SELECT rejoice_count FROM good_news_posts WHERE id = ?').bind(postId).first();
      return jsonResp({ ok: true, id: postId, rejoiceCount: Number(row?.rejoice_count || 1) }, 200, origin);
    }
    return jsonResp({ ok: true, id: postId, rejoiceCount: 2 }, 200, origin);
  }

  // 3. Care Pages 2.0: Zero-Login Neighbor Link Shadow-Hold (Address Withheld + Charleston Guard)
  if (url.pathname.match(/^\/api\/care-pages\/[^/]+\/shadow-hold$/) && request.method === 'POST') {
    const shareToken = clean(url.pathname.split('/')[3], 48);
    const body = await request.json().catch(() => ({}));
    if (hasUnder13Fields(body)) return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);

    const slotId = clean(body.slotId || '', 40);
    const guestName = clean(body.guestName || '', 50);
    const guestContact = String(body.guestContact || '').trim().slice(0, 120);
    if (!slotId || !guestName || !guestContact) {
      return jsonResp({ error: 'missing_shadow_hold_fields' }, 400, origin);
    }
    if (CHARLESTON_SOLICITATION_RE.test(`${guestName} ${body.note || ''}`)) {
      return jsonResp({ error: 'solicitation_prohibited' }, 422, origin);
    }

    const contactHash = await sha256Hex(`${getHashPepper(env)}|${guestContact.toLowerCase()}`);
    const holdId = 'sh_' + crypto.randomUUID().slice(0, 12);
    const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
    let tenantId = clean(body.tenantId || 'westbridge', 40);
    let carePageId = shareToken;

    if (env.DB) {
      const page = await env.DB.prepare(
        'SELECT id, tenant_id, title FROM care_pages WHERE public_share_token = ?'
      ).bind(shareToken).first();
      if (!page) return jsonResp({ error: 'care_page_not_found' }, 404, origin);
      tenantId = page.tenant_id;
      carePageId = page.id;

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
          `Neighbor Link Shadow-Hold on "${page.title}": ${guestName} reserved slot ${slotId}`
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

  return null;
}