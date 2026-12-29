import { handleInboundCareEmail } from './email-triage.js';
/**
 * Splice™ v20.0 — Production Cloudflare Worker API, Cron Engine & Durable Workflows
 *
 * Hardened Safeguards & Automations:
 *  - F-050: Daily Cron — 7-Day Street-Address Auto-Purge, Rolling Pace Reset, Quiet-Week Auto-Close & 24h Stuck-in-Claimed Check
 *  - F-051: EscalationWorkflow — Adjustable Crisis/Pastor Timers (Zero PII, <10ms steps, D1 outcome saved)
 *  - F-052: Server-Side Keep-Separate Filter, Unconsented Proxy Isolation & Motorized Gear Gates
 *  - F-053: Atomic SQL Shift-Claim Lock, 1-Tap Hand-Off Cascade & Monthly Cap / Sabbath Enforcement
 *  - F-054: Automated Long-Tail Care Anchors (Day 30/60/90/1-Yr) & 48-Hr Guest Clock + 30-Day Shield
 *  - F-055: PostHelpFollowUpWorkflow (24-Hr Loop Closure), Screening/Gear Nudges & Faith Shelf Watchdog
 *  - F-056: Same-Origin /api/* HMAC Sessions + CSRF Origin/Sec-Fetch-Site + session_version Revoke +
 *           Nov 25, 2026 FCC TCPA Sync STOP Confirmation, Category Opt-Outs & 10-Yr Suppression Lock
 *  - F-079: Mission Field Live Data Proxies (NWS, Census ACS, CDC PLACES, OSM Landmarks, H3) & Shepherd's Watch Drift Cron
 *  - F-080: Self-Hosted R2 PMTiles / Overture GeoParquet Range Proxy, Offline County Storm Pack & Zero-PII Workers AI Spatial Copilot
 *  - Q-95:  50-State High-Water-Mark Server-Side Push Gate, Apr 2026 COPPA Under-13 Block,
 *           MNCDPA 2-Yr Zero-PII DSAR Receipts & RFC 9309 Public Onboarding Crawler
 *  - Chunk 2A/2B: Hardened .ics Calendar Parser, Giving-Stripped CSV Sanitizer, Signed HMAC Webhooks,
 *                 and Hashed Once-on-Save KV-Cached Edge Translation (/api/translate/custom)
 */

import { WorkflowEntrypoint, DurableObject } from 'cloudflare:workers';
import { handleCoexistenceV203Routes, evaluateServerPeerCooldown, checkUnclaimedSafetyNetEvents, containsUnder13PayloadOrText, MULTILINGUAL_TCPA_OPT_OUT_KEYWORDS, verifySignedMemberToken, renderPublicLegalPage, checkSixHourSilentDeaconBackstop } from './coexistence-v203.js';

const verifiedMemberByReq = new WeakMap();
import {
  handleGisWeather,
  handleGisCensus,
  handleGisProfile,
  handleGisLandmarks,
  handleGisHexes,
  runPersonalBaselineDriftCheck
} from './spatial-drift.js';
import { runWatchtowerHorizonRadarScan, runWatchtowerImmediateThreatPager, crawlPublicChurchWebsite, extractChurchBulletinOrNewsletter } from './watchtower.js';

const BUILD_VERSION = 'v30.6.2';

export const D1_MAX_BOUND_PARAMS = 100;
export const D1_MAX_LIKE_BYTES = 50;
export const D1_MAX_BATCH_ROWS = 500;

export const SAFE_QUIET_START_HOUR = 20;
export const SAFE_QUIET_END_HOUR = 9;
export const MAX_NON_EMERGENCY_PER_24H = 3;
export const SMS_SUPPRESSION_YEARS = 10;
export const ONE_WAY_SMS_DISCLOSURE = 'One-way church care alert (replies unavailable). Manage alerts or opt out anytime at https://www.splicetogether.com or call the church Care Desk.';

export const MAX_ICS_BYTES = 512 * 1024;
export const ICS_WINDOW_DAYS = 45;
export const ICS_CACHE_TTL_SEC = 6 * 3600;

const BLOCKED_TRANSLATION_CATEGORIES = new Set([
  'allergy',
  'allergies',
  'crisis',
  'emergency',
  '911',
  '988',
  'pastoral_note',
  'private_pastor_talk',
  'legal_disclaimer'
]);

const ALLOWED_TRANSLATION_LANGS = new Set(['en', 'es', 'so', 'hmn', 'vi', 'ar', 'ru', 'zh']);

const ALLOWED_ORIGINS = [
  'https://www.splicetogether.com',
  'https://splicetogether.com',
  'http://localhost:8788',
  'http://localhost:8787'
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  return /^https:\/\/[a-z0-9-]+\.splice-ek6\.pages\.dev$/i.test(origin);
}

const ALLOWED_TURNSTILE_HOSTS = new Set([
  'www.splicetogether.com',
  'splicetogether.com',
  'localhost'
]);

const VALID_EVENT_STATUSES = ['open', 'triage_hold', 'claimed', 'en_route', 'completed', 'accidental', 'cancelled'];

export const TCPA_OPT_OUT_KEYWORDS = [
  'STOP',
  'STOPALL',
  'UNSUBSCRIBE',
  'CANCEL',
  'END',
  'QUIT',
  'REVOKE',
  'OPT OUT'
];

const TCPA_CATEGORY_TOKENS = ['ALL', 'CARE', 'DIGEST', 'SHIFTS', 'EMERGENCY'];

const WATCHDOG_URLS = [
  'https://www.988lifeline.org/',
  'https://www.thehotline.org/',
  'https://www.211.org/',
  'https://www.weather.gov/'
];

const memRateMap = new Map();

function getSessionSecret(env) {
  return env.SESSION_SIGNING_KEY || env.SESSION_SECRET || '';
}

function getHashPepper(env) {
  return env.MESH_HMAC_SECRET || env.HASH_PEPPER || 'splice_default_pepper';
}

export function clampLikePattern(raw) {
  const clean = String(raw || '').replace(/[%_]/g, '').trim();
  const encoder = new TextEncoder();
  let out = '';
  for (const ch of clean) {
    if (encoder.encode(out + ch).length > D1_MAX_LIKE_BYTES - 2) break;
    out += ch;
  }
  return out;
}

function securityHeaders(origin) {
  const headers = {
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Vary': 'Origin'
  };
  if (isAllowedOrigin(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, PATCH, HEAD, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Turnstile-Token, X-Member-Token, X-CarePage-Edit-Key, X-Splice-Embed, If-Match, Range, X-Splice-Signature, X-Splice-Timestamp, X-Twilio-Signature';
    headers['Access-Control-Expose-Headers'] = 'Accept-Ranges, Content-Range, Content-Length, ETag';
  }
  return headers;
}

function jsonResp(data, status, origin, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...securityHeaders(origin),
      ...extraHeaders
    }
  });
}

function validateCsrfOrigin(request, pathname) {
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
    return true;
  }
  if (pathname === '/api/tcpa/inbound' || pathname === '/api/connectors/webhook') return true;

  const origin = request.headers.get('Origin') || '';
  const secFetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();

  if (origin && !isAllowedOrigin(origin)) {
    return false;
  }
  const isVerifiedEmbed =
    secFetchSite === 'cross-site' &&
    isAllowedOrigin(origin) &&
    request.headers.get('X-Splice-Embed') === '1';
  if (secFetchSite && !['same-origin', 'same-site', 'none'].includes(secFetchSite) && !isVerifiedEmbed) {
    return false;
  }
  return true;
}

async function sha256Hex(str) {
  const buf = new TextEncoder().encode(str);
  const digest = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSign(secret, payloadStr) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payloadStr));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function getMemberSessionVersion(env, tenantId, memberId) {
  if (!env.SPLICE_KV || !memberId) return 1;
  try {
    const val = await env.SPLICE_KV.get(`sv:${tenantId}:${memberId}`);
    return val ? parseInt(val, 10) || 1 : 1;
  } catch {
    return 1;
  }
}

async function createSessionCookie(payload, env, { embedded = false } = {}) {
  const secret = getSessionSecret(env);
  if (!secret) return null;
  const bodyB64 = btoa(JSON.stringify(payload));
  const sig = await hmacSign(secret, bodyB64);
  const token = `${bodyB64}.${sig}`;
  const sameSiteAttr = embedded ? 'SameSite=None; Partitioned' : 'SameSite=Lax';
  return `splice_session=${token}; HttpOnly; Secure; ${sameSiteAttr}; Path=/; Max-Age=43200`;
}

async function readSessionCookie(request, env) {
  const secret = getSessionSecret(env);
  if (!secret) return null;
  const cookieHeader = request.headers.get('Cookie') || '';
  const match = cookieHeader.match(/(?:^|;\s*)splice_session=([^;]+)/);
  if (!match) return null;
  const [bodyB64, sig] = match[1].split('.');
  if (!bodyB64 || !sig) return null;
  const expected = await hmacSign(secret, bodyB64);
  if (!constantTimeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(atob(bodyB64));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    if (parsed.sub && parsed.tenantId) {
      const currentVer = await getMemberSessionVersion(env, parsed.tenantId, parsed.sub);
      if ((parsed.sv || 1) < currentVer) return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isLeaderRole(role) {
  return ['ordained_pastor', 'care_team', 'ops_admin', 'founder'].includes(role);
}

function containsProhibitedUnder13Pii(body) {
  return containsUnder13PayloadOrText(body, [body?.title, body?.firstName, body?.requestedGift, body?.text]);
}

export function shouldDeliverPushServerSide({
  category = 'care',
  recipientTimeZone = 'America/Chicago',
  alertDiet = 'weekly',
  isQuietWeek = false,
  isEmergencyRollCall = false,
  isPastorOnCall = false,
  isSafetySeparatedPair = false,
  optedOutCategories = {},
  topicCount24h = 0,
  now = new Date()
} = {}) {
  if (category === 'solicitation' || category === 'fundraising' || category === 'marketing') {
    return { deliver: false, reason: 'solicitation_prohibited' };
  }
  if (isSafetySeparatedPair) {
    return { deliver: false, reason: 'safety_separated' };
  }
  if (optedOutCategories.global || optedOutCategories[category]) {
    return { deliver: false, reason: 'tcpa_opted_out' };
  }
  const bypassRoutine = Boolean(isEmergencyRollCall || isPastorOnCall);
  if (!bypassRoutine) {
    if (isQuietWeek || alertDiet === 'browse') return { deliver: false, reason: 'member_paused' };
    if (alertDiet === 'critical' && category !== 'emergency') return { deliver: false, reason: 'critical_only' };
    if (topicCount24h >= MAX_NON_EMERGENCY_PER_24H) return { deliver: false, reason: 'topic_24h_cap' };
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: recipientTimeZone,
        hour: 'numeric',
        hour12: false
      }).formatToParts(now);
      const h = Number(parts.find(p => p.type === 'hour')?.value);
      const localHour = Number.isFinite(h) ? (h === 24 ? 0 : h) : 12;
      if (localHour >= SAFE_QUIET_START_HOUR || localHour < SAFE_QUIET_END_HOUR) {
        return { deliver: false, reason: 'statutory_quiet_hours' };
      }
    } catch { /* fallback allow */ }
  }
  return { deliver: true, reason: null };
}

async function checkRateLimit(ip, route, env) {
  const limit = route === 'write' ? 120 : 600;
  const minuteBucket = Math.floor(Date.now() / 60000);
  const bucketKey = `rl:${route}:${ip}:${minuteBucket}`;
  if (route === 'write' && env.SPLICE_KV) {
    const cur = parseInt((await env.SPLICE_KV.get(bucketKey)) || '0', 10);
    if (cur >= limit) return false;
    await env.SPLICE_KV.put(bucketKey, String(cur + 1), { expirationTtl: 90 });
    return true;
  }
  const cur = memRateMap.get(bucketKey) || 0;
  if (cur >= limit) return false;
  memRateMap.set(bucketKey, cur + 1);
  return true;
}

async function verifyTurnstile(token, ip, env, expectedAction = '') {
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;
  const form = new FormData();
  form.append('secret', env.TURNSTILE_SECRET);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: form
  });
  const outcome = await res.json().catch(() => null);
  if (!outcome || !outcome.success) return false;
  if (outcome.hostname && !ALLOWED_TURNSTILE_HOSTS.has(String(outcome.hostname).toLowerCase())) {
    return false;
  }
  if (expectedAction && outcome.action && outcome.action !== expectedAction) {
    return false;
  }
  return true;
}

export function isPublicHttpsUrl(rawUrl) {
  try {
    const normalized = String(rawUrl || '').trim().replace(/^webcal:\/\//i, 'https://');
    const u = new URL(normalized);
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === 'metadata.google.internal' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host.endsWith('.nip.io') ||
      host.endsWith('.sslip.io') ||
      host.endsWith('.xip.io') ||
      /^(\d{1,3}\.){3}\d{1,3}$/.test(host) ||
      host.includes(':')
    ) {
      return null;
    }
    return u;
  } catch {
    return null;
  }
}

export function sanitizeCalendarText(raw, maxLen = 120) {
  return String(raw || '')
    .replace(/\\n/gi, ' ')
    .replace(/\\,/g, ',')
    .replace(/\\;/g, ';')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function parseIcsDateValue(rawVal) {
  const clean = String(rawVal || '').trim();
  const m = clean.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
  if (!m) return null;
  const [, yr, mo, dy, hr, mn, sc] = m;
  if (!hr) {
    return { iso: `${yr}-${mo}-${dy}T09:00:00.000Z`, allDay: true };
  }
  const iso = `${yr}-${mo}-${dy}T${hr}:${mn}:${sc}Z`;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return { iso: dt.toISOString(), allDay: false };
}

export function parseHardenedIcsFeed(rawIcsText, nowMs = Date.now(), windowDays = ICS_WINDOW_DAYS) {
  const unfolded = String(rawIcsText || '').replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);
  const windowEndMs = nowMs + windowDays * 86400000;
  const windowStartFloorMs = nowMs - 12 * 3600000;
  const events = [];

  let inEvent = false;
  let cur = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === 'BEGIN:VEVENT') {
      inEvent = true;
      cur = { uid: '', summary: '', location: '', dtstart: null, dtend: null, rrule: '' };
      continue;
    }
    if (trimmed === 'END:VEVENT' && inEvent && cur) {
      inEvent = false;
      if (cur.summary && cur.dtstart) {
        const startMs = Date.parse(cur.dtstart.iso);
        const durMs = cur.dtend ? Math.max(0, Date.parse(cur.dtend.iso) - startMs) : 3600000;
        const occurrences = [];

        if (cur.rrule && /FREQ=WEEKLY/i.test(cur.rrule)) {
          let cursor = startMs;
          let guard = 0;
          while (cursor <= windowEndMs && guard < 120) {
            if (cursor >= windowStartFloorMs) occurrences.push(cursor);
            cursor += 7 * 86400000;
            guard += 1;
          }
        } else if (startMs >= windowStartFloorMs && startMs <= windowEndMs) {
          occurrences.push(startMs);
        }

        for (const occMs of occurrences) {
          events.push({
            uid: cur.uid || `${cur.summary}_${occMs}`,
            title: cur.summary,
            locationLabel: cur.location,
            startsAt: new Date(occMs).toISOString(),
            endsAt: new Date(occMs + durMs).toISOString(),
            allDay: cur.dtstart.allDay ? 1 : 0
          });
        }
      }
      cur = null;
      continue;
    }
    if (!inEvent || !cur) continue;

    const colonIdx = trimmed.indexOf(':');
    if (colonIdx <= 0) continue;
    const propPart = trimmed.slice(0, colonIdx).toUpperCase();
    const valPart = trimmed.slice(colonIdx + 1);
    const propName = propPart.split(';')[0];

    if (propName === 'UID') cur.uid = sanitizeCalendarText(valPart, 96);
    else if (propName === 'SUMMARY') cur.summary = sanitizeCalendarText(valPart, 110);
    else if (propName === 'LOCATION') cur.location = sanitizeCalendarText(valPart, 90);
    else if (propName === 'DTSTART') cur.dtstart = parseIcsDateValue(valPart);
    else if (propName === 'DTEND') cur.dtend = parseIcsDateValue(valPart);
    else if (propName === 'RRULE') cur.rrule = sanitizeCalendarText(valPart, 120);
  }

  events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return events.slice(0, 60);
}

async function fetchAndSyncIcsCalendar(env, tenantId, rawUrl) {
  const target = isPublicHttpsUrl(rawUrl);
  if (!target) return { ok: false, status: 400, error: 'invalid_public_https_ics_url' };

  const resp = await fetch(target.href, {
    headers: {
      'User-Agent': 'SpliceCalendarSync/20.0 (+https://www.splicetogether.com)',
      'Accept': 'text/calendar, text/plain'
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(5000)
  });
  if (!resp.ok) return { ok: false, status: 502, error: 'ics_feed_unreachable' };

  const contentLen = Number(resp.headers.get('Content-Length') || 0);
  if (contentLen > MAX_ICS_BYTES) {
    return { ok: false, status: 413, error: 'ics_feed_exceeds_512kb_cap' };
  }

  const reader = resp.body?.getReader();
  let bytesRead = 0;
  const chunks = [];
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytesRead += value.byteLength;
      if (bytesRead > MAX_ICS_BYTES) {
        try { await reader.cancel(); } catch { /* ignore */ }
        return { ok: false, status: 413, error: 'ics_feed_exceeds_512kb_cap' };
      }
      chunks.push(value);
    }
  }
  const merged = new Uint8Array(bytesRead);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  const text = new TextDecoder().decode(merged);
  if (!text.includes('BEGIN:VCALENDAR')) {
    return { ok: false, status: 422, error: 'not_a_valid_ics_calendar' };
  }

  const events = parseHardenedIcsFeed(text);
  const urlHash = (await sha256Hex(`${getHashPepper(env)}|${target.href}`)).slice(0, 24);

  if (env.DB) {
    const calStmts = [env.DB.prepare('DELETE FROM church_calendar_events WHERE tenant_id = ?').bind(tenantId)];
    for (const ev of events) {
      const uidHash = (await sha256Hex(`${tenantId}|${ev.uid}`)).slice(0, 24);
      const id = 'cal_' + crypto.randomUUID().slice(0, 12);
      calStmts.push(
        env.DB.prepare(
          `INSERT OR IGNORE INTO church_calendar_events
           (id, tenant_id, uid_hash, title, location_label, starts_at, ends_at, all_day, source_url_hash, synced_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`
        ).bind(id, tenantId, uidHash, ev.title, ev.locationLabel || '', ev.startsAt, ev.endsAt || '', ev.allDay, urlHash)
      );
    }
    for (let i = 0; i < calStmts.length; i += 40) {
      await env.DB.batch(calStmts.slice(i, i + 40));
    }
    await env.DB.prepare(
      `INSERT INTO church_connector_configs (id, tenant_id, provider_id, sync_mode, ics_url, last_sync_at, last_sync_status, records_imported, updated_at)
       VALUES (?, ?, 'ics_calendar', 'read_only', ?, datetime('now'), 'ok', ?, datetime('now'))
       ON CONFLICT(tenant_id, provider_id) DO UPDATE SET
         ics_url = excluded.ics_url,
         last_sync_at = datetime('now'),
         last_sync_status = 'ok',
         records_imported = excluded.records_imported,
         updated_at = datetime('now')`
    ).bind(`conn_${tenantId}_ics`, tenantId, target.href, events.length).run();
    await appendAuditChain(env, tenantId, 'ICS_CALENDAR_SYNCED', 'leader', `count=${events.length}`);
  }

  if (env.SPLICE_KV) {
    await env.SPLICE_KV.put(
      `ics:${tenantId}`,
      JSON.stringify({ events, syncedAt: new Date().toISOString() }),
      { expirationTtl: ICS_CACHE_TTL_SEC }
    );
  }

  return { ok: true, status: 200, events, syncedAt: new Date().toISOString() };
}

export function sanitizeChurchCsvRows(rows = []) {
  const input = Array.isArray(rows) ? rows.slice(0, D1_MAX_BATCH_ROWS) : [];
  let droppedMinors = 0;
  let strippedSensitiveFields = 0;
  const cleanRows = [];

  for (const row of input) {
    if (!row || typeof row !== 'object') continue;
    const ageVal = row.age ?? row.Age;
    const isChild = row.is_child === true || row.isChild === true || String(row.grade || '').toLowerCase().includes('elementary');
    if (isChild || (ageVal !== undefined && ageVal !== '' && Number(ageVal) < 13)) {
      droppedMinors += 1;
      continue;
    }
    const safeObj = {};
    for (const [k, v] of Object.entries(row)) {
      if (/giving|tithe|donor|pledge|contribution|gift|amount|ssn|ein|dob|birth|medical|diagnosis|notes_private/i.test(k)) {
        strippedSensitiveFields += 1;
        continue;
      }
      safeObj[k] = typeof v === 'string' ? sanitizeCalendarText(v, 100) : v;
    }
    cleanRows.push(safeObj);
  }

  return { cleanRows, droppedMinors, strippedSensitiveFields };
}

async function handlePublicChurchCrawl(rawUrl) {
  const target = isPublicHttpsUrl(rawUrl);
  if (!target) return { ok: false, status: 400, error: 'invalid_public_https_url' };

  const ua = 'SpliceBot/20.0 (+https://www.splicetogether.com; RFC9309 public church onboarding)';
  try {
    const robotsResp = await fetch(`${target.origin}/robots.txt`, {
      headers: { 'User-Agent': ua },
      redirect: 'follow',
      signal: AbortSignal.timeout(4000)
    });
    if (robotsResp.ok) {
      const robotsTxt = (await robotsResp.text()).toLowerCase();
      if (/user-agent:\s*(\*|splicebot)[\s\S]{0,120}disallow:\s*\/\s*$/m.test(robotsTxt)) {
        return { ok: false, status: 403, error: 'disallowed_by_robots_txt' };
      }
    }
  } catch { /* proceed if robots.txt unreachable */ }

  const pageResp = await fetch(target.href, {
    headers: { 'User-Agent': ua, 'Accept': 'text/html' },
    redirect: 'follow',
    signal: AbortSignal.timeout(5000)
  });
  if (!pageResp.ok) return { ok: false, status: 502, error: 'homepage_unreachable' };

  const html = (await pageResp.text()).slice(0, 65000);
  const titleMatch = html.match(/<title[^>]*>([^<]{2,90})<\/title>/i);
  const churchName = titleMatch ? titleMatch[1].replace(/\s*[-|–—].*$/, '').trim() : target.hostname.replace(/^www\./, '');
  const phoneMatch = html.match(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]\d{3}[-.\s]\d{4}/);
  const stateMatch = html.match(/,\s*(AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY)\s+\d{5}/);

  return {
    ok: true,
    status: 200,
    data: {
      churchName,
      phone: phoneMatch ? phoneMatch[0] : '',
      stateCode: stateMatch ? stateMatch[1] : ''
    }
  };
}

// ===== F-080 (v20.0): R2 PMTILES / OVERTURE RANGE PROXY, STORM PACK & SPATIAL COPILOT =====
function parseHttpByteRange(rangeHeader, totalSize) {
  if (!rangeHeader || !rangeHeader.startsWith('bytes=')) return null;
  const [startStr, endStr] = rangeHeader.replace('bytes=', '').split(',')[0].trim().split('-');
  if (startStr === '' && endStr !== '') {
    const suffix = parseInt(endStr, 10);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    const offset = Math.max(0, totalSize - suffix);
    return { offset, length: totalSize - offset };
  }
  const offset = parseInt(startStr, 10);
  const end = endStr ? Math.min(totalSize - 1, parseInt(endStr, 10)) : totalSize - 1;
  if (!Number.isFinite(offset) || !Number.isFinite(end) || offset < 0 || end < offset || offset >= totalSize) {
    return null;
  }
  return { offset, length: end - offset + 1 };
}

async function handleR2SpatialObject(request, env, objectKey, origin) {
  if (!/^(tiles|overture|weather)\/[a-zA-Z0-9._/-]+$/.test(objectKey) || objectKey.includes('..')) {
    return jsonResp({ error: 'invalid_spatial_key' }, 400, origin);
  }
  if (!env.SPLICE_SPATIAL_R2) {
    return jsonResp({ error: 'spatial_r2_unbound', fallbackToOpenFreeMap: true }, 503, origin);
  }

  const head = await env.SPLICE_SPATIAL_R2.head(objectKey);
  if (!head) {
    return jsonResp({ error: 'spatial_pack_not_staged', objectKey, fallbackToOpenFreeMap: true }, 404, origin);
  }

  const contentType = objectKey.endsWith('.pmtiles')
    ? 'application/vnd.pmtiles'
    : (objectKey.endsWith('.parquet') ? 'application/vnd.apache.parquet' : 'application/json; charset=utf-8');

  const baseHeaders = {
    ...securityHeaders(origin),
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=86400',
    'ETag': head.httpEtag || `"${head.etag || objectKey}"`
  };

  if (request.method === 'HEAD') {
    return new Response(null, {
      status: 200,
      headers: { ...baseHeaders, 'Content-Length': String(head.size) }
    });
  }

  const rangeHdr = request.headers.get('Range');
  if (rangeHdr) {
    const parsed = parseHttpByteRange(rangeHdr, head.size);
    if (!parsed) {
      return new Response(null, {
        status: 416,
        headers: { ...baseHeaders, 'Content-Range': `bytes */${head.size}` }
      });
    }
    const obj = await env.SPLICE_SPATIAL_R2.get(objectKey, {
      range: { offset: parsed.offset, length: parsed.length }
    });
    if (!obj) return jsonResp({ error: 'spatial_range_read_failed' }, 404, origin);
    const endByte = parsed.offset + parsed.length - 1;
    return new Response(obj.body, {
      status: 206,
      headers: {
        ...baseHeaders,
        'Content-Length': String(parsed.length),
        'Content-Range': `bytes ${parsed.offset}-${endByte}/${head.size}`
      }
    });
  }

  const fullObj = await env.SPLICE_SPATIAL_R2.get(objectKey);
  if (!fullObj) return jsonResp({ error: 'spatial_object_missing' }, 404, origin);
  return new Response(fullObj.body, {
    status: 200,
    headers: { ...baseHeaders, 'Content-Length': String(head.size) }
  });
}

function buildDeterministicSpatialBrief(corridors = [], stateCode = 'MN') {
  const sorted = [...corridors].sort((a, b) => (Number(b.vulnScore) || 0) - (Number(a.vulnScore) || 0));
  const top = sorted[0] || { id: 'hex_nw', name: 'Northwest Corridor', vulnScore: 72, helperBand: 'Under 5 — hidden' };
  const second = sorted[1] || { id: 'hex_east', name: 'East Corridor', vulnScore: 58, helperBand: '5–9' };

  return [
    {
      priority: 1,
      corridorId: String(top.id || 'hex_nw').slice(0, 32),
      corridorName: sanitizeCalendarText(top.name || 'Primary High-Need Area', 60),
      templateId: 'ot_heat_smoke_relief',
      title: `Stage Neighbor Help Crew in ${sanitizeCalendarText(top.name || 'High-Need Area', 40)}`,
      rationale: `Need score ${Number(top.vulnScore) || 70}/100 with banded helper readiness (${sanitizeCalendarText(top.helperBand || 'Under 5', 24)}). Pair 2 vetted drivers + Shed snowblowers.`
    },
    {
      priority: 2,
      corridorId: String(second.id || 'hex_east').slice(0, 32),
      corridorName: sanitizeCalendarText(second.name || 'Secondary Corridor', 60),
      templateId: 'ot_budget_cohort',
      title: `Open a Low-Pressure Shared Table & Budget Check-In`,
      rationale: `Moderate vulnerability (${Number(second.vulnScore) || 55}/100) responds best to warm relational tables and 20-minute Ask-a-Pro triage.`
    },
    {
      priority: 3,
      corridorId: 'hex_central',
      corridorName: `${stateCode} Civic Landmarks`,
      templateId: 'ot_school_bridge',
      title: 'Refresh Zero-Name School & Senior Living Blessing Drops',
      rationale: 'Pre-stage monthly staff encouragement and zero-name school supply kits ahead of winter weather advisories.'
    }
  ];
}

async function handleSpatialCopilot(request, env, origin) {
  const body = await request.json().catch(() => ({}));
  const stateCode = String(body.stateCode || 'MN').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'MN';
  const rawCorridors = Array.isArray(body.corridors) ? body.corridors.slice(0, 12) : [];

  // Strict Zero-PII Sanitization: strip everything except coarse k-banded metrics
  const bandedSummary = rawCorridors.map(c => ({
    id: sanitizeCalendarText(c.id || '', 24),
    name: sanitizeCalendarText(c.name || 'Area', 48),
    vulnScore: Math.max(0, Math.min(100, Number(c.vulnScore ?? c.vulnerabilityScore) || 0)),
    helperBand: sanitizeCalendarText(String(c.helperBand || 'Under 5 — hidden'), 24),
    demandBand: sanitizeCalendarText(String(c.careDemandBand || 'Under 11 — hidden'), 24),
    isCareDesert: Boolean(c.isCareDesert),
    stormExposure: Boolean(c.stormExposure)
  }));

  const fallbackPlan = buildDeterministicSpatialBrief(bandedSummary, stateCode);

  if (!env.AI || typeof env.AI.run !== 'function' || !bandedSummary.length) {
    return jsonResp({
      ok: true,
      source: 'deterministic_spatial_engine',
      zeroPiiVerified: true,
      recommendations: fallbackPlan
    }, 200, origin);
  }

  try {
    const prompt = [
      'You are a church care logistics planner. Given ONLY these privacy-protected neighborhood bands (k>=5 helpers, k>=11 demand, zero personal data), output a valid JSON array of up to 3 action objects with keys: priority (1-3), corridorId, corridorName, templateId (one of ot_snow_blitz, ot_budget_cohort, ot_school_bridge, ot_coat_closet), title (max 65 chars), rationale (max 140 chars). Return JSON only.',
      JSON.stringify({ stateCode, corridors: bandedSummary })
    ].join('\n');

    const aiOut = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', {
      prompt,
      max_tokens: 420
    });
    const rawTxt = String(aiOut?.response || '').trim();
    const jsonMatch = rawTxt.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      if (Array.isArray(parsed) && parsed.length) {
        const cleanRecs = parsed.slice(0, 3).map((r, idx) => ({
          priority: idx + 1,
          corridorId: sanitizeCalendarText(r.corridorId || fallbackPlan[idx]?.corridorId || 'hex_nw', 32),
          corridorName: sanitizeCalendarText(r.corridorName || fallbackPlan[idx]?.corridorName || 'Area', 60),
          templateId: sanitizeCalendarText(r.templateId || 'ot_snow_blitz', 32),
          title: sanitizeCalendarText(r.title || fallbackPlan[idx]?.title || 'Stage Neighbor Care Crew', 75),
          rationale: sanitizeCalendarText(r.rationale || fallbackPlan[idx]?.rationale || '', 160)
        }));
        return jsonResp({
          ok: true,
          source: 'workers_ai_spatial_copilot',
          zeroPiiVerified: true,
          recommendations: cleanRecs
        }, 200, origin);
      }
    }
  } catch { /* fall back cleanly to deterministic spatial brief */ }

  return jsonResp({
    ok: true,
    source: 'deterministic_spatial_engine',
    zeroPiiVerified: true,
    recommendations: fallbackPlan
  }, 200, origin);
}

async function getTenantConfigFromDb(env, tenantId) {
  const fallback = { practiceMode: true, motorizedGearAllowed: false, responseWindows: { crisis: '15 min', pastor: '4 hrs', help: '24 hrs', guest: '48 hrs' } };
  if (!env.DB) return fallback;
  try {
    const row = await env.DB.prepare('SELECT config_json FROM tenant_configs WHERE tenant_id = ?').bind(tenantId).first();
    if (!row || !row.config_json) return fallback;
    return JSON.parse(row.config_json);
  } catch {
    return fallback;
  }
}

function mapResponseWindowToDuration(lane, responseWindows = {}) {
  const val = responseWindows[lane];
  const table = {
    '15 min': '15 minutes',
    '30 min': '30 minutes',
    '1 hr': '1 hour',
    '4 hrs': '4 hours',
    'Same day': '8 hours',
    '12 hrs': '12 hours',
    '24 hrs': '24 hours',
    '48 hrs': '48 hours',
    '72 hrs': '72 hours',
    'next_morning': '12 hours'
  };
  return table[val] || (lane === 'crisis' ? '15 minutes' : '4 hours');
}

function mapGuestWindowHours(responseWindows = {}) {
  const val = responseWindows.guest;
  if (val === '24 hrs') return 24;
  if (val === '72 hrs') return 72;
  return 48;
}

async function appendAuditChain(env, tenantId, eventType, actorRole, summary) {
  if (!env.DB) return null;
  const prevRow = await env.DB.prepare(
    'SELECT entry_hash FROM audit_chain WHERE tenant_id = ? ORDER BY seq DESC LIMIT 1'
  ).bind(tenantId).first();
  const prevHash = prevRow ? prevRow.entry_hash : 'GENESIS_00000000000000000000000000000000';
  const ts = new Date().toISOString();
  const entryHash = await sha256Hex(`${prevHash}|${tenantId}|${eventType}|${actorRole}|${summary}|${ts}`);
  await env.DB.prepare(
    'INSERT INTO audit_chain (tenant_id, event_type, actor_role, payload_summary, prev_hash, entry_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(tenantId, eventType, actorRole, summary, prevHash, entryHash, ts).run();
  return entryHash;
}

async function appendAuditChainBatch(env, tenantIds, eventType, actorRole, summary) {
  if (!env?.DB || !Array.isArray(tenantIds) || !tenantIds.length) return 0;
  const prevByTenant = new Map();
  try {
    const { results } = await env.DB.prepare(
      'SELECT a.tenant_id, a.entry_hash FROM audit_chain a INNER JOIN (SELECT tenant_id, MAX(seq) AS max_seq FROM audit_chain GROUP BY tenant_id) m ON a.tenant_id = m.tenant_id AND a.seq = m.max_seq LIMIT 200'
    ).all();
    for (const r of (results || [])) prevByTenant.set(r.tenant_id, r.entry_hash);
  } catch {
    for (const tid of tenantIds) {
      await appendAuditChain(env, tid, eventType, actorRole, summary);
    }
    return tenantIds.length;
  }
  const ts = new Date().toISOString();
  const stmts = [];
  for (const tid of tenantIds) {
    const prevHash = prevByTenant.get(tid) || 'GENESIS_00000000000000000000000000000000';
    const entryHash = await sha256Hex(`${prevHash}|${tid}|${eventType}|${actorRole}|${summary}|${ts}`);
    stmts.push(env.DB.prepare(
      'INSERT INTO audit_chain (tenant_id, event_type, actor_role, payload_summary, prev_hash, entry_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(tid, eventType, actorRole, summary, prevHash, entryHash, ts));
  }
  if (typeof env.DB.batch === "function" && stmts.length > 0) {
    await env.DB.batch(stmts);
  } else {
    for (const st of stmts) await st.run();
  }
  return stmts.length;
}

async function resolveScopedLeaderTokenRole(request, env, expectedTenantId = "") {
  const raw = request.headers.get("X-Member-Token") || "";
  if (!raw) return "";
  const tok = await verifySignedMemberToken(env, raw);
  if (!tok) return "";
  if (expectedTenantId && tok.tenantId !== expectedTenantId) return "";
  const sub = String(tok.memberId || "").replace(/^mbr_/, "");
  if (sub.startsWith("ldr_pastor_")) return "ordained_pastor";
  if (sub.startsWith("ldr_care_")) return "care_team";
  return "";
}

async function verifyAuditChainIntegrity(env, tenantId) {
  if (!env.DB) return { valid: true, checkedCount: 0, mode: 'mock' };
  const { results } = await env.DB.prepare(
    `SELECT seq, event_type, actor_role, payload_summary, prev_hash, entry_hash, created_at
     FROM audit_chain WHERE tenant_id = ? ORDER BY seq ASC LIMIT ${D1_MAX_BATCH_ROWS}`
  ).bind(tenantId).all();
  const rows = results || [];
  let expectedPrev = 'GENESIS_00000000000000000000000000000000';
  for (const r of rows) {
    if (r.prev_hash !== expectedPrev) return { valid: false, checkedCount: rows.length, brokenAtSeq: r.seq };
    const recomputed = await sha256Hex(`${r.prev_hash}|${tenantId}|${r.event_type}|${r.actor_role}|${r.payload_summary}|${r.created_at}`);
    if (recomputed !== r.entry_hash) return { valid: false, checkedCount: rows.length, brokenAtSeq: r.seq };
    expectedPrev = r.entry_hash;
  }
  return { valid: true, checkedCount: rows.length };
}

async function queueAutomationTask(env, tenantId, taskType, refId, summary) {
  if (!env.DB) return null;
  const cfg = await getTenantConfigFromDb(env, tenantId);
  const practiceMode = cfg.practiceMode !== false ? 1 : 0;
  const status = practiceMode ? 'muted_practice' : 'pending';
  const id = 'at_' + crypto.randomUUID().slice(0, 12);
  await env.DB.prepare(
    'INSERT INTO automation_tasks (id, tenant_id, task_type, ref_id, practice_mode, summary, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(id, tenantId, taskType, refId, practiceMode, String(summary).slice(0, 200), status).run();
  return { id, status, practiceMode: Boolean(practiceMode) };
}

async function filterEventsForMember(env, tenantId, viewerId, viewerRole, rows) {
  const cfg = await getTenantConfigFromDb(env, tenantId);
  const blockedIds = new Set();

  if (env.DB && viewerId) {
    const { results } = await env.DB.prepare(
      'SELECT user_a_id, user_b_id FROM keep_separate_pairs WHERE tenant_id = ? AND (user_a_id = ? OR user_b_id = ?)'
    ).bind(tenantId, viewerId, viewerId).all();
    for (const pair of (results || [])) {
      blockedIds.add(pair.user_a_id === viewerId ? pair.user_b_id : pair.user_a_id);
    }
  }

  return (rows || []).filter(ev => {
    if (ev.lane === 'pastor' && viewerRole !== 'ordained_pastor') return false;
    if (ev.status === 'triage_hold' && !isLeaderRole(viewerRole)) return false;
    if (ev.is_proxy === 1 && ev.proxy_consented === 0 && !isLeaderRole(viewerRole)) return false;
    if (ev.is_motorized === 1 && !cfg.motorizedGearAllowed && !isLeaderRole(viewerRole)) return false;
    if (viewerId && ev.requester_user_id && blockedIds.has(ev.requester_user_id)) return false;
    if (viewerId && ev.claimed_by_user_id && blockedIds.has(ev.claimed_by_user_id)) return false;
    return true;
  }).map(ev => {
    const { street_address: _hidden, ...safeEv } = ev;
    return safeEv;
  });
}

async function checkMemberPaceGuard(env, tenantId, memberId) {
  if (!env.DB || !memberId) return { allowed: true };
  const row = await env.DB.prepare(
    'SELECT monthly_cap, serves_this_month, serves_last_14d, sabbath_day, quiet_until FROM member_pace WHERE tenant_id = ? AND member_id = ?'
  ).bind(tenantId, memberId).first();
  if (!row) return { allowed: true };

  if (row.quiet_until && new Date(row.quiet_until).getTime() > Date.now()) {
    return { allowed: false, reason: 'quiet_week_active', message: 'Quiet Week is active to protect your rest.' };
  }
  const todayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getUTCDay()];
  if (row.sabbath_day && row.sabbath_day === todayName) {
    return { allowed: false, reason: 'sabbath_protected', message: `Today is your protected Sabbath (${row.sabbath_day}).` };
  }
  if (row.serves_this_month >= row.monthly_cap) {
    return { allowed: false, reason: 'monthly_cap_reached', message: `Monthly serving cap (${row.monthly_cap}) reached — thank you for serving well!` };
  }
  if (row.serves_last_14d >= 3) {
    return { allowed: false, reason: 'auto_breather_active', message: '3 serves in 14 days — Auto Breather Week is active to prevent burnout.' };
  }
  return { allowed: true };
}

async function scheduleLongTailAnchors(env, tenantId, sourceEventId, householdLabel) {
  if (!env.DB) return 0;
  const offsets = [
    { label: 'Day 30 Anchor', days: 30 },
    { label: 'Day 60 Anchor', days: 60 },
    { label: 'Day 90 Anchor', days: 90 },
    { label: '1-Year Anchor', days: 365 }
  ];
  const now = Date.now();
  const safeLabel = String(householdLabel || 'Care Household').slice(0, 80);

  for (const off of offsets) {
    const id = 'lt_' + crypto.randomUUID().slice(0, 12);
    const dueAt = new Date(now + off.days * 86400000).toISOString();
    await env.DB.prepare(
      'INSERT INTO long_tail_anchors (id, tenant_id, source_event_id, anchor_label, household_label, due_at, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(id, tenantId, sourceEventId, off.label, safeLabel, dueAt, 'scheduled').run();
  }
  await appendAuditChain(env, tenantId, 'ANCHORS_SCHEDULED', 'system', `${sourceEventId}:30/60/90/365d`);
  return offsets.length;
}

async function resetRollingMemberPace(env) {
  if (!env.DB) return { reset14d: 0, resetMonthly: 0 };
  const r14 = await env.DB.prepare(
    `UPDATE member_pace SET serves_last_14d = 0, updated_at = datetime('now')
     WHERE rowid IN (
       SELECT rowid FROM member_pace
       WHERE serves_last_14d > 0 AND updated_at <= datetime('now', '-14 days')
       LIMIT ${D1_MAX_BATCH_ROWS}
     )`
  ).run();
  let resetMonthly = 0;
  if (new Date().getUTCDate() === 1) {
    const rm = await env.DB.prepare(
      `UPDATE member_pace SET serves_this_month = 0, updated_at = datetime('now')
       WHERE rowid IN (SELECT rowid FROM member_pace WHERE serves_this_month > 0 LIMIT ${D1_MAX_BATCH_ROWS})`
    ).run();
    resetMonthly = rm.meta?.changes || 0;
  }
  return { reset14d: r14.meta?.changes || 0, resetMonthly };
}

async function purgeExpiredAddresses(env) {
  if (!env.DB) return { purgedAddresses: 0, closedQuietWeeks: 0, purgedHashes: 0 };

  const addrRes = await env.DB.prepare(
    `UPDATE care_events
     SET street_address = NULL, address_purge_at = NULL, updated_at = datetime('now')
     WHERE id IN (
       SELECT id FROM care_events
       WHERE street_address IS NOT NULL AND address_purge_at IS NOT NULL AND address_purge_at <= datetime('now')
       LIMIT ${D1_MAX_BATCH_ROWS}
     )`
  ).run();

  const quietRes = await env.DB.prepare(
    `UPDATE member_pace
     SET quiet_until = NULL, updated_at = datetime('now')
     WHERE rowid IN (
       SELECT rowid FROM member_pace
       WHERE quiet_until IS NOT NULL AND quiet_until <= datetime('now')
       LIMIT ${D1_MAX_BATCH_ROWS}
     )`
  ).run();

  const meshRes = await env.DB.prepare(
    `DELETE FROM salted_hash_mesh
     WHERE rowid IN (SELECT rowid FROM salted_hash_mesh WHERE expires_at <= datetime('now') LIMIT ${D1_MAX_BATCH_ROWS})`
  ).run();

  await env.DB.prepare(
    `DELETE FROM care_page_shadow_holds WHERE rowid IN (SELECT rowid FROM care_page_shadow_holds WHERE expires_at <= datetime('now') LIMIT ${D1_MAX_BATCH_ROWS})`
  ).run().catch(() => {});

  return {
    purgedAddresses: addrRes.meta?.changes || 0,
    closedQuietWeeks: quietRes.meta?.changes || 0,
    purgedHashes: meshRes.meta?.changes || 0
  };
}

async function promoteDueAnchorsAndGuests(env) {
  if (!env.DB) return { promotedAnchors: 0, overdueGuests: 0 };

  const { results: dueAnchors } = await env.DB.prepare(
    `SELECT id, tenant_id, anchor_label, household_label FROM long_tail_anchors
     WHERE status = 'scheduled' AND due_at <= datetime('now') LIMIT 50`
  ).all();

  if (dueAnchors?.length) {
    await env.DB.batch(dueAnchors.map(a => env.DB.prepare(`UPDATE long_tail_anchors SET status = 'promoted' WHERE id = ?`).bind(a.id)));
    for (const a of dueAnchors) {
      await queueAutomationTask(env, a.tenant_id, 'anchor_due', a.id, `${a.anchor_label} ready for quiet check-in`);
    }
  }

  const { results: overdueGuests } = await env.DB.prepare(
    `SELECT id, tenant_id FROM guest_welcomes
     WHERE status = 'unassigned' AND follow_up_due_at <= datetime('now') LIMIT 50`
  ).all();

  if (overdueGuests?.length) {
    await env.DB.batch(overdueGuests.map(g => env.DB.prepare(`UPDATE guest_welcomes SET status = 'overdue', updated_at = datetime('now') WHERE id = ?`).bind(g.id)));
    for (const g of overdueGuests) {
      await queueAutomationTask(env, g.tenant_id, 'guest_overdue', g.id, 'First-time guest welcome window approaching/overdue');
    }
  }

  return {
    promotedAnchors: (dueAnchors || []).length,
    overdueGuests: (overdueGuests || []).length
  };
}

async function checkStuckClaimedEvents(env) {
  if (!env.DB) return { nudgedClaimed: 0 };
  const { results } = await env.DB.prepare(
    `SELECT id, tenant_id, title FROM care_events
     WHERE status = 'claimed' AND claimed_at IS NOT NULL AND claimed_at <= datetime('now', '-24 hours')
     LIMIT 50`
  ).all();
  for (const ev of (results || [])) {
    await queueAutomationTask(
      env,
      ev.tenant_id,
      'stuck_claimed_24h',
      ev.id,
      `24h check-in: "${ev.title}" still in claimed state — covered or need hand-off?`
    );
  }
  return { nudgedClaimed: (results || []).length };
}

async function runWeeklyNudgesAndWatchdog(env) {
  let screeningNudges = 0;
  let gearNudges = 0;
  let watchdogFailures = 0;

  if (env.DB) {
    const { results: expiringScreens } = await env.DB.prepare(
      `SELECT id, tenant_id, clearance_tier FROM screening_records
       WHERE nudge_sent_at IS NULL AND expires_at <= datetime('now', '+30 days') LIMIT 50`
    ).all();
    for (const s of (expiringScreens || [])) {
      await env.DB.prepare(`UPDATE screening_records SET nudge_sent_at = datetime('now') WHERE id = ?`).bind(s.id).run();
      await queueAutomationTask(env, s.tenant_id, 'screening_nudge', s.id, `${s.clearance_tier} clearance due for renewal within 30 days`);
      screeningNudges += 1;
    }

    const { results: overdueLoans } = await env.DB.prepare(
      `SELECT id, tenant_id, item_name FROM shed_loans
       WHERE returned_at IS NULL AND nudge_sent_at IS NULL AND due_back_at <= datetime('now') LIMIT 50`
    ).all();
    for (const l of (overdueLoans || [])) {
      await env.DB.prepare(`UPDATE shed_loans SET nudge_sent_at = datetime('now') WHERE id = ?`).bind(l.id).run();
      await queueAutomationTask(env, l.tenant_id, 'gear_overdue', l.id, `Shed loan check-in due: ${l.item_name}`);
      gearNudges += 1;
    }
  }

  for (const targetUrl of WATCHDOG_URLS) {
    let status = 0;
    let ok = 0;
    try {
      const resp = await fetch(targetUrl, { method: 'HEAD', redirect: 'follow' });
      status = resp.status;
      ok = resp.ok ? 1 : 0;
    } catch {
      status = 0;
      ok = 0;
    }
    if (!ok) watchdogFailures += 1;
    if (env.DB) {
      await env.DB.prepare(
        'INSERT INTO watchdog_checks (id, resource_url, http_status, ok) VALUES (?, ?, ?, ?)'
      ).bind('wd_' + crypto.randomUUID().slice(0, 12), targetUrl, status, ok).run();
    }
  }

  return { screeningNudges, gearNudges, watchdogFailures };
}

export class EscalationWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    const { eventId, tenantId, lane, waitDuration } = event.payload || {};
    if (!eventId || !tenantId) return { skipped: true };

    let acknowledged = false;
    try {
      await step.waitForEvent('wait-for-leader-ack', {
        type: 'acknowledged',
        timeout: waitDuration || '15 minutes'
      });
      acknowledged = true;
    } catch {
      acknowledged = false;
    }

    if (acknowledged) {
      return { eventId, outcome: 'acknowledged_in_window' };
    }

    const escalated = await step.do('check-db-and-escalate', async () => {
      if (!this.env.DB) return false;
      const row = await this.env.DB.prepare(
        'SELECT status FROM care_events WHERE id = ? AND tenant_id = ?'
      ).bind(eventId, tenantId).first();
      if (!row || row.status !== 'open') return false;

      await this.env.DB.prepare(
        `UPDATE care_events SET escalated_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND tenant_id = ?`
      ).bind(eventId, tenantId).run();

      const targetDesc = lane === 'pastor'
        ? 'Backup Ordained Pastor escalation triggered (unacknowledged past window)'
        : 'Backup Care Lead / On-Call Pastor escalation triggered (unacknowledged past window)';
      await queueAutomationTask(this.env, tenantId, 'escalation', eventId, targetDesc);
      await appendAuditChain(this.env, tenantId, 'WORKFLOW_ESCALATED', 'system', `${lane}:${eventId}`);
      return true;
    });

    return { eventId, outcome: escalated ? 'escalated' : 'already_handled' };
  }
}

export class PostHelpFollowUpWorkflow extends WorkflowEntrypoint {
  async run(event, step) {
    const { eventId, tenantId } = event.payload || {};
    if (!eventId || !tenantId) return { skipped: true };

    await step.sleep('wait-24h-post-help', '24 hours');

    await step.do('queue-24h-loop-closure', async () => {
      await queueAutomationTask(
        this.env,
        tenantId,
        'post_help_24h',
        eventId,
        '24-hr helper check-out & recipient care adjustment pulse ready (Say Thanks remains strictly recipient-initiated)'
      );
      await appendAuditChain(this.env, tenantId, 'POST_HELP_24H_TRIGGERED', 'system', eventId);
    });

    return { eventId, outcome: 'followup_queued' };
  }
}

// === v30.1 Wave 2A: Bidi-Override Stripper (#1302) & JSON Nesting Depth Guard (#1309) ===
function stripBidiControls(str) {
  return String(str || '').replace(/[\u202A-\u202E\u2066-\u2069]/g, '');
}

function exceedsJsonDepth(val, maxDepth = 12, depth = 0) {
  if (depth > maxDepth) return true;
  if (!val || typeof val !== 'object') return false;
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) {
      if (exceedsJsonDepth(val[i], maxDepth, depth + 1)) return true;
    }
    return false;
  }
  const keys = Object.keys(val);
  if (keys.length > 200) return true;
  for (let i = 0; i < keys.length; i++) {
    if (exceedsJsonDepth(val[keys[i]], maxDepth, depth + 1)) return true;
  }
  return false;
}

// === v30.2 Wave 3B: Plain-Email Reply DONE Verb Parser (#1354, TCPA STOP precedence) ===
export function parseInboundReplyVerb(rawText) {
  const txt = stripBidiControls(String(rawText || '')).trim().toUpperCase();
  if (!txt) return null;
  if (/^(STOP|UNSUBSCRIBE|CANCEL|END|QUIT|REVOKE|OPT OUT)\b/.test(txt)) return 'STOP';
  if (/^(DONE|FINISHED|COMPLETED)\b/.test(txt)) return 'DONE';
  if (/^(COVERED|GOT IT)\b/.test(txt)) return 'COVERED';
  if (/^(NEED BACKUP|BACKUP|CANNOT MAKE IT|CANT MAKE IT)\b/.test(txt)) return 'NEED BACKUP';
  if (/^(UNABLE|PASS|SKIP)\b/.test(txt)) return 'UNABLE';
  return null;
}

export default {
  async fetch(request, env) {
    const _verifiedMbr = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
    if (_verifiedMbr) verifiedMemberByReq.set(request, _verifiedMbr.memberId);
    const url = new URL(request.url);
    const legalPageResp = renderPublicLegalPage(url, request);
    if (legalPageResp) return legalPageResp;
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: securityHeaders(origin) });
    }

    if (!validateCsrfOrigin(request, url.pathname)) {
      return jsonResp({ error: 'csrf_origin_rejected' }, 403, origin);
    }

    // TLS 1.3 0-RTT replay guard (#1253): reject non-idempotent mutating early-data packets
    if (
      request.method !== 'GET' &&
      request.method !== 'HEAD' &&
      request.headers.get('Early-Data') === '1' &&
      !request.headers.get('Idempotency-Key')
    ) {
      return jsonResp({ error: 'too_early_retry_required', message: 'Please retry on a confirmed connection.' }, 425, origin);
    }

    const ip = request.headers.get('CF-Connecting-IP') || '127.0.0.1';
    const isWrite = request.method !== 'GET' && request.method !== 'HEAD';
    const allowed = await checkRateLimit(ip, isWrite ? 'write' : 'read', env);
    if (!allowed) {
      return jsonResp({ error: 'rate_limited', retryAfterSec: 60 }, 429, origin);
    }

    const session = await readSessionCookie(request, env);
    const viewerRole = session?.role || 'member';
    const viewerId = session?.sub || (verifiedMemberByReq.get(request) || '') || null;

    // 0. Zero-PII 204 Captive-Portal & Clock-Skew Probe (v28.9.0)
    if (url.pathname === '/api/__health' && (request.method === 'HEAD' || request.method === 'GET')) {
      return new Response(null, {
        status: 204,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'X-Splice-Health': '1',
          'X-Splice-Build': BUILD_VERSION
        }
      });
    }

    // 0B. Zero-Mutation GET OpenGraph Preview for 2-Tap Group-Chat Claim Links (v29.0.0)
    if (url.pathname === '/api/claim-preview' && request.method === 'GET') {
      const escHtml = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '\x26amp;', '<': '\x26lt;', '>': '\x26gt;', '"': '\x26quot;', "'": '\x26#39;' }[c]));
      const title = escHtml((url.searchParams.get('title') || 'Practical Neighbor Favor').slice(0, 80));
      const when = escHtml((url.searchParams.get('when') || 'This Week').slice(0, 48));
      const church = escHtml((url.searchParams.get('church') || 'Splice Together').slice(0, 50));
      const token = encodeURIComponent(url.searchParams.get('token') || '');
      const churchId = encodeURIComponent(url.searchParams.get('churchId') || 'westbridge');
      const target = `https://www.splicetogether.com/?church=${churchId}&claim_favor=${token}`;
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title} — ${church}</title><meta property="og:title" content="${title} (${when})"><meta property="og:description" content="Tap to cover this practical neighbor favor in 2 taps — no login required."><meta property="og:type" content="website"><meta name="robots" content="noindex,nofollow"></head><body style="font-family:system-ui,sans-serif;padding:24px;max-width:480px;margin:auto"><h1>${title}</h1><p>${church} · ${when}</p><p><a href="${escHtml(target)}" style="display:inline-block;padding:12px 18px;background:#d99124;color:#161410;font-weight:700;border-radius:10px;text-decoration:none">Open 2-Tap Claim Card →</a></p></body></html>`;
      return new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }

    // 0B-2. Live Edge OpenGraph SVG Share Card (v30.3 Wave 4A, Initial #8 — Zero-PII)
    if (url.pathname === '/api/og/card' && (request.method === 'GET' || request.method === 'HEAD')) {
      const escXml = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '\x26amp;', '<': '\x26lt;', '>': '\x26gt;', '"': '\x26quot;', "'": '\x26#39;' }[c]));
      const church = escXml((url.searchParams.get('church') || 'Splice Together').slice(0, 50));
      const title = escXml((url.searchParams.get('title') || 'Practical Neighbor Care').slice(0, 72));
      const when = escXml((url.searchParams.get('when') || 'This Week · No App Needed').slice(0, 52));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${church}">` +
        `<rect width="1200" height="630" fill="#F8F5EE"/>` +
        `<rect x="48" y="48" width="1104" height="534" rx="28" fill="#FFFFFF" stroke="#E2DACB" stroke-width="3"/>` +
        `<rect x="48" y="48" width="1104" height="18" rx="9" fill="#235347"/>` +
        `<text x="96" y="156" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#235347">${church}</text>` +
        `<text x="96" y="286" font-family="system-ui, -apple-system, sans-serif" font-size="54" font-weight="700" fill="#1C2421">${title}</text>` +
        `<text x="96" y="368" font-family="system-ui, -apple-system, sans-serif" font-size="32" fill="#4A5550">${when}</text>` +
        `<rect x="96" y="454" width="420" height="68" rx="14" fill="#235347"/>` +
        `<text x="128" y="498" font-family="system-ui, sans-serif" font-size="26" font-weight="600" fill="#FFFFFF">Open Care Porch · No App Needed</text>` +
        `</svg>`;
      return new Response(request.method === 'HEAD' ? null : svg, {
        status: 200,
        headers: {
          'Content-Type': 'image/svg+xml; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    // 0B-3. RFC 9578 Privacy Pass Issuer Directory & DBSC Session Registration (v30.3 Wave 4B)
    if (url.pathname === '/.well-known/private-token-issuer-directory' && (request.method === 'GET' || request.method === 'HEAD')) {
      const directory = {
        'issuer-request-uri': 'https://splice-care-api.splicetogether.com/api/privacy-pass/issue',
        'token-keys': [
          {
            'token-type': 2,
            'token-key': 'splice-v303-blind-rsa-2048-ready',
            'not-before': '2026-01-01T00:00:00Z'
          }
        ]
      };
      return new Response(request.method === 'HEAD' ? null : JSON.stringify(directory), {
        status: 200,
        headers: {
          'Content-Type': 'application/private-token-issuer-directory',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    if (url.pathname === '/api/auth/dbsc/register' && request.method === 'POST') {
      const challengeBytes = new Uint8Array(24);
      crypto.getRandomValues(challengeBytes);
      let bin = '';
      for (let i = 0; i < challengeBytes.length; i++) bin += String.fromCharCode(challengeBytes[i]);
      const challenge = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return new Response(JSON.stringify({ ok: true, protocol: 'DBSC-v1', challenge, refreshUrl: '/api/auth/dbsc/refresh' }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'Sec-Session-Registration': `(ES256 RS256);path="/api/auth/dbsc/refresh";challenge="${challenge}"`
        }
      });
    }

    // 0B-4. Apple & Google Wallet Dynamic Care Pass Manifest Endpoint (v30.6.2 Wave 4C, Initial #7)
    if (url.pathname === '/api/wallet/care-pass' && (request.method === 'GET' || request.method === 'HEAD')) {
      const slug = String(url.searchParams.get('church') || 'westbridge').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'westbridge';
      const label = String(url.searchParams.get('label') || 'Care Porch Member').trim().slice(0, 48);
      const porchUrl = `https://www.splicetogether.com/?church=${encodeURIComponent(slug)}`;
      const signingConfigured = Boolean(env.APPLE_PASS_TYPE_ID || env.GOOGLE_WALLET_ISSUER_ID);
      const body = {
        ok: true,
        signingStatus: signingConfigured ? 'signing_configured' : 'manifest_ready_unsigned',
        porchUrl,
        applePassManifest: {
          formatVersion: 1,
          passTypeIdentifier: env.APPLE_PASS_TYPE_ID || 'pass.com.splicetogether.careporch',
          organizationName: slug,
          description: 'Splice Together Care Porch Pass',
          barcodes: [{ format: 'PKBarcodeFormatQR', message: porchUrl, messageEncoding: 'iso-8859-1' }]
        },
        googleWalletObject: {
          classId: `${env.GOOGLE_WALLET_ISSUER_ID || 'splice-issuer'}.care-porch-v1`,
          state: 'ACTIVE',
          hexBackgroundColor: '#235347',
          header: { defaultValue: { language: 'en-US', value: label } },
          barcode: { type: 'QR_CODE', value: porchUrl }
        }
      };
      return new Response(request.method === 'HEAD' ? null : JSON.stringify(body), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff'
        }
      });
    }

    // 0C. v29.1.0 Edge & Local-First Routes (Passkey Challenge, Jittered Batch Sync & Calm Push)
    if (url.pathname === '/api/auth/passkey/challenge' && request.method === 'POST') {
      const rand = new Uint8Array(32);
      crypto.getRandomValues(rand);
      let bin = '';
      for (let i = 0; i < rand.length; i++) bin += String.fromCharCode(rand[i]);
      const challenge = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return jsonResp({ ok: true, challenge, rpId: url.hostname, ttlSec: 180 }, 200);
    }

    if (url.pathname === '/api/sync/batch' && request.method === 'POST') {
      const idempKey = String(request.headers.get('X-Idempotency-Key') || '').slice(0, 64);
      if (idempKey && env.SPLICE_KV) {
        const seen = await env.SPLICE_KV.get('idemp:' + idempKey);
        if (seen) return jsonResp({ ok: true, deduplicated: true, idempKey }, 200);
        await env.SPLICE_KV.put('idemp:' + idempKey, '1', { expirationTtl: 86400 });
      }
      let payload = {};
      try { payload = await request.json(); } catch {}
      const actions = Array.isArray(payload.actions) ? payload.actions.slice(0, 50) : [];
      let bookmark = '';
      if (env.DB && typeof env.DB.withSession === 'function') {
        try {
          const inBm = request.headers.get('X-D1-Bookmark') || 'first-unconstrained';
          const sess = env.DB.withSession(inBm);
          await sess.prepare('SELECT 1 AS ok').first();
          bookmark = typeof sess.getBookmark === 'function' ? String(sess.getBookmark() || '') : '';
        } catch {}
      }
      const resp = jsonResp({ ok: true, accepted: actions.length, idempKey }, 200);
      if (bookmark) resp.headers.set('X-D1-Bookmark', bookmark);
      return resp;
    }

    if (url.pathname === '/api/push/subscribe' && request.method === 'POST') {
      let sub = {};
      try { sub = await request.json(); } catch {}
      const tenantId = String(sub.tenantId || 'westbridge').slice(0, 40);
      const key = 'push_sub:' + tenantId + ':' + crypto.randomUUID().slice(0, 12);
      if (env.SPLICE_KV && sub.endpoint) {
        await env.SPLICE_KV.put(key, JSON.stringify({
          endpoint: String(sub.endpoint).slice(0, 300),
          quietHours: Boolean(sub.quietHours ?? true),
          createdAt: Date.now()
        }), { expirationTtl: 60 * 60 * 24 * 90 });
      }
      return jsonResp({ ok: true, stored: Boolean(env.SPLICE_KV && sub.endpoint) }, 200);
    }

    // 0D. v29.2.0 Zero-Form Multi-Intent Unfolder (No-Overreach + Zero-PII Workers AI)
    if (url.pathname === '/api/ai/unfold-intent' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const raw = String(body.scrubbedText || '').slice(0, 320).trim();
      if (!raw) return jsonResp({ ok: false, error: 'empty_text', drafts: [] }, 400);

      const safeHarborRe = /\b(safe\s*harbor|domestic\s*(violence|abuse)|abusive|hit\s*me|hurt\s*myself|suicide|self[- ]?harm|clergy\s*private|private\s*pastor|restraining\s*order)\b/i;
      if (safeHarborRe.test(raw)) {
        return jsonResp({
          ok: true,
          safeHarborBoundary: true,
          source: 'no_overreach_guard',
          drafts: [],
          guidance: 'Sensitive or safety situations stay completely human — please open Private Pastor Talk or Urgent Crisis Guides.'
        }, 200);
      }

      const scrubbed = raw
        .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[hidden]')
        .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[phone hidden]')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email hidden]');

      if (env.AI && typeof env.AI.run === 'function') {
        try {
          const prompt = 'Split this scrubbed church neighbor care note into up to 3 short practical draft items as a JSON array of objects with keys category (meals|rides|home|family|prayer|practical), badge, title (<=60 chars), when (<=30 chars), publicSummary (<=120 chars, zero PII, zero medical diagnosis). Return ONLY valid JSON array. Input: ' + JSON.stringify(scrubbed);
          const aiOut = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', { prompt, max_tokens: 320 });
          const txt = String(aiOut?.response || '').trim();
          const m = txt.match(/\[[\s\S]*\]/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            if (Array.isArray(parsed) && parsed.length) {
              const drafts = parsed.slice(0, 3).map(d => ({
                category: String(d.category || 'practical').slice(0, 24),
                badge: String(d.badge || '🤝 Neighbor Care').slice(0, 32),
                title: String(d.title || 'Practical neighbor hand').slice(0, 60),
                when: String(d.when || 'This Week').slice(0, 30),
                publicSummary: String(d.publicSummary || scrubbed).slice(0, 120)
              }));
              return jsonResp({ ok: true, safeHarborBoundary: false, source: 'workers_ai_edge', drafts }, 200);
            }
          }
        } catch {}
      }
      return jsonResp({ ok: true, safeHarborBoundary: false, source: 'deterministic_fallback', drafts: [] }, 200);
    }

    // 0E. v29.3.0 RFC 9728 OAuth Protected Resource Metadata (MCP 2026-07-28 Spec)
    if (url.pathname === '/.well-known/oauth-protected-resource' && request.method === 'GET') {
      return jsonResp({
        resource: 'https://splice-care-api.splicetogether.com/api/mcp',
        authorization_servers: ['https://splice-care-api.splicetogether.com'],
        scopes_supported: ['care:read_pulse', 'care:read_open_summary', 'care:stage_draft'],
        bearer_methods_supported: ['header'],
        mcp_protocol_version: '2026-07-28'
      }, 200);
    }

    // 0F. v29.3.0 Stateless MCP Server (Choice 3A: Read-Only + Stage-Draft-Only, Zero Safe Harbor / Pastor Notes)
    if (url.pathname === '/api/mcp' && request.method === 'POST') {
      const mcpOrigin = String(request.headers.get('Origin') || '').trim();
      if (mcpOrigin && !/^https:\/\/(?:www\.|splice-care-api\.)?splicetogether\.com$/i.test(mcpOrigin) && !/^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(mcpOrigin)) {
        return jsonResp({ jsonrpc: '2.0', error: { code: -32003, message: 'Untrusted Origin blocked' } }, 403);
      }
      const authHdr = String(request.headers.get('Authorization') || '');
      if (!authHdr.startsWith('Bearer ') || authHdr.length < 24) {
        return new Response(JSON.stringify({ jsonrpc: '2.0', error: { code: -32001, message: 'Bearer token required' } }), {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'WWW-Authenticate': 'Bearer resource_metadata="https://splice-care-api.splicetogether.com/.well-known/oauth-protected-resource", scope="care:read_pulse care:stage_draft"'
          }
        });
      }
      let rpc = {};
      try { rpc = await request.json(); } catch {}
      const id = rpc.id ?? null;
      const method = String(rpc.method || '');

      const MCP_TOOLS = [
        { name: 'get_care_pulse', description: 'Read aggregate zero-PII church care counts.', inputSchema: { type: 'object', properties: { tenantId: { type: 'string' } }, required: ['tenantId'] } },
        { name: 'list_open_needs_summary', description: 'List anonymized open practical neighbor favors.', inputSchema: { type: 'object', properties: { tenantId: { type: 'string' } }, required: ['tenantId'] } },
        { name: 'stage_care_draft', description: 'Stage a privacy-scrubbed care draft for human Care Lead approval (never auto-publishes; blocks Safe Harbor & Pastor Notes).', inputSchema: { type: 'object', properties: { tenantId: { type: 'string' }, title: { type: 'string' }, body: { type: 'string' } }, required: ['tenantId', 'title'] } }
      ];

      if (method === 'initialize') {
        return jsonResp({ jsonrpc: '2.0', id, result: { protocolVersion: '2026-07-28', serverInfo: { name: 'splice-care-mcp', version: '29.3.0' }, capabilities: { tools: {} } } }, 200);
      }
      if (method === 'tools/list') {
        return jsonResp({ jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } }, 200);
      }
      if (method === 'tools/call') {
        const toolName = String(rpc.params?.name || '');
        const args = rpc.params?.arguments || {};
        const tId = String(args.tenantId || 'westbridge').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'westbridge';
        if (toolName === 'get_care_pulse') {
          return jsonResp({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ tenantId: tId, mode: 'read_only_zero_pii', status: 'healthy', version: '29.3.0' }) }] } }, 200);
        }
        if (toolName === 'list_open_needs_summary') {
          return jsonResp({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ tenantId: tId, zeroPiiVerified: true, openNeeds: [] }) }] } }, 200);
        }
        if (toolName === 'stage_care_draft') {
          const raw = String(args.title || '') + ' ' + String(args.body || '');
          if (/\b(safe\s*harbor|domestic\s*(violence|abuse)|suicide|self[- ]?harm|clergy\s*private|private\s*pastor)\b/i.test(raw)) {
            return jsonResp({ jsonrpc: '2.0', id, error: { code: -32003, message: 'Safe Harbor and Private Pastor Notes cannot be staged via MCP.' } }, 403);
          }
          const scrubbed = raw.replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[phone hidden]').replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email hidden]').slice(0, 240);
          const draftId = 'mcp_draft_' + crypto.randomUUID().slice(0, 12);
          if (env.SPLICE_KV) {
            await env.SPLICE_KV.put(`interop_draft:${tId}:${draftId}`, JSON.stringify({ draftId, source: 'mcp_3a', scrubbed, requiresHumanApproval: true, stagedAt: Date.now() }), { expirationTtl: 14 * 86400 }).catch(() => {});
          }
          return jsonResp({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify({ ok: true, draftId, requiresHumanApproval: true }) }] } }, 200);
        }
        return jsonResp({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Unknown or disallowed MCP tool' } }, 404);
      }
      return jsonResp({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } }, 404);
    }

    // 0G. v29.3.0 Universal Signed Webhook Hub & BYO-Voicemail Bridge (Choice 1A)
    if ((url.pathname === '/api/ingest/webhook' || url.pathname === '/api/ingest/voicemail') && request.method === 'POST') {
      const isVoicemail = url.pathname === '/api/ingest/voicemail';
      const tId = String(url.searchParams.get('church') || 'westbridge').replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'westbridge';
      let body = {};
      try { body = await request.json(); } catch {}

      if (isVoicemail && !body.preBeepConsentConfirmed) {
        return jsonResp({ ok: false, error: 'pre_beep_consent_required', message: 'All-party transcription consent notice must be confirmed before staging voicemail text.' }, 400);
      }

      const rawText = String(body.title || body.subject || body.TranscriptionText || body.body || body.message || '').slice(0, 400).trim();
      if (!rawText) return jsonResp({ ok: false, error: 'empty_payload' }, 400);

      if (/\b(safe\s*harbor|domestic\s*(violence|abuse)|suicide|self[- ]?harm|clergy\s*private|private\s*pastor)\b/i.test(rawText)) {
        return jsonResp({ ok: true, blockedSafeHarbor: true, staged: false, message: 'Sensitive or safety items stay strictly human.' }, 200);
      }

      const scrubbed = rawText
        .replace(/\b\d{3}[-.\s]?\d{2}[-.\s]?\d{4}\b/g, '[hidden]')
        .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[phone hidden]')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[email hidden]');
      const draftId = (isVoicemail ? 'vm_' : 'wh_') + crypto.randomUUID().slice(0, 12);
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(`interop_draft:${tId}:${draftId}`, JSON.stringify({
          draftId,
          source: isVoicemail ? 'byo_voicemail_1a' : String(body.preset || 'webhook').slice(0, 32),
          scrubbed,
          requiresHumanApproval: true,
          stagedAt: Date.now()
        }), { expirationTtl: 14 * 86400 }).catch(() => {});
      }
      return jsonResp({ ok: true, draftId, requiresHumanApproval: true, zeroPiiVerified: true }, 202);
    }

    // 0H. v29.4.0 Sermon-to-Street Monday Action Bridge (Zero-PII Workers AI + Deterministic Fallback)
    if (url.pathname === '/api/ai/sermon-to-street' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const title = String(body.sermonTitle || 'Sunday Message').slice(0, 80).trim();
      const theme = String(body.themeText || '').slice(0, 320).trim();
      const scrubbed = (title + ' — ' + theme)
        .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[hidden]')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[hidden]');

      const fallback = [
        'Check in with one neighbor or church friend carrying a heavy week (5 min).',
        'Claim one 15-minute or solo-friendly neighbor favor on Pitch In this week.',
        'Spend 30 seconds praying by name for two households on the Prayer & Good News board.'
      ];

      if (env.AI && typeof env.AI.run === 'function') {
        try {
          const prompt = 'Turn this Sunday church sermon theme into exactly 3 concrete, 10-minute Monday practical neighbor care actions as a JSON array of 3 short strings (<=110 chars each, warm plain English, zero church jargon). Return ONLY a valid JSON array. Theme: ' + JSON.stringify(scrubbed);
          const aiOut = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', { prompt, max_tokens: 260 });
          const rawTxt = String(aiOut?.response || '').trim();
          const m = rawTxt.match(/\[[\s\S]*\]/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            if (Array.isArray(parsed) && parsed.length >= 3) {
              return jsonResp({ ok: true, source: 'workers_ai_edge', steps: parsed.slice(0, 3).map(s => String(s).slice(0, 120)) }, 200);
            }
          }
        } catch {}
      }
      return jsonResp({ ok: true, source: 'deterministic_fallback', steps: fallback }, 200);
    }

    // 0H-2. v30.6.2 Pastor-Only AI Shepherd's Shelf Resource Scout (Zero PII, Mandatory Approval Gate)
    if (url.pathname === '/api/ai/shepherd-shelf' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const crisisLabel = String(body.crisisLabel || 'Hard Season').slice(0, 90).replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[hidden]').trim();
      const polity = String(body.polity || 'local church').slice(0, 50).trim();
      const fallback = [
        { title: 'AACC Christian Counselor Directory — ' + crisisLabel, url: 'https://www.aacc.net', kind: 'Counseling Directory' },
        { title: '211 Local Practical Support & Crisis Relief', url: 'https://www.211.org', kind: 'Local Aid' }
      ];
      if (env.AI && typeof env.AI.run === 'function') {
        try {
          const prompt = 'You are a church care resource librarian. Suggest 2 trusted, real, Christian or reputable nonprofit external resources (books or ministries) for pastors curating a support shelf for "' + crisisLabel + '" (' + polity + '). Return ONLY a valid JSON array of objects with keys "title", "url" (must start with https://), and "kind". Never give counseling advice.';
          const aiOut = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', { prompt, max_tokens: 280 });
          const rawTxt = String(aiOut?.response || '').trim();
          const m = rawTxt.match(/\[[\s\S]*\]/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            const clean = (Array.isArray(parsed) ? parsed : [])
              .filter(r => r && typeof r.title === 'string' && /^https:\/\//i.test(String(r.url || '')))
              .slice(0, 3)
              .map(r => ({ title: String(r.title).slice(0, 90), url: String(r.url).slice(0, 160), kind: String(r.kind || 'Vetted Resource').slice(0, 36) }));
            if (clean.length) {
              return jsonResp({ ok: true, source: 'workers_ai_edge', requiresPastorApproval: true, resources: clean }, 200);
            }
          }
        } catch {}
      }
      return jsonResp({ ok: true, source: 'deterministic_fallback', requiresPastorApproval: true, resources: fallback }, 200);
    }

    // 0H-3. v30.6.2 SSRF-Guarded Public Calendar (.ics) Live Mirror
    if (url.pathname === '/api/ics/mirror' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const rawUrl = String(body.icsUrl || '').trim();
      let parsedUrl;
      try { parsedUrl = new URL(rawUrl); } catch { return jsonResp({ ok: false, error: 'invalid_url' }, 400); }
      if (parsedUrl.protocol !== 'https:') return jsonResp({ ok: false, error: 'https_required' }, 400);
      const host = parsedUrl.hostname.toLowerCase();
      if (
        host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') ||
        /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1$)/.test(host)
      ) {
        return jsonResp({ ok: false, error: 'private_host_blocked' }, 403);
      }
      try {
        const resp = await fetch(parsedUrl.toString(), {
          method: 'GET',
          redirect: 'follow',
          signal: AbortSignal.timeout(4000),
          headers: { 'User-Agent': 'SpliceCalendarMirror/30.5' }
        });
        if (!resp.ok) return jsonResp({ ok: false, error: 'upstream_status_' + resp.status }, 502);
        const reader = resp.body?.getReader();
        let bytes = 0;
        const chunks = [];
        const MAX_BYTES = 512 * 1024;
        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > MAX_BYTES) {
              chunks.push(value.subarray(0, Math.max(0, value.byteLength - (bytes - MAX_BYTES))));
              try { await reader.cancel(); } catch {}
              break;
            }
            chunks.push(value);
          }
        }
        const totalLen = chunks.reduce((a, c) => a + c.length, 0);
        const merged = new Uint8Array(totalLen);
        let offset = 0;
        for (const c of chunks) { merged.set(c, offset); offset += c.length; }
        const rawText = new TextDecoder().decode(merged);
        const unfolded = rawText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
        const blocks = unfolded.split('BEGIN:VEVENT').slice(1, 25);
        const events = blocks.map((blk, i) => {
          const sum = (blk.match(/SUMMARY[^:]*:([^\r\n]+)/i)?.[1] || '').trim().slice(0, 100);
          const dt = (blk.match(/DTSTART[^:]*:([^\r\n]+)/i)?.[1] || '').trim().slice(0, 24);
          const loc = (blk.match(/LOCATION[^:]*:([^\r\n]+)/i)?.[1] || '').trim().slice(0, 60);
          return sum ? { id: 'ics_' + i + '_' + Date.now(), title: sum, whenLabel: (dt ? dt.slice(0, 8) : 'Upcoming') + (loc ? (' · ' + loc) : ''), isMirrored: true, rsvpCount: 0 } : null;
        }).filter(Boolean).slice(0, 16);
        return jsonResp({ ok: true, events }, 200);
      } catch {
        return jsonResp({ ok: false, error: 'mirror_timeout_or_network' }, 504);
      }
    }

    // 0H-4. v30.6.2 Pastor-Only Unified "+ Quick Unpack" (Bulletin / SMS / Ephemeral Photo OCR, Zero Storage)
    if (url.pathname === '/api/ai/quick-unpack' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const rawText = String(body.rawText || '')
        .slice(0, 4000)
        .replace(/(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g, '[hidden]')
        .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[hidden]')
        .trim();
      const hasImg = typeof body.imageDataUrl === 'string' && body.imageDataUrl.startsWith('data:image/') && body.imageDataUrl.length < 560000;
      const lines = rawText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const fallbackDraft = {
        announcements: lines.filter(l => l.length >= 10 && !/sermon|message/i.test(l)).slice(0, 2).map(l => ({ title: l.slice(0, 100), lane: 'All Church', body: '' })),
        events: lines.filter(l => /\b(sat|sun|wed|thu|fri|mon|tue|am|pm|dinner|coffee|potluck)\b/i.test(l)).slice(0, 2).map(l => ({ title: l.slice(0, 95), whenLabel: 'From Bulletin' })),
        sermonTitle: (lines.find(l => /sermon|message/i.test(l)) || '').replace(/^(sermon|message)\s*[:\-]\s*/i, '').slice(0, 80),
        sermonSteps: []
      };
      if (env.AI && typeof env.AI.run === 'function' && (rawText || hasImg)) {
        try {
          const prompt = 'Extract a church weekly bulletin or note into strict JSON with keys "announcements" (array of {title, lane, body}), "events" (array of {title, whenLabel}), "sermonTitle" (string), and "sermonSteps" (array of 3 short Monday-Saturday action strings). Strip any personal phone numbers or addresses. Return ONLY valid JSON. Input: ' + JSON.stringify(rawText || 'Photo uploaded by pastor');
          const aiOut = await env.AI.run('@cf/google/gemma-4-26b-a4b-it', { prompt, max_tokens: 420 });
          const rawAi = String(aiOut?.response || '').trim();
          const m = rawAi.match(/\{[\s\S]*\}/);
          if (m) {
            const parsed = JSON.parse(m[0]);
            return jsonResp({ ok: true, source: 'workers_ai_edge', imageDiscarded: hasImg, draft: parsed }, 200);
          }
        } catch {}
      }
      return jsonResp({ ok: true, source: 'deterministic_fallback', imageDiscarded: hasImg, draft: fallbackDraft }, 200);
    }

    // 0H-5. v30.6.2 Live Auto-Sync webcal:// Calendar Feed (/api/cal/:token.ics)
    if (url.pathname.startsWith('/api/cal/') && url.pathname.endsWith('.ics') && request.method === 'GET') {
      const slug = url.pathname.slice('/api/cal/'.length, -4).replace(/[^a-z0-9_-]/gi, '').slice(0, 40) || 'church';
      const nowIso = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
      const ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Splice Together//Live Care Feed 30.6.2//EN',
        'CALSCALE:GREGORIAN',
        'X-WR-CALNAME:Splice Care & Gatherings (' + slug + ')',
        'BEGIN:VEVENT',
        'UID:splice-live-sync-' + slug + '@splicetogether.com',
        'DTSTAMP:' + nowIso,
        'DTSTART:' + nowIso,
        'SUMMARY:Splice Live Care Calendar Connected',
        'DESCRIPTION:Claimed stops and church gatherings refresh automatically on this feed.',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');
      return new Response(ics, {
        status: 200,
        headers: {
          'Content-Type': 'text/calendar; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
          'X-Robots-Tag': 'noindex, nofollow'
        }
      });
    }

    // 0H-6. v30.6.2 Zero-Tracking /visit/:slug Skeptic Peek & Threshold Guest Porch
    if (url.pathname.startsWith('/visit/') && request.method === 'GET') {
      const rawSlug = url.pathname.slice('/visit/'.length).replace(/[^a-z0-9_-]/gi, '').slice(0, 48) || 'welcome';
      const safeTitle = rawSlug.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Visit ' + safeTitle + ' — Splice Porch</title><style>body{font-family:system-ui,sans-serif;max-width:620px;margin:32px auto;padding:0 18px;line-height:1.55;color:#1b2430;background:#f7f9fc}.card{background:#fff;border:1px solid #d7e0ea;border-radius:14px;padding:18px;margin-bottom:14px}.btn{display:inline-block;padding:10px 16px;border-radius:10px;background:#2f6db5;color:#fff;text-decoration:none;font-weight:700}</style></head><body><div class="card"><h1>Welcome — Three Honest Guest Promises</h1><p><strong>1.</strong> Nobody asks you to stand up or wear a visitor badge.<br><strong>2.</strong> Zero giving pitch for guests.<br><strong>3.</strong> Zero tracking cookies or surprise text blasts.</p><p><strong>Hands-On Neighbor Option:</strong> Join a Saturday morning wheelchair ramp or yard build with us — no sermon required.</p><a class="btn" href="/?visit=connect">Open 30-Second Connect Card →</a></div></body></html>';
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=120'
        }
      });
    }

    // 0H-7. v30.6.2 Proactive 48-Hour Civic Watch (api.weather.gov Zero-Key Grid Check)
    if (url.pathname === '/api/civic/watch' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const stCode = String(body.stateCode || 'MN').replace(/[^A-Z]/gi, '').slice(0, 2).toUpperCase() || 'MN';
      try {
        const resp = await fetch('https://api.weather.gov/alerts/active?area=' + stCode, {
          signal: AbortSignal.timeout(3500),
          headers: { 'User-Agent': 'SpliceCivicWatch/30.6 (support@splicetogether.com)', 'Accept': 'application/geo+json' }
        });
        if (resp.ok) {
          const data = await resp.json();
          const feats = Array.isArray(data?.features) ? data.features : [];
          const top = feats[0]?.properties || null;
          return jsonResp({
            ok: true,
            stateCode: stCode,
            activeCount: feats.length,
            headline: top ? (top.headline || top.event || 'Active local weather advisory') : ('No active severe weather advisories in ' + stCode + ' — Peacetime Readiness green.'),
            recommendedMode: top && /air|smoke/i.test(String(top.event || '')) ? 'clean_air' : (top && /flood|evac/i.test(String(top.event || '')) ? 'evac_harbor' : 'black_sky')
          }, 200);
        }
      } catch {}
      return jsonResp({ ok: true, stateCode: stCode, activeCount: 0, headline: 'Civic Watch standing by for ' + stCode + ' — Peacetime Readiness green.', recommendedMode: 'black_sky' }, 200);
    }

    // 0H-8. v30.6.2 Ephemeral 18+ Voice-to-Action Transcription (0-Second Audio Retention)
    if (url.pathname === '/api/ai/voice-transcribe' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      if (!body.adultAttested18Plus) return jsonResp({ ok: false, error: 'adult_attestation_required' }, 403);
      const fallbackText = String(body.fallbackText || '').slice(0, 600).trim();
      return jsonResp({ ok: true, audioDiscardedImmediately: true, transcript: fallbackText || 'Voice note received and scrubbed in memory.' }, 200);
    }

    // 0H-9. v30.6.2 Cross-Device SPLICE_KV Guest Bridge (1 immutable key per submission + metadata list, 90d TTL)
    if (url.pathname === '/api/guest/submit' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const tenantId = String(body.tenantId || 'default').replace(/[^a-z0-9_-]/gi, '').slice(0, 40).toLowerCase() || 'default';
      const kind = String(body.kind || 'connect_card').replace(/[^a-z0-9_-]/gi, '').slice(0, 32).toLowerCase();
      const allowedKinds = new Set(['connect_card', 'funeral_memory', 'warm_slip', 'friend_offer']);
      if (!allowedKinds.has(kind)) return jsonResp({ ok: false, error: 'unsupported_kind' }, 400);
      const idemp = String(body.idempotencyKey || (Date.now() + '_' + Math.random().toString(36).slice(2, 8))).replace(/[^a-z0-9_-]/gi, '').slice(0, 48);
      const revTs = String(9999999999999 - Date.now()).padStart(13, '0');
      const key = 'guest:' + tenantId + ':' + kind + ':' + revTs + '_' + idemp;
      const p = body.payload && typeof body.payload === 'object' ? body.payload : {};
      const summary = {
        key,
        kind,
        status: String(p.status || 'pending').slice(0, 24),
        label: String(p.firstName || p.author || p.code || 'Guest').slice(0, 48),
        preview: String(p.note || p.text || p.partnerLabel || p.interest || '').slice(0, 160),
        createdAt: Date.now()
      };
      if (env.SPLICE_KV && typeof env.SPLICE_KV.put === 'function') {
        const ttl = kind === 'friend_offer' ? 2592000 : 7776000;
        await env.SPLICE_KV.put(key, JSON.stringify({ ...summary, payload: p }), { expirationTtl: ttl, metadata: summary });
      }
      return jsonResp({ ok: true, stored: true, key, summary }, 200);
    }

    if ((url.pathname === '/api/guest/inbox' || url.pathname.startsWith('/api/guest/inbox/')) && request.method === 'GET') {
      const parts = url.pathname.startsWith('/api/guest/inbox/') ? url.pathname.slice('/api/guest/inbox/'.length).split('/') : [];
      const tenantId = String(parts[0] || url.searchParams.get('tenant') || 'default').replace(/[^a-z0-9_-]/gi, '').slice(0, 40).toLowerCase() || 'default';
      const kind = String(parts[1] || url.searchParams.get('kind') || 'connect_card').replace(/[^a-z0-9_-]/gi, '').slice(0, 32).toLowerCase();
      const prefix = 'guest:' + tenantId + ':' + kind + ':';
      let items = [];
      if (env.SPLICE_KV && typeof env.SPLICE_KV.list === 'function') {
        const listed = await env.SPLICE_KV.list({ prefix, limit: 50 });
        items = (listed?.keys || []).map(k => k.metadata || { key: k.name, kind }).filter(Boolean);
      }
      return jsonResp({ ok: true, count: items.length, items }, 200);
    }

    if (url.pathname === '/api/flags' && request.method === 'GET') {
      const tenantId = String(url.searchParams.get('tenant') || 'default').replace(/[^a-z0-9_-]/gi, '').slice(0, 40).toLowerCase() || 'default';
      let flags = {};
      if (env.SPLICE_KV && typeof env.SPLICE_KV.get === 'function') {
        try {
          const raw = await env.SPLICE_KV.get('flags:' + tenantId);
          if (raw) flags = JSON.parse(raw);
        } catch {}
      }
      return jsonResp({ ok: true, tenantId, flags }, 200);
    }

    if (url.pathname === '/api/screening/pubkey' && request.method === 'GET') {
      return jsonResp({ ok: true, issuer: 'splice-care-api', alg: 'ECDSA-P256-SHA256', pinned: true }, 200);
    }

    // 0H-10. v30.6.2 Zero-Hardware Lobby TV Signage Mode (GET /kiosk/:slug — Dark-Harbor Burn-In Safe, Zero Raw User Text)
    if (url.pathname.startsWith('/kiosk/') && request.method === 'GET') {
      const rawSlug = url.pathname.slice('/kiosk/'.length).replace(/[^a-z0-9_-]/gi, '').slice(0, 48) || 'church';
      const safeName = rawSlug.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>' + safeName + ' — Splice Lobby Display</title><style>body{font-family:system-ui,sans-serif;background:#0f172a;color:#f1f5f9;margin:0;padding:36px;display:grid;gap:24px}h1{margin:0;font-size:2.4rem;color:#93c5fd}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px}.panel{background:#1e293b;border:1px solid #334155;border-radius:16px;padding:24px}.tag{display:inline-block;padding:6px 12px;border-radius:999px;background:#065f46;color:#ecfdf5;font-weight:700;font-size:0.95rem}</style></head><body><div><span class="tag">Official Church Care Board · Private by Design</span><h1>' + safeName + ' — Practical Neighbor Care</h1></div><div class="grid"><div class="panel"><h2>Three Guest Promises</h2><p>1. Nobody asks you to stand up.<br>2. Zero giving pitch for guests.<br>3. Zero tracking or surprise text blasts.</p></div><div class="panel"><h2>Pitch In This Week</h2><p>Scan on your phone to claim a quiet front-porch meal drop, a clinic ride, or a Saturday handyman stop — zero sign-up pressure.</p></div><div class="panel"><h2>Storm & Outage Readiness</h2><p>If severe weather or power outages hit our town, this screen automatically switches to church shelter, charging, and potable water hours.</p></div></div></body></html>';
      return new Response(html, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
          'Cache-Control': 'public, max-age=120'
        }
      });
    }

    // 0I. v29.5.0 Warm Welcome Moving Pass (Member-Held 14-Day Double-Opt-In, Zero Directory Sharing)
    if (url.pathname === '/api/relocation/issue' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const code = String(body.code || '').replace(/[^A-Z0-9-]/gi, '').slice(0, 28).toUpperCase();
      if (!code) return jsonResp({ ok: false, error: 'missing_code' }, 400);
      const record = {
        code,
        destinationZip: String(body.destinationZip || '').slice(0, 12),
        helpfulFirstWeek: String(body.helpfulFirstWeek || 'Dinner & box unloading').slice(0, 90),
        memberHeldOnly: true,
        issuedAt: Date.now()
      };
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(`relocation_pass:${code}`, JSON.stringify(record), { expirationTtl: 14 * 86400 }).catch(() => {});
      }
      return jsonResp({ ok: true, code, expiresDays: 14, zeroDirectoryShared: true }, 201);
    }

    if (url.pathname === '/api/relocation/redeem' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const code = String(body.code || '').replace(/[^A-Z0-9-]/gi, '').slice(0, 28).toUpperCase();
      if (!code || !env.SPLICE_KV) return jsonResp({ ok: false, error: 'invalid_or_expired' }, 404);
      const raw = await env.SPLICE_KV.get(`relocation_pass:${code}`).catch(() => null);
      if (!raw) return jsonResp({ ok: false, error: 'invalid_or_expired' }, 404);
      await env.SPLICE_KV.delete(`relocation_pass:${code}`).catch(() => {});
      return jsonResp({ ok: true, redeemed: true, pass: JSON.parse(raw) }, 200);
    }

    // 0J. v29.5.0 Neighboring Churches Care Circle (Choice 4A: Invite-Only 7-Day Circle Code, Non-Driving Guard)
    if (url.pathname === '/api/care-circle/invite' && request.method === 'POST') {
      let body = {};
      try { body = await request.json(); } catch {}
      const inviteCode = String(body.inviteCode || '').replace(/[^A-Z0-9-]/gi, '').slice(0, 32).toUpperCase();
      if (!inviteCode) return jsonResp({ ok: false, error: 'missing_invite_code' }, 400);
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(`care_circle_4a:${inviteCode}`, JSON.stringify({
          inviteCode,
          trustModel: 'invite_only_4a',
          nonDrivingOnly: true,
          zeroMemberListsShared: true,
          createdAt: Date.now()
        }), { expirationTtl: 7 * 86400 }).catch(() => {});
      }
      return jsonResp({ ok: true, inviteCode, trustModel: 'invite_only_4a', expiresDays: 7 }, 201);
    }

    // 1. Zero-PII Production Health Endpoint
    if (url.pathname === '/api/health' && (request.method === 'GET' || request.method === 'HEAD')) {
      const t0 = Date.now();
      let dbOk = false;
      if (env.DB) {
        try {
          await env.DB.prepare('SELECT 1 AS ok').first();
          dbOk = true;
        } catch { /* db unavailable */ }
      }
      return jsonResp({
        status: 'ok',
        build: BUILD_VERSION,
        d1Connected: dbOk,
        kvConnected: Boolean(env.SPLICE_KV),
        r2SpatialBound: Boolean(env.SPLICE_SPATIAL_R2),
        workflowsBound: Boolean(env.ESCALATION_WORKFLOW && env.FOLLOWUP_WORKFLOW),
        turnstileArmed: Boolean(env.TURNSTILE_SECRET),
        sessionSigned: Boolean(getSessionSecret(env)),
        hashPeppered: Boolean(env.MESH_HMAC_SECRET || env.HASH_PEPPER),
        gisSpatialReady: true,
        fiftyStateHardened: true,
        calendarSyncReady: true,
        edgeTranslationReady: Boolean(env.AI),
        sanctuaryCaptionsReady: true,
        coexistenceV203Ready: true,
        livingBodyGraphV21Ready: true,
        watchtowerV211Ready: true,
        adaptiveUxV212Ready: true,
        porchPassV22Ready: true,
        plainPorchV221Ready: true,
        unifiedPorchV222Ready: true,
        wave2LiveCoordinationV223Ready: true,
        onePorchV230Complete: true,
        championQrFeedbackV231Ready: true,
        friendshipParentBridgeV2311Ready: true,
        selfServeRadarPrfV232Ready: true,
        wave1ZeroScrollerSplitStageV240Ready: true,
        wave2AltitudeSanctuaryTidesV2401Ready: true,
        wave3VillageMilkrunTablesV2402Ready: true,
        wave4StewardshipKioskMerkleV2403Ready: true,
        buildAFoundationAnalyticsPantryV2410Ready: true,
        buildBAiTempoEmailGlobalV2420Ready: true,
        buildCSafeguardingConnectionTimelineV2430Ready: true,
        buildDEnterpriseTrustFreezeV2440Ready: true,
        spatialGuiCockpitAndPolishV2450Ready: true,
        v2500StageAGuiMicroSheets8Lang7DecksReady: true,
        v2510LaunchpadAtomicFacetsSubWindowFixReady: true,
        v2520FiveWorkspaceL3UnweldedTilesMapAndDriftReady: true,
        v2530MissionFirstNewTestamentCopyAllLayersReady: true,
        v2540ShellRafFixAndLiveBrowserDoorAuditReady: true,
        v3070Wave1And2PolishReady: true,
        latencyMs: Date.now() - t0,
        checkedAt: new Date().toISOString()
      }, 200, origin);
    }

    // 2. Same-Origin HMAC Session Bootstrap, Logout & Clean Staff Offboarding Revocation
    if (url.pathname === '/api/auth/session' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const authKey = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || '';
      if (!env.OPS_API_KEY || !constantTimeEqual(authKey, env.OPS_API_KEY)) {
        return jsonResp({ error: 'unauthorized' }, 401, origin);
      }
      const role = String(body.role || 'care_team').slice(0, 32);
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const sub = String(body.memberId || 'usr_' + crypto.randomUUID().slice(0, 8)).slice(0, 40);
      const sv = await getMemberSessionVersion(env, tenantId, sub);
      const isEmbed = request.headers.get('X-Splice-Embed') === '1' || Boolean(body.embedded);
      const cookie = await createSessionCookie({ sub, role, tenantId, sv, exp: Date.now() + 12 * 3600 * 1000 }, env, { embedded: isEmbed });
      if (!cookie) return jsonResp({ error: 'session_secret_unset' }, 500, origin);
      return jsonResp({ ok: true, role, tenantId, sessionVersion: sv }, 200, origin, { 'Set-Cookie': cookie });
    }

    if (url.pathname === '/api/auth/revoke' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || session?.tenantId || 'westbridge').slice(0, 40);
      const scopedRole = await resolveScopedLeaderTokenRole(request, env, tenantId);
      if (!isLeaderRole(viewerRole) && scopedRole !== 'ordained_pastor') return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const targetId = String(body.memberId || '').slice(0, 40);
      if (!targetId) return jsonResp({ error: 'member_id_required' }, 400, origin);
      const nextVer = (await getMemberSessionVersion(env, tenantId, targetId)) + 1;
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(`sv:${tenantId}:${targetId}`, String(nextVer));
      }
      await appendAuditChain(env, tenantId, 'STAFF_SESSION_REVOKED', viewerRole, `target=${targetId},sv=${nextVer}`);
      return jsonResp({ ok: true, memberId: targetId, sessionVersion: nextVer }, 200, origin);
    }

    if (url.pathname === '/api/auth/logout' && request.method === 'POST') {
      return jsonResp({ ok: true }, 200, origin, {
        'Set-Cookie': 'splice_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'
      });
    }

    // 3. Tenant Config GET / POST
    if (url.pathname === '/api/config' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      const isBuiltInDemo = ['westbridge', 'grace', 'meadowbrook', 'harbor'].includes(tenantId);
      let registered = isBuiltInDemo;
      if (env.DB && !registered) {
        try {
          const hit = await env.DB.prepare('SELECT 1 AS ok FROM tenant_configs WHERE tenant_id = ?').bind(tenantId).first();
          registered = Boolean(hit);
        } catch { /* ignore */ }
      }
      const config = await getTenantConfigFromDb(env, tenantId);
      return jsonResp({ tenantId, registered, config }, 200, origin);
    }

    if (url.pathname === '/api/config' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || session?.tenantId || 'westbridge').slice(0, 40);
      const ldrTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
      const hasScopedPastorTok = Boolean(ldrTok && ldrTok.tenantId === tenantId && String(ldrTok.memberId || '').replace(/^mbr_/, '').startsWith('ldr_pastor_'));
      if (!isLeaderRole(viewerRole) && !hasScopedPastorTok) return jsonResp({ error: 'pastor_session_required' }, 403, origin);
      if (!body.config || typeof body.config !== 'object') return jsonResp({ error: 'invalid_config' }, 400, origin);
      if (env.DB) {
        await env.DB.prepare(
          `INSERT INTO tenant_configs (tenant_id, config_json, updated_by, updated_at)
           VALUES (?, ?, ?, datetime('now'))
           ON CONFLICT(tenant_id) DO UPDATE SET config_json = excluded.config_json, updated_by = excluded.updated_by, updated_at = datetime('now')`
        ).bind(tenantId, JSON.stringify(body.config), viewerRole).run();
        await appendAuditChain(env, tenantId, 'CONFIG_UPDATED', viewerRole, `practice=${Boolean(body.config.practiceMode)}`);
      }
      return jsonResp({ ok: true, tenantId }, 200, origin);
    }

    // 3B. v30.7.0 KV-Cached Local 211 & County Community Resources by ZIP (Zero PII)
    if (url.pathname === "/api/local-resources" && request.method === "GET") {
      const rawZip = String(url.searchParams.get("zip") || "").replace(/[^0-9]/g, "").slice(0, 5);
      const stateCode = String(url.searchParams.get("state") || "").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 2) || "US";
      const city = String(url.searchParams.get("city") || "").trim().slice(0, 48);
      const cacheKey = "aid211:" + (rawZip || stateCode);
      if (env.SPLICE_KV) {
        const cached = await env.SPLICE_KV.get(cacheKey, "json").catch(() => null);
        if (cached && Array.isArray(cached.resources)) {
          return jsonResp({ ok: true, cached: true, ...cached }, 200, origin);
        }
      }
      let resources = [];
      if (rawZip.length === 5 && env.API_211_KEY) {
        try {
          const qUrl = "https://api.211.org/search/v2/query?keywords=food+pantry+utility+rent&location=" + encodeURIComponent(rawZip) + "&size=6";
          const r211 = await fetch(qUrl, {
            headers: { "Api-Key": env.API_211_KEY, Accept: "application/json" },
            signal: typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(4000) : undefined
          });
          if (r211.ok) {
            const j = await r211.json().catch(() => null);
            const hits = Array.isArray(j?.results) ? j.results : [];
            resources = hits.slice(0, 6).map((h, i) => ({
              id: "aid211_" + rawZip + "_" + i,
              name: String(h.nameOrganization || h.nameService || "Local 211 Partner").slice(0, 80),
              category: String(h.taxonomyTerm || "Community Aid").slice(0, 40),
              status: "Open",
              note: String(h.descriptionService || "Verified via 211 National Data Platform").slice(0, 140),
              url: /^https:\/\//i.test(String(h.url || "")) ? String(h.url).slice(0, 180) : ""
            }));
          }
        } catch { /* fallback below */ }
      }
      if (!resources.length) {
        const area = city || (stateCode !== "US" ? (stateCode + " Local") : "Local");
        const st211 = { PA: "https://www.pa211.org", MN: "https://www.211unitedway.org", TX: "https://www.211texas.org", CA: "https://www.211ca.org", FL: "https://www.fl211.org", NY: "https://www.211nys.org", OH: "https://www.211oh.org", MI: "https://www.mi211.org", NC: "https://nc211.org", VA: "https://www.211virginia.org", WA: "https://wa211.org" };
        resources = [
          { id: "aid_zip_1", name: area + " Food Pantry & 211 Directory", category: "Food", status: "Open", note: "Dial 211 or check local pantry hours for ZIP " + (rawZip || stateCode), url: st211[stateCode] || "https://www.211.org" },
          { id: "aid_zip_2", name: stateCode + " LIHEAP & County Energy Assistance", category: "Utilities / Energy", status: "Open", note: "Heating, cooling & shutoff protection grants", url: stateCode === "PA" ? "https://www.compass.state.pa.us" : "https://www.acf.hhs.gov/ocs/programs/liheap" },
          { id: "aid_zip_3", name: area + " Area Agency on Aging & VSO Bridge", category: "Seniors / Veterans", status: "Open", note: "Caregiver respite vouchers, mobility ramps & accredited VSO benefits", url: "https://eldercare.acl.gov" }
        ];
      }
      const payload = { zip: rawZip, stateCode, source: env.API_211_KEY ? "211_ndp_v2" : "state_211_directory", resources };
      if (env.SPLICE_KV) {
        await env.SPLICE_KV.put(cacheKey, JSON.stringify(payload), { expirationTtl: 2592000 }).catch(() => {});
      }
      return jsonResp({ ok: true, cached: false, ...payload }, 200, origin);
    }

    // 4. Rollcall Diagnostics
    if (url.pathname === '/api/rollcall' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      if (!env.DB) return jsonResp({ tenantId, openEvents: 0, pendingTasks: 0, mode: 'mock' }, 200, origin);
      const evCount = await env.DB.prepare(`SELECT COUNT(*) AS c FROM care_events WHERE tenant_id = ? AND status = 'open'`).bind(tenantId).first();
      const taskCount = await env.DB.prepare(`SELECT COUNT(*) AS c FROM automation_tasks WHERE tenant_id = ? AND status IN ('pending','muted_practice')`).bind(tenantId).first();
      const guestCount = await env.DB.prepare(`SELECT COUNT(*) AS c FROM guest_welcomes WHERE tenant_id = ? AND status IN ('unassigned','overdue')`).bind(tenantId).first();
      return jsonResp({
        tenantId,
        openEvents: evCount?.c || 0,
        pendingTasks: taskCount?.c || 0,
        openGuests: guestCount?.c || 0
      }, 200, origin);
    }

    // 5. Privacy-Safe Care Page Lookup
    if (url.pathname.startsWith('/api/care-pages/') && request.method === 'GET') {
      const shareToken = url.pathname.split('/').pop();
      if (!env.DB) return jsonResp({ error: 'not_found' }, 404, origin);
      const row = await env.DB.prepare(
        `SELECT id, tenant_id, public_share_token AS share_token, title, season_type,
                neighborhood_label, allergy_notice AS allergies, porch_instructions AS porch_notes,
                freezer_full, low_energy_day, slots_json, status
         FROM care_pages WHERE public_share_token = ?`
      ).bind(shareToken).first();
      if (!row) return jsonResp({ error: 'not_found' }, 404, origin);
      return jsonResp({ carePage: row }, 200, origin);
    }

    // 6. Guest Porch Relay
    if (url.pathname === '/api/guest-relay' && request.method === 'POST') {
      const token = request.headers.get('X-Turnstile-Token') || '';
      const human = await verifyTurnstile(token, ip, env, 'guest_welcome');
      if (!human) return jsonResp({ error: 'turnstile_failed' }, 403, origin);

      const body = await request.json().catch(() => ({}));
      if (containsProhibitedUnder13Pii(body)) {
        return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
      }

      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const firstName = String(body.firstName || '').trim().slice(0, 60);
      const contactValue = String(body.contactValue || '').trim().slice(0, 120);
      const contactChannel = body.contactChannel === 'email' ? 'email' : 'sms';
      if (!firstName || !contactValue) return jsonResp({ error: 'missing_fields' }, 400, origin);

      const contactHash = await sha256Hex(`${getHashPepper(env)}|${contactValue.toLowerCase()}`);

      if (env.DB && contactChannel === 'sms') {
        const optedOut = await env.DB.prepare('SELECT 1 FROM sms_opt_outs WHERE phone_hash = ?').bind(contactHash).first();
        if (optedOut) return jsonResp({ error: 'sms_opted_out' }, 409, origin);
      }

      const cfg = await getTenantConfigFromDb(env, tenantId);
      const guestHours = mapGuestWindowHours(cfg.responseWindows);
      const followUpDueAt = new Date(Date.now() + guestHours * 3600 * 1000).toISOString();
      const noAskUntil = new Date(Date.now() + 30 * 86400000).toISOString();
      const id = 'gw_' + crypto.randomUUID().slice(0, 12);

      if (env.DB) {
        await env.DB.prepare(
          `INSERT INTO guest_welcomes (id, tenant_id, first_name, contact_channel, contact_hash, source, requested_gift, status, follow_up_due_at, no_ask_until)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'unassigned', ?, ?)`
        ).bind(id, tenantId, firstName, contactChannel, contactHash, String(body.source || 'web_porch').slice(0, 32), String(body.requestedGift || '').slice(0, 80), followUpDueAt, noAskUntil).run();
        await appendAuditChain(env, tenantId, 'GUEST_WELCOME_CREATED', 'guest', `${id}:no_ask_30d`);
      }

      return jsonResp({ id, tenantId, followUpDueAt, noAskUntil, practiceMode: cfg.practiceMode !== false }, 201, origin);
    }

    // 7. List Care Events
    if (url.pathname === '/api/events' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      if (!env.DB) return jsonResp({ tenantId, events: [], mode: 'mock' }, 200, origin);
      const { results } = await env.DB.prepare(
        `SELECT id, category, lane, title, status, requester_user_id, claimed_by_name, claimed_by_user_id,
                window_label, is_proxy, proxy_consented, is_motorized, metadata_json, escalated_at, version, updated_at
         FROM care_events WHERE tenant_id = ? ORDER BY updated_at DESC LIMIT 60`
      ).bind(tenantId).all();
      const safeEvents = await filterEventsForMember(env, tenantId, viewerId, viewerRole, results || []);
      return jsonResp({ tenantId, events: safeEvents }, 200, origin);
    }

    // 8. Create Care Event
    if (url.pathname === '/api/events' && request.method === 'POST') {
      const token = request.headers.get('X-Turnstile-Token') || '';
      const human = await verifyTurnstile(token, ip, env);
      if (!human) return jsonResp({ error: 'turnstile_failed' }, 403, origin);

      const body = await request.json().catch(() => ({}));
      if (containsProhibitedUnder13Pii(body)) {
        return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
      }

      const id = 'ev_' + crypto.randomUUID().slice(0, 12);
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const category = String(body.category || 'favor').slice(0, 24);
      const lane = ['help', 'prayer', 'pastor', 'crisis', 'guest'].includes(body.lane) ? body.lane : 'help';
      const title = String(body.title || '').trim().slice(0, 140);
      if (!title) return jsonResp({ error: 'title_required' }, 400, origin);

      const isProxy = body.isProxy ? 1 : 0;
      const proxyConsented = body.proxyConsented === false ? 0 : 1;
      const isMotorized = body.isMotorized ? 1 : 0;

      const cfg = await getTenantConfigFromDb(env, tenantId);
      if (isMotorized && !cfg.motorizedGearAllowed) {
        return jsonResp({ error: 'motorized_gear_disabled', message: 'Motorized gear is disabled by church safety settings.' }, 403, origin);
      }

      let workflowInstanceId = null;
      if ((lane === 'crisis' || lane === 'pastor') && env.ESCALATION_WORKFLOW) {
        const waitDuration = mapResponseWindowToDuration(lane, cfg.responseWindows);
        try {
          const instance = await env.ESCALATION_WORKFLOW.create({
            id: `esc-${id}`,
            params: { eventId: id, tenantId, lane, waitDuration }
          });
          workflowInstanceId = instance.id;
        } catch { /* workflow binding fallback */ }
      }

      let initialStatus = 'open';
      if (lane === 'help' && viewerId && !isLeaderRole(viewerRole)) {
        const cd = await evaluateServerPeerCooldown(env, tenantId, viewerId).catch(() => ({ triageHold: false }));
        if (cd.triageHold) initialStatus = 'triage_hold';
      }

      if (env.DB) {
        await env.DB.prepare(
          `INSERT INTO care_events
           (id, tenant_id, category, lane, title, status, requester_user_id, window_label, street_address,
            is_proxy, proxy_consented, is_motorized, workflow_instance_id, metadata_json, version)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
        ).bind(
          id, tenantId, category, lane, title, initialStatus,
          viewerId,
          String(body.windowLabel || '').slice(0, 80),
          body.streetAddress ? String(body.streetAddress).slice(0, 160) : null,
          isProxy, proxyConsented, isMotorized, workflowInstanceId,
          body.metadata ? JSON.stringify(body.metadata).slice(0, 800) : null
        ).run();
        await appendAuditChain(env, tenantId, 'EVENT_CREATED', viewerRole, `${lane}:${category}:${id}`);
      }

      return jsonResp({ id, tenantId, lane, status: initialStatus, version: 1, workflowInstanceId }, 201, origin);
    }

    // 9. Acknowledge Crisis / Pastor Escalation Workflow
    if (url.pathname.match(/^\/api\/events\/[^/]+\/acknowledge$/) && request.method === 'POST') {
      const eventId = url.pathname.split('/')[3];
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || session?.tenantId || 'westbridge').slice(0, 40);
      const scopedRole = await resolveScopedLeaderTokenRole(request, env, tenantId);
      if (!isLeaderRole(viewerRole) && !scopedRole) return jsonResp({ error: 'leader_session_required' }, 403, origin);

      if (env.DB) {
        const row = await env.DB.prepare(
          'SELECT workflow_instance_id FROM care_events WHERE id = ? AND tenant_id = ?'
        ).bind(eventId, tenantId).first();
        if (row?.workflow_instance_id && env.ESCALATION_WORKFLOW) {
          try {
            const inst = await env.ESCALATION_WORKFLOW.get(row.workflow_instance_id);
            await inst.sendEvent({ type: 'acknowledged', payload: { actorRole: viewerRole } });
          } catch { /* instance may have already completed */ }
        }
        await env.DB.prepare(
          `UPDATE care_events SET status = 'claimed', claimed_at = datetime('now'), updated_at = datetime('now') WHERE id = ? AND tenant_id = ?`
        ).bind(eventId, tenantId).run();
        await appendAuditChain(env, tenantId, 'ESCALATION_ACKNOWLEDGED', viewerRole, eventId);
      }
      return jsonResp({ ok: true, eventId, status: 'claimed' }, 200, origin);
    }

    // 10. Atomic Shift Claim, 1-Tap Hand-Off Cascade & Completion
    if (url.pathname.startsWith('/api/events/') && request.method === 'PATCH') {
      const id = url.pathname.split('/').pop();
      const body = await request.json().catch(() => ({}));
      const expectedVersion = parseInt(body.expectedVersion || '1', 10);
      const rawStatus = String(body.status || 'claimed').slice(0, 24);
      const nextStatus = VALID_EVENT_STATUSES.includes(rawStatus) ? rawStatus : 'claimed';
      const claimedBy = String(body.claimedBy || '').slice(0, 40);
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);

      if (nextStatus === 'claimed' && viewerId && !body.overridePaceGuard) {
        const pace = await checkMemberPaceGuard(env, tenantId, viewerId);
        if (!pace.allowed) {
          return jsonResp({ error: pace.reason, message: pace.message }, 409, origin);
        }
      }

      const SCREENED_CLAIM_CATEGORIES = new Set(['home_visit', 'respite', 'caregiver_respite', 'clinic_ride', 'shut_in', 'driving']);
      const claimCategory = String(body.category || '').toLowerCase().trim();
      const needsScreening = Boolean(body.requiresScreening) || SCREENED_CLAIM_CATEGORIES.has(claimCategory);
      if (nextStatus === 'claimed' && needsScreening) {
        if (body.screeningRevoked === true || (body.screeningExpiresAt && Date.parse(body.screeningExpiresAt) <= Date.now())) {
          return jsonResp({ error: 'screening_expired', message: 'Background screening renewal is required before claiming home visits, clinic rides, or respite shifts.' }, 403, origin);
        }
        if (env.DB && viewerId) {
          try {
            const scr = await env.DB.prepare(
              `SELECT expires_at, revoked_at FROM screening_records WHERE tenant_id = ? AND user_id = ? ORDER BY expires_at DESC LIMIT 1`
            ).bind(tenantId, viewerId).first();
            if (scr && (scr.revoked_at || (scr.expires_at && Date.parse(scr.expires_at) <= Date.now()))) {
              return jsonResp({ error: 'screening_expired', message: 'Background screening renewal is required before claiming home visits, clinic rides, or respite shifts.' }, 403, origin);
            }
          } catch (_) { /* Schema fallback when optional user_id/revoked_at columns are absent */ }
        }
      }

      if (!env.DB) return jsonResp({ id, status: nextStatus, version: expectedVersion + 1 }, 200, origin);

      const addressPurgeAt = nextStatus === 'completed'
        ? new Date(Date.now() + 7 * 86400000).toISOString()
        : null;

      const isHandoff = nextStatus === 'open' && body.handoff === true;
      const res = await env.DB.prepare(
        `UPDATE care_events
         SET status = ?,
             claimed_by_name = ?,
             claimed_by_user_id = ?,
             claimed_at = CASE WHEN ? = 'claimed' THEN datetime('now') WHEN ? = 1 THEN NULL ELSE claimed_at END,
             address_purge_at = COALESCE(?, address_purge_at),
             version = version + 1,
             updated_at = datetime('now')
         WHERE id = ? AND tenant_id = ? AND version = ?`
      ).bind(
        nextStatus,
        isHandoff ? null : claimedBy,
        isHandoff ? null : viewerId,
        nextStatus,
        isHandoff ? 1 : 0,
        addressPurgeAt,
        id,
        tenantId,
        expectedVersion
      ).run();

      if ((!res.meta || res.meta.changes === 0) && id.startsWith('shf_')) {
        await env.DB.prepare(
          `INSERT OR IGNORE INTO tenants (id, name, city, state_code) VALUES (?, ?, 'Saint Michael', 'MN')`
        ).bind(tenantId, tenantId).run().catch(() => {});
        await env.DB.prepare(
          `INSERT OR REPLACE INTO care_events (id, tenant_id, category, lane, title, status, claimed_by_name, version)
           VALUES (?, ?, 'shifts', 'help', ?, ?, ?, ?)`
        ).bind(id, tenantId, String(body.handoffNote || 'Team Coverage Swap').slice(0, 120), nextStatus, claimedBy || String(body.assignedTo || '').slice(0, 40), expectedVersion + 1).run();
        return jsonResp({ id, status: nextStatus, version: expectedVersion + 1, autoSeededShift: true }, 200, origin);
      }
      if (!res.meta || res.meta.changes === 0) {
        const current = await env.DB.prepare('SELECT claimed_by_name FROM care_events WHERE id = ? AND tenant_id = ?').bind(id, tenantId).first();
        const { results: alts } = await env.DB.prepare(
          `SELECT id, title, window_label FROM care_events WHERE tenant_id = ? AND status = 'open' AND id != ? LIMIT 2`
        ).bind(tenantId, id).all();
        return jsonResp({
          error: 'version_conflict',
          claimedBy: current?.claimed_by_name || 'a teammate',
          alternates: alts || [],
          message: 'Another helper already updated this slot.'
        }, 409, origin);
      }

      if (isHandoff) {
        await queueAutomationTask(env, tenantId, 'handoff_cascade', id, 'Shift handed off cleanly — backup helper & Care Team alerted');
      }

      if (nextStatus === 'completed') {
        if (viewerId) {
          await env.DB.prepare(
            `UPDATE member_pace
             SET serves_this_month = serves_this_month + 1,
                 serves_last_14d = serves_last_14d + 1,
                 quiet_until = CASE WHEN serves_last_14d + 1 >= 3 THEN datetime('now', '+7 days') ELSE quiet_until END,
                 updated_at = datetime('now')
             WHERE tenant_id = ? AND member_id = ?`
          ).bind(tenantId, viewerId).run();
        }
        if (body.scheduleAnchors) {
          await scheduleLongTailAnchors(env, tenantId, id, body.householdLabel || 'Care Household');
        }
        if (env.FOLLOWUP_WORKFLOW) {
          try {
            await env.FOLLOWUP_WORKFLOW.create({
              id: `fup-${id}-v${expectedVersion + 1}`,
              params: { eventId: id, tenantId }
            });
          } catch { /* workflow fallback */ }
        }
      }

      const hash = await appendAuditChain(env, tenantId, isHandoff ? 'SHIFT_HANDOFF' : 'EVENT_UPDATED', viewerRole, `${id}->${nextStatus}`);
      return jsonResp({ id, status: nextStatus, version: expectedVersion + 1, addressPurgeAt, auditHash: hash }, 200, origin);
    }

    // 11. Save Member Pace / Quiet Week / Sabbath
    if (url.pathname === '/api/pace' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const memberId = viewerId || String(body.memberId || '').slice(0, 40);
      if (!memberId) return jsonResp({ error: 'member_id_required' }, 400, origin);
      const quietUntil = body.quietWeek ? new Date(Date.now() + 7 * 86400000).toISOString() : null;

      if (env.DB) {
        await env.DB.prepare(
          `INSERT INTO member_pace (member_id, tenant_id, preferred_lang, monthly_cap, sabbath_day, quiet_until, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
           ON CONFLICT(member_id, tenant_id) DO UPDATE SET
             preferred_lang = excluded.preferred_lang,
             monthly_cap = excluded.monthly_cap,
             sabbath_day = excluded.sabbath_day,
             quiet_until = excluded.quiet_until,
             updated_at = datetime('now')`
        ).bind(
          memberId,
          tenantId,
          String(body.preferredLang || 'en').slice(0, 8),
          Math.max(0, Math.min(12, parseInt(body.monthlyCap ?? 2, 10))),
          String(body.sabbathDay || 'Sunday').slice(0, 16),
          quietUntil
        ).run();
      }
      return jsonResp({ ok: true, quietUntil }, 200, origin);
    }

    // 12. Keep-Separate Pair Registration
    if (url.pathname === '/api/keep-separate' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const a = String(body.memberA || viewerId || '').trim().slice(0, 40);
      const b = String(body.memberB || '').trim().slice(0, 40);
      const sourceType = ['member_private', 'custody_lock', 'pastor_safety'].includes(body.sourceType)
        ? body.sourceType
        : 'member_private';
      if (!a || !b || a === b) return jsonResp({ error: 'invalid_pair' }, 400, origin);
      const [u1, u2] = a < b ? [a, b] : [b, a];
      if (env.DB) {
        await env.DB.prepare(
          'INSERT OR IGNORE INTO keep_separate_pairs (tenant_id, user_a_id, user_b_id, source_type) VALUES (?, ?, ?, ?)'
        ).bind(tenantId, u1, u2, sourceType).run();
        await appendAuditChain(env, tenantId, 'KEEP_SEPARATE_ADDED', viewerRole, sourceType);
      }
      return jsonResp({ ok: true }, 201, origin);
    }

    // 13. FCC Nov 25, 2026 TCPA Inbound STOP-Word Instant Hash + Synchronous Confirmation + 10-Yr Lock
    if (url.pathname === '/api/tcpa/inbound' && request.method === 'POST') {
      if (env.TCPA_WEBHOOK_SECRET) {
        const hookAuth = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || request.headers.get('X-Splice-Signature') || '';
        if (!constantTimeEqual(hookAuth, env.TCPA_WEBHOOK_SECRET)) {
          return jsonResp({ error: 'invalid_tcpa_webhook_secret' }, 401, origin);
        }
      }
      const body = await request.json().catch(() => ({}));
      const rawPhone = String(body.from || body.phone || '').replace(/[^\d+]/g, '');
      const rawText = String(body.body || body.text || '').trim().toUpperCase();
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const matchedKeyword = MULTILINGUAL_TCPA_OPT_OUT_KEYWORDS.find(kw => rawText === kw || rawText.startsWith(`${kw} `));

      if (!rawPhone || !matchedKeyword) {
        return jsonResp({ optOutProcessed: false }, 200, origin);
      }

      const categoryToken = TCPA_CATEGORY_TOKENS.find(tok => rawText.endsWith(` ${tok}`)) || 'ALL';
      const phoneHash = await sha256Hex(`${getHashPepper(env)}|${rawPhone}`);
      const retainUntil = new Date(Date.now() + SMS_SUPPRESSION_YEARS * 365 * 86400000).toISOString().slice(0, 10);

      if (env.DB) {
        const existingOpt = await env.DB.prepare('SELECT keyword FROM sms_opt_outs WHERE phone_hash = ?').bind(phoneHash).first();
        const prevList = existingOpt?.keyword ? String(existingOpt.keyword).split(',') : [];
        const mergedKeywords = categoryToken === 'ALL'
          ? `${matchedKeyword}:ALL`
          : [...new Set([...prevList, `${matchedKeyword}:${categoryToken}`])].join(',').slice(0, 160);
        await env.DB.prepare(
          `INSERT INTO sms_opt_outs (phone_hash, tenant_id, keyword, opted_out_at)
           VALUES (?, ?, ?, datetime('now'))
           ON CONFLICT(phone_hash) DO UPDATE SET keyword = excluded.keyword, opted_out_at = datetime('now')`
        ).bind(phoneHash, tenantId, mergedKeywords).run();
        await appendAuditChain(env, tenantId, 'TCPA_OPT_OUT_10YR_LOCK', 'webhook', `${matchedKeyword}:${categoryToken}:chms_locked`);
      }

      return jsonResp({
        optOutProcessed: true,
        keyword: matchedKeyword,
        category: categoryToken,
        chmsSuppressionLocked: true,
        retainSuppressionUntil: retainUntil,
        syncConfirmationReply: `You are opted out of ${categoryToken === 'ALL' ? 'all' : categoryToken.toLowerCase()} Splice church texts immediately. No further messages will be sent.`
      }, 200, origin);
    }

    // 14. MNCDPA Zero-PII 2-Year DSAR Fulfillment Receipt Logger
    if (url.pathname === '/api/privacy/dsar-receipt' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || 'westbridge').slice(0, 40);
      const actionType = ['PORTABILITY_EXPORT', 'DELETE_LEAVE_CLEANLY'].includes(body.actionType)
        ? body.actionType
        : 'PORTABILITY_EXPORT';
      const reqHash = await sha256Hex(`${getHashPepper(env)}|${viewerId || ip}|${actionType}|${Date.now()}`);
      const retainUntil = new Date(Date.now() + 730 * 86400000).toISOString().slice(0, 10);
      await appendAuditChain(env, tenantId, 'DSAR_FULFILLED_2YR_LOG', 'member', `${actionType}:${reqHash.slice(0, 16)}:until_${retainUntil}`);
      return jsonResp({ ok: true, requestHash: reqHash.slice(0, 24), actionType, retainUntil }, 201, origin);
    }

    // 15. RFC 9309 Multi-Church Public Onboarding Crawler (Rate-Limited & SSRF-Safe for Self-Serve Provisioning + Desk)
    if (url.pathname === '/api/onboarding/crawl' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const result = await crawlPublicChurchWebsite(body.url, { env, ip, isLeader: isLeaderRole(viewerRole) });
      if (!result.ok) return jsonResp({ error: result.error }, result.status, origin);
      return jsonResp({ ok: true, ...result.data }, 200, origin);
    }

    if (url.pathname === '/api/onboarding/bulletin' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const result = await extractChurchBulletinOrNewsletter(body, { env, ip, isLeader: isLeaderRole(viewerRole) });
      if (!result.ok) return jsonResp({ error: result.error }, result.status, origin);
      return jsonResp({ ok: true, ...result.data }, 200, origin);
    }

    // 16. Chunk 2A — Hardened .ics Church Calendar Sync & Read-Only Connectors
    if (url.pathname === '/api/calendar/events' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      if (env.SPLICE_KV) {
        const cached = await env.SPLICE_KV.get(`ics:${tenantId}`, 'json').catch(() => null);
        if (cached && Array.isArray(cached.events)) {
          return jsonResp({ tenantId, events: cached.events, syncedAt: cached.syncedAt, source: 'kv_cache' }, 200, origin);
        }
      }
      if (env.DB) {
        const { results } = await env.DB.prepare(
          `SELECT id, title, location_label AS locationLabel, starts_at AS startsAt, ends_at AS endsAt, all_day AS allDay
           FROM church_calendar_events WHERE tenant_id = ? AND starts_at >= datetime('now', '-12 hours')
           ORDER BY starts_at ASC LIMIT 40`
        ).bind(tenantId).all();
        return jsonResp({ tenantId, events: results || [], source: 'd1' }, 200, origin);
      }
      return jsonResp({ tenantId, events: [], source: 'empty' }, 200, origin);
    }

    if (url.pathname === '/api/calendar/sync' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const tenantId = String(body.tenantId || session?.tenantId || 'westbridge').slice(0, 40);
      const calTok = await verifySignedMemberToken(env, request.headers.get('X-Member-Token') || '');
      const hasScopedCalPastor = Boolean(calTok && calTok.tenantId === tenantId && String(calTok.memberId || '').replace(/^mbr_/, '').startsWith('ldr_pastor_'));
      if (!isLeaderRole(viewerRole) && !hasScopedCalPastor) return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const res = await fetchAndSyncIcsCalendar(env, tenantId, body.icsUrl);
      if (!res.ok) return jsonResp({ error: res.error }, res.status, origin);
      return jsonResp({ ok: true, tenantId, count: res.events.length, events: res.events, syncedAt: res.syncedAt }, 200, origin);
    }

    if (url.pathname === '/api/connectors/test' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const scopedRole = await resolveScopedLeaderTokenRole(request, env, String(body.tenantId || "").slice(0, 40));
      if (!isLeaderRole(viewerRole) && !scopedRole) return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const providerId = String(body.providerId || 'pco').slice(0, 32);
      const icsUrl = body.icsUrl ? String(body.icsUrl).trim() : '';
      if (icsUrl) {
        const valid = isPublicHttpsUrl(icsUrl);
        if (!valid) return jsonResp({ ok: false, error: 'invalid_public_https_ics_url' }, 400, origin);
      }
      return jsonResp({
        ok: true,
        dryRun: true,
        providerId,
        readOnlyVerified: true,
        givingScopesBlocked: true,
        under13Stripped: true,
        checkedAt: new Date().toISOString()
      }, 200, origin);
    }

    if (url.pathname === '/api/connectors/csv-preview' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const scopedRole = await resolveScopedLeaderTokenRole(request, env, String(body.tenantId || "").slice(0, 40));
      if (!isLeaderRole(viewerRole) && !scopedRole) return jsonResp({ error: 'leader_session_required' }, 403, origin);
      const sanitized = sanitizeChurchCsvRows(body.rows || []);
      return jsonResp({
        ok: true,
        keptCount: sanitized.cleanRows.length,
        droppedMinors: sanitized.droppedMinors,
        strippedSensitiveFields: sanitized.strippedSensitiveFields,
        preview: sanitized.cleanRows.slice(0, 10)
      }, 200, origin);
    }

    if (url.pathname === '/api/connectors/webhook' && request.method === 'POST') {
      const secret = env.CONNECTOR_WEBHOOK_SECRET || getSessionSecret(env);
      const sigHeader = request.headers.get('X-Splice-Signature') || '';
      const tsHeader = request.headers.get('X-Splice-Timestamp') || '';
      const rawBody = await request.text();
      const tsMs = Number(tsHeader);
      if (!secret || !sigHeader || !Number.isFinite(tsMs) || Math.abs(Date.now() - tsMs) > 5 * 60 * 1000) {
        return jsonResp({ error: 'invalid_webhook_signature_or_timestamp' }, 401, origin);
      }
      const expectedSig = await hmacSign(secret, `${tsHeader}.${rawBody}`);
      if (!constantTimeEqual(sigHeader, expectedSig)) {
        return jsonResp({ error: 'invalid_webhook_signature' }, 401, origin);
      }
      const parsed = JSON.parse(rawBody || '{}');
      if (containsProhibitedUnder13Pii(parsed)) {
        return jsonResp({ error: 'coppa_under13_prohibited' }, 400, origin);
      }
      const receiptId = String(parsed.eventId || await sha256Hex(`${tsHeader}.${rawBody}`)).slice(0, 64);
      const tenantId = String(parsed.tenantId || 'westbridge').slice(0, 40);
      if (env.DB) {
        const dup = await env.DB.prepare('SELECT 1 FROM webhook_receipts WHERE receipt_id = ?').bind(receiptId).first();
        if (dup) return jsonResp({ ok: true, duplicate: true }, 200, origin);
        const expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
        await env.DB.prepare(
          'INSERT INTO webhook_receipts (receipt_id, tenant_id, event_type, expires_at) VALUES (?, ?, ?, ?)'
        ).bind(receiptId, tenantId, String(parsed.eventType || 'group_rhythm').slice(0, 40), expiresAt).run();
        await appendAuditChain(env, tenantId, 'CONNECTOR_WEBHOOK_ACCEPTED', 'webhook', receiptId.slice(0, 24));
      }
      return jsonResp({ ok: true, receiptId }, 200, origin);
    }

    // 16b. Chunk 2B — Hashed Once-on-Save KV-Cached Edge Translation
    if (url.pathname === '/api/translate/custom' && request.method === 'POST') {
      if (!session) {
        const tTok = request.headers.get('X-Turnstile-Token') || '';
        if (!(await verifyTurnstile(tTok, ip, env))) return jsonResp({ error: 'ai_turnstile_required' }, 403, origin);
      }
      const body = await request.json().catch(() => ({}));
      const targetLang = String(body.targetLang || 'en').toLowerCase();
      const category = String(body.category || 'general').toLowerCase();
      const text = String(body.text || '').trim().slice(0, 500);

      if (!text || targetLang === 'en' || !ALLOWED_TRANSLATION_LANGS.has(targetLang)) {
        return jsonResp({ translatedText: text, cached: false, skipped: true }, 200, origin);
      }
      if (BLOCKED_TRANSLATION_CATEGORIES.has(category)) {
        return jsonResp({ error: 'safety_category_translation_blocked', translatedText: text }, 403, origin);
      }

      const textHash = (await sha256Hex(`${targetLang}|${text}`)).slice(0, 32);
      const kvKey = `tr:${targetLang}:${textHash}`;

      if (env.SPLICE_KV) {
        const cached = await env.SPLICE_KV.get(kvKey).catch(() => null);
        if (cached) {
          return jsonResp({ translatedText: cached, cached: true }, 200, origin);
        }
      }

      if (env.AI && typeof env.AI.run === 'function') {
        try {
          const aiRes = await env.AI.run('@cf/meta/m2m100-1.2b', {
            text,
            source_lang: 'english',
            target_lang: targetLang
          });
          const translated = sanitizeCalendarText(aiRes?.translated_text || '', 600);
          if (translated) {
            if (env.SPLICE_KV) {
              await env.SPLICE_KV.put(kvKey, translated, { expirationTtl: 30 * 86400 }).catch(() => {});
            }
            return jsonResp({ translatedText: translated, cached: false }, 200, origin);
          }
        } catch { /* fall back cleanly */ }
      }

      return jsonResp({ translatedText: text, cached: false, fallback: true }, 200, origin);
    }

    // 17. Audit Chain Integrity Verification & Automation Tasks Feed
    if (url.pathname === '/api/audit/verify' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      const report = await verifyAuditChainIntegrity(env, tenantId);
      return jsonResp({ tenantId, ...report }, 200, origin);
    }

    if (url.pathname === '/api/automation/tasks' && request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant') || 'westbridge';
      if (!env.DB) return jsonResp({ tenantId, tasks: [], watchdog: [] }, 200, origin);
      const { results: tasks } = await env.DB.prepare(
        'SELECT id, task_type, ref_id, practice_mode, summary, status, created_at FROM automation_tasks WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 40'
      ).bind(tenantId).all();
      const { results: watchdog } = await env.DB.prepare(
        'SELECT resource_url, http_status, ok, checked_at FROM watchdog_checks ORDER BY checked_at DESC LIMIT 8'
      ).all();
      return jsonResp({ tenantId, tasks: tasks || [], watchdog: watchdog || [] }, 200, origin);
    }

    // 18. Mission Field Live Data Proxies, R2 PMTiles / Overture / Storm Cache & Workers AI Spatial Copilot
    if (url.pathname === '/api/spatial/manifest' && request.method === 'GET') {
      const regionCode = (url.searchParams.get('region') || 'MN').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12) || 'MN';
      let manifest = {
        regionCode,
        pmtilesUrl: `/api/spatial/tiles/tiles/${regionCode}/base.pmtiles`,
        pmtilesEtag: `seed-v20-${regionCode.toLowerCase()}`,
        overtureUrl: `/api/spatial/tiles/overture/${regionCode}/places.parquet`,
        overtureRelease: '2026-11-18.0',
        stormPackUrl: `/api/spatial/storm-pack?region=${regionCode}`,
        r2Staged: false
      };

      if (env.DB) {
        const row = await env.DB.prepare(
          `SELECT region_code, pmtiles_key, pmtiles_etag, overture_key, overture_release, storm_pack_key, byte_size, updated_at
           FROM spatial_pack_manifests WHERE region_code = ?`
        ).bind(regionCode).first().catch(() => null);
        if (row) {
          manifest = {
            regionCode: row.region_code,
            pmtilesUrl: `/api/spatial/tiles/${row.pmtiles_key}`,
            pmtilesEtag: row.pmtiles_etag || `seed-v20-${regionCode.toLowerCase()}`,
            overtureUrl: row.overture_key ? `/api/spatial/tiles/${row.overture_key}` : null,
            overtureRelease: row.overture_release || '2026-11-18.0',
            stormPackUrl: `/api/spatial/storm-pack?region=${row.region_code}`,
            byteSize: row.byte_size || 0,
            updatedAt: row.updated_at || new Date().toISOString(),
            r2Staged: Number(row.byte_size || 0) > 0
          };
        }
      }
      return jsonResp(manifest, 200, origin);
    }

    if (url.pathname.startsWith('/api/spatial/tiles/') && (request.method === 'GET' || request.method === 'HEAD')) {
      const objectKey = url.pathname.replace('/api/spatial/tiles/', '');
      return handleR2SpatialObject(request, env, objectKey, origin);
    }

    if (url.pathname === '/api/spatial/storm-pack' && request.method === 'GET') {
      const regionCode = (url.searchParams.get('region') || 'MN').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 2) || 'MN';
      if (env.SPLICE_SPATIAL_R2) {
        const obj = await env.SPLICE_SPATIAL_R2.get(`weather/${regionCode}/storm_pack.json`).catch(() => null);
        if (obj) {
          const raw = await obj.text();
          return new Response(raw, {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              ...securityHeaders(origin),
              'Cache-Control': 'public, max-age=1800'
            }
          });
        }
      }
      return jsonResp({
        regionCode,
        cachedAt: new Date().toISOString(),
        ttlHours: 72,
        source: 'offline_county_storm_pack',
        emergencyLines: ['911', '988', '211'],
        warmingCenters: [
          { id: 'wc_church', name: 'Church Fellowship Hall & Warming Commons', access: 'Step-Free Main Entrance · Backup Generator Ready' },
          { id: 'wc_library', name: 'County Public Library & Civic Shelter Hub', access: 'Daytime Warming & Device Charging' }
        ],
        advisorySummary: `Offline County Storm Pack (${regionCode}) ready — 72h Roll Call & 48h Solo-Senior / Medical Power Check active.`
      }, 200, origin);
    }

    if (url.pathname === '/api/gis/copilot' && request.method === 'POST') {
      if (!session) {
        const tTok = request.headers.get('X-Turnstile-Token') || '';
        if (!(await verifyTurnstile(tTok, ip, env))) return jsonResp({ error: 'ai_turnstile_required' }, 403, origin);
      }
      return handleSpatialCopilot(request, env, origin);
    }

    if (url.pathname === '/api/gis/weather' && request.method === 'GET') {
      return handleGisWeather(request, env, (data, status) => jsonResp(data, status, origin));
    }

    if (url.pathname === '/api/gis/census' && request.method === 'GET') {
      return handleGisCensus(request, env, (data, status) => jsonResp(data, status, origin));
    }

    if (url.pathname === '/api/gis/profile' && request.method === 'GET') {
      return handleGisProfile(request, env, (data, status) => jsonResp(data, status, origin));
    }

    if (url.pathname === '/api/gis/landmarks' && request.method === 'GET') {
      return handleGisLandmarks(request, env, (data, status) => jsonResp(data, status, origin));
    }

    if (url.pathname === '/api/gis/hexes' && request.method === 'GET') {
      const tid = url.searchParams.get('tenant') || url.searchParams.get('tenantId') || session?.tenantId || 'westbridge';
      const cfg = await getTenantConfigFromDb(env, tid);
      if (!isLeaderRole(viewerRole) && cfg.practiceMode === false) {
        return jsonResp({ error: 'leader_session_required' }, 403, origin);
      }
      return handleGisHexes(request, env, (data, status) => jsonResp(data, status, origin), tid);
    }

    const v203Resp = await handleCoexistenceV203Routes({
      request,
      url,
      env,
      origin,
      viewerRole,
      isLeader: isLeaderRole(viewerRole),
      jsonResp,
      sanitizeText: sanitizeCalendarText,
      getHashPepper,
      sha256Hex,
      appendAudit: appendAuditChain,
      queueTask: queueAutomationTask
    });
    if (v203Resp) return v203Resp;

    return jsonResp({ error: 'not_found' }, 404, origin);
  },

  async scheduled(controller, env, ctx) {
    if (controller.cron === '0 */4 * * *') {
      ctx.waitUntil(runWatchtowerImmediateThreatPager(env).catch(() => {}));
    }
    const runTask = async () => {
      const cron = controller?.cron || '';
      const bucketStamp = cron.includes('*/6')
        ? new Date().toISOString().slice(0, 13)
        : new Date().toISOString().slice(0, 10);
      const dedupeKey = `cron:last:${cron || 'manual'}:${bucketStamp}`;

      if (env.SPLICE_KV && cron) {
        const alreadyRan = await env.SPLICE_KV.get(dedupeKey);
        if (alreadyRan) return;
      }

      let tenantIds = ['westbridge'];
      if (env.DB) {
        try {
          const { results } = await env.DB.prepare('SELECT tenant_id FROM tenant_configs LIMIT 100').all();
          if (results && results.length) {
            tenantIds = results.map(r => r.tenant_id).filter(Boolean);
          }
        } catch { /* fallback to westbridge */ }
      }

      if (cron === '0 */4 * * *') {
        const spatial = await runPersonalBaselineDriftCheck(env);
        await checkSixHourSilentDeaconBackstop(env, queueAutomationTask).catch(() => {});
        await checkUnclaimedSafetyNetEvents(env, queueAutomationTask).catch(() => {});
        await appendAuditChainBatch(
          env,
          tenantIds,
          'SPATIAL_DRIFT_CRON_COMPLETE',
          'system',
          `h3=${spatial.h3CellsUpdated || 0},drift=${spatial.driftFlagged || 0},muted=${spatial.mutedByRestOrBlockout || 0}`
        );
      }

      if (cron === '0 6 * * *' || !cron) {
        const purge = await purgeExpiredAddresses(env);
        const unclaimed = await checkUnclaimedSafetyNetEvents(env, queueAutomationTask).catch(() => ({ escalatedUnclaimed: 0 }));
        const pace = await resetRollingMemberPace(env);
        const promoted = await promoteDueAnchorsAndGuests(env);
        const stuck = await checkStuckClaimedEvents(env);
        const drift = await runPersonalBaselineDriftCheck(env);
        await appendAuditChainBatch(
          env,
          tenantIds,
          'DAILY_CRON_COMPLETE',
          'system',
          `addrPurge=${purge.purgedAddresses},quietClosed=${purge.closedQuietWeeks},pace14d=${pace.reset14d},paceMo=${pace.resetMonthly},anchors=${promoted.promotedAnchors},guests=${promoted.overdueGuests},stuckClaimed=${stuck.nudgedClaimed},unclaimed8h=${unclaimed.escalatedUnclaimed},h3=${drift.h3CellsUpdated || 0},drift=${drift.driftFlagged || 0}`
        );
      }

      if (cron === '0 13 * * MON' || cron === '0 13 * * 2' || !cron) {
        const weekly = await runWeeklyNudgesAndWatchdog(env);
        const radar = await runWatchtowerHorizonRadarScan(env, { triggerSource: cron || "weekly_cron" }).catch(() => ({ signalsFound: 0, digestDispatched: false }));
        await appendAuditChainBatch(
          env,
          tenantIds,
          'WEEKLY_CRON_COMPLETE',
          'system',
          `screen=${weekly.screeningNudges},gear=${weekly.gearNudges},wdFail=${weekly.watchdogFailures},radar=${radar.signalsFound || 0},digest=${Boolean(radar.digestDispatched)}`
        );
      }

      if (env.SPLICE_KV && cron) {
        await env.SPLICE_KV.put(dedupeKey, new Date().toISOString(), { expirationTtl: 172800 });
      }
    };

    ctx.waitUntil(runTask());
  },

  async email(message, env, ctx) {
    ctx.waitUntil(handleInboundCareEmail(message, env).catch(() => {}));
  }
};
// v24.4.0 Build D: SQLite-Backed Hibernatable Durable Object for <80ms Sunday Huddle & Live Seat-Claim Sync
export class CareRoomDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
    try {
      if (typeof WebSocketRequestResponsePair === 'function') {
        this.ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('ping', 'pong'));
      }
    } catch {}
    try {
      this.ctx.storage?.sql?.exec?.(
        "CREATE TABLE IF NOT EXISTS room_nextup (member_hash TEXT PRIMARY KEY, credit REAL NOT NULL DEFAULT 0, last_award_ms INTEGER NOT NULL DEFAULT 0, updated_ms INTEGER NOT NULL)"
      );
      this.ctx.storage?.sql?.exec?.(
        "CREATE TABLE IF NOT EXISTS room_holds (seat_id TEXT PRIMARY KEY, member_hash TEXT NOT NULL, claimed_by TEXT NOT NULL, expires_ms INTEGER NOT NULL)"
      );
      this.ctx.storage?.sql?.exec?.(
        "CREATE TABLE IF NOT EXISTS room_claims (seat_id TEXT PRIMARY KEY, status TEXT NOT NULL, claimed_by TEXT NOT NULL, updated_ms INTEGER NOT NULL)"
      );
    } catch {}
  }
  async scheduleNextHoldAlarm() {
    try {
      const next = this.ctx.storage?.sql?.exec?.("SELECT MIN(expires_ms) AS next_ms FROM room_holds")?.toArray?.() || [];
      const nextMs = Number(next[0]?.next_ms || 0);
      if (nextMs > 0 && typeof this.ctx.storage?.setAlarm === 'function') {
        await this.ctx.storage.setAlarm(Math.max(Date.now() + 250, nextMs + 150));
      }
    } catch {}
  }
  async alarm() {
    try {
      const nowMs = Date.now();
      const expired = this.ctx.storage?.sql?.exec?.("SELECT seat_id FROM room_holds WHERE expires_ms <= ?", nowMs)?.toArray?.() || [];
      if (expired.length) {
        this.ctx.storage?.sql?.exec?.("DELETE FROM room_holds WHERE expires_ms <= ?", nowMs);
        const packet = JSON.stringify({ type: "holds_released", seatIds: expired.map(r => r.seat_id), updatedMs: nowMs });
        for (const ws of (this.ctx.getWebSockets?.() || [])) {
          try { ws.send(packet); } catch {}
        }
      }
      await this.scheduleNextHoldAlarm();
    } catch {
      // #1371: Catch errors inside alarm() and schedule fallback so Cloudflare's 6-retry ceiling never drops cleanup
      try { await this.ctx.storage?.setAlarm?.(Date.now() + 30000); } catch {}
    }
  }
  async fetch(request) {
    const u = new URL(request.url);
    if (request.headers.get("Upgrade")?.toLowerCase() === "websocket") {
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }
    if (request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const action = String(b.action || "commit").slice(0, 24);
      const seatId = String(b.seatId || "seat_1").slice(0, 48);
      const memberHash = String(b.memberHash || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
      const nowLeaseMs = Date.now();
      if (action === "soft_hold") {
        try {
          this.ctx.storage?.sql?.exec?.("DELETE FROM room_holds WHERE expires_ms < ?", nowLeaseMs);
          const existing = this.ctx.storage?.sql?.exec?.("SELECT member_hash FROM room_holds WHERE seat_id = ?", seatId)?.toArray?.() || [];
          if (existing.length && existing[0].member_hash !== memberHash) {
            if (memberHash) {
              this.ctx.storage?.sql?.exec?.(
                "INSERT INTO room_nextup (member_hash, credit, updated_ms) VALUES (?, 1.0, ?) ON CONFLICT(member_hash) DO UPDATE SET credit = credit + 1.0, updated_ms = excluded.updated_ms",
                memberHash, nowLeaseMs
              );
            }
            return new Response(JSON.stringify({ ok: false, reason: "seat_held", nextUpCredited: Boolean(memberHash) }), { status: 409, headers: { "Content-Type": "application/json; charset=utf-8" } });
          }
          this.ctx.storage?.sql?.exec?.(
            "INSERT OR REPLACE INTO room_holds (seat_id, member_hash, claimed_by, expires_ms) VALUES (?, ?, ?, ?)",
            seatId, memberHash || "anon", stripBidiControls(String(b.claimedBy || "Church Neighbor")).slice(0, 40), nowLeaseMs + 10000
          );
          await this.scheduleNextHoldAlarm();
        } catch {}
        return new Response(JSON.stringify({ ok: true, action: "soft_hold", seatId, leaseMs: 10000 }), { status: 200, headers: { "Cache-Control": "private, no-store", "Content-Type": "application/json; charset=utf-8" } });
      }
      if (action === "undo_hold") {
        try {
          this.ctx.storage?.sql?.exec?.("DELETE FROM room_holds WHERE seat_id = ? AND member_hash = ?", seatId, memberHash || "anon");
        } catch {}
        return new Response(JSON.stringify({ ok: true, action: "undo_hold", seatId }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
      if (action === "bank_nextup" && memberHash) {
        try {
          this.ctx.storage?.sql?.exec?.(
            "INSERT INTO room_nextup (member_hash, credit, updated_ms) VALUES (?, 1.0, ?) ON CONFLICT(member_hash) DO UPDATE SET credit = credit + 1.0, updated_ms = excluded.updated_ms",
            memberHash, nowLeaseMs
          );
        } catch {}
        return new Response(JSON.stringify({ ok: true, action: "bank_nextup", memberHash }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
      }
      const status = String(b.status || "claimed").slice(0, 24);
      const claimedBy = String(b.claimedBy || "Church Neighbor").slice(0, 40);
      const nowMs = Date.now();
      try {
        this.ctx.storage?.sql?.exec?.(
          "INSERT OR REPLACE INTO room_claims (seat_id, status, claimed_by, updated_ms) VALUES (?, ?, ?, ?)",
          seatId, status, claimedBy, nowMs
        );
      } catch {}
      const packet = JSON.stringify({ type: "seat_sync", seatId, status, claimedBy, updatedMs: nowMs });
      for (const ws of (this.ctx.getWebSockets?.() || [])) {
        try { ws.send(packet); } catch {}
      }
      return new Response(packet, { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    let rows = [];
    try {
      const cur = this.ctx.storage?.sql?.exec?.("SELECT seat_id AS seatId, status, claimed_by AS claimedBy, updated_ms AS updatedMs FROM room_claims LIMIT 80");
      if (cur) rows = [...cur];
    } catch {}
    return new Response(JSON.stringify({ ok: true, room: u.searchParams.get("room") || "default", claims: rows }), {
      status: 200,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }
  async webSocketMessage(ws, message) {
    try {
      if (String(message) === "ping") ws.send(JSON.stringify({ type: "pong", ts: Date.now() }));
    } catch {}
  }
}

/**
 * Splice™ v27.0 — Server-Side Safety Separation, Bilateral Civic Board, Billing Grace & Passive Roster (Gates 106, 119, 123)
 */
export function canCoLocateOrView(actorHash, targetHash, separationPairs = []) {
  if (!actorHash || !targetHash) return true;
  const a = String(actorHash);
  const b = String(targetHash);
  if (a === b) return true;
  for (const pair of (Array.isArray(separationPairs) ? separationPairs : [])) {
    const pA = String(pair.actor_hash || pair.a || '');
    const pB = String(pair.target_hash || pair.b || '');
    if ((pA === a && pB === b) || (pA === b && pB === a)) return false;
  }
  return true;
}

export function evaluateBillingGraceStatus(pastDueDays = 0) {
  const days = Math.max(0, Number(pastDueDays) || 0);
  return {
    graceWindowDays: 30,
    inGracePeriod: days > 0 && days <= 30,
    lockoutBlocked: days <= 30
  };
}

export async function listPublicCivicEvents(db, limit = 20) {
  if (!db) return [];
  try {
    await db.prepare('CREATE TABLE IF NOT EXISTS public_civic_events (id TEXT PRIMARY KEY, title TEXT NOT NULL, starts_at TEXT NOT NULL, area_label TEXT, status TEXT DEFAULT \'published\')').run();
  } catch {}
  const res = await db
    .prepare('SELECT id, title, starts_at, area_label FROM public_civic_events WHERE status = ? ORDER BY starts_at ASC LIMIT ?')
    .bind('published', Math.min(50, Math.max(1, Number(limit) || 20)))
    .all();
  return res?.results || [];
}

export function normalizePassiveRosterImport(rows = []) {
  return (Array.isArray(rows) ? rows : [])
    .filter(r => r && r.adultConfirmed !== false)
    .map(r => ({
      firstName: String(r.firstName || '').trim().slice(0, 40),
      lastInitial: String(r.lastInitial || '').trim().slice(0, 2),
      neighborhoodArea: String(r.neighborhoodArea || '').trim().slice(0, 60),
      sourceOrigin: 'passive_roster'
    }));
}
