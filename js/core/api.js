/**
 * Splice™ v20.1 — Edge API Client, Rural Timeout Guard & Friendly Plain-English Error Mapper
 * Guarantees raw backend error codes never leak into member-facing toasts.
 */

const isProdSubdomain = typeof window !== 'undefined' &&
  /(^|\.)splicetogether\.com$/i.test(window.location.hostname) &&
  window.location.hostname.toLowerCase() !== 'splicetogether.com';

export const API_BASE = isProdSubdomain ? '' : 'https://splice-care-api.splicetogether.com';

export const FRIENDLY_API_MESSAGES = Object.freeze({
  version_conflict: 'Good news — another neighbor just covered that spot a moment ago!',
  already_claimed: 'Good news — another neighbor just stepped in to cover that spot!',
  turnstile_failed: 'Please complete the quick human check just above the button before sending.',
  rate_limited: 'Moving a little fast — pause a few seconds and try again.',
  quiet_week_active: 'Your Quiet Week rest shield is active right now. Turn it off anytime in My Care if you want to jump in.',
  sabbath_protected: 'Today is your protected weekly rest day. Thank you for honoring a healthy pace.',
  monthly_cap_reached: 'You have already reached your monthly serving pace goal — thank you for your steady care!',
  triage_hold: 'Our Care Team received your request and will reach out personally to walk alongside you.',
  under_13_blocked: 'Splice accounts and forms are strictly for adults 18+ (or parents submitting for their household).',
  cross_tenant_forbidden: 'Your current sign-in belongs to a different church porch. Please sign in to this church first.',
  csrf_blocked: 'Please refresh the page once and try again.',
  unauthorized: 'Please verify your church invite code or leader sign-in to complete that step.',
  timeout: 'Weak cell signal detected — saved safely on your device until connection steadies.',
  network_error: 'Working offline — saved safely on your device and ready to sync once signal returns.'
});

export function friendlyApiError(resOrCode, fallback = 'We saved your progress locally—please try again when your signal steadies.') {
  if (!resOrCode) return fallback;
  const code = typeof resOrCode === 'string'
    ? resOrCode
    : (resOrCode?.data?.error || resOrCode?.data?.code || resOrCode?.error || '');
  const cleanKey = String(code || '').trim().toLowerCase();
  if (cleanKey && FRIENDLY_API_MESSAGES[cleanKey]) {
    return FRIENDLY_API_MESSAGES[cleanKey];
  }
  if (typeof resOrCode === 'object') {
    if (resOrCode.status === 409) return FRIENDLY_API_MESSAGES.version_conflict;
    if (resOrCode.status === 429) return FRIENDLY_API_MESSAGES.rate_limited;
    if (resOrCode.status === 401 || resOrCode.status === 403) return FRIENDLY_API_MESSAGES.unauthorized;
    if (resOrCode.status === 0) return FRIENDLY_API_MESSAGES.network_error;
  }
  return fallback;
}

function readStoredMemberToken() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const sTok = sessionStorage.getItem('splice_member_token');
      if (sTok) return sTok;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem('splice_member_token') || '';
    }
  } catch { /* ignore private mode */ }
  return '';
}

async function requestJson(path, { method = 'GET', body = null, headers = {}, timeoutMs = 10000 } = {}) {
  const url = `${API_BASE}${path}`;
  const reqHeaders = { Accept: 'application/json', ...headers };
  if (body !== null) reqHeaders['Content-Type'] = 'application/json';

  const memberToken = readStoredMemberToken();
  if (memberToken && !reqHeaders['X-Member-Token']) {
    reqHeaders['X-Member-Token'] = memberToken;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller
    ? setTimeout(() => controller.abort(), Math.max(2000, Number(timeoutMs) || 10000))
    : null;

  try {
    const resp = await fetch(url, {
      method,
      headers: reqHeaders,
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
      body: body !== null ? JSON.stringify(body) : undefined
    });
    const text = await resp.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    const result = { ok: resp.ok, status: resp.status, data };
    if (!resp.ok) {
      result.friendlyMessage = friendlyApiError(result);
    }
    return result;
  } catch (err) {
    const errCode = err?.name === 'AbortError' ? 'timeout' : (err?.message || 'network_error');
    return {
      ok: false,
      status: 0,
      error: errCode,
      data: null,
      friendlyMessage: friendlyApiError(errCode)
    };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function apiHealth() {
  return requestJson('/api/health');
}

export function apiRollcallStats(tenantId) {
  return requestJson(`/api/rollcall?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiGetConfig(tenantId) {
  return requestJson(`/api/config?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiSaveConfig(tenantId, config) {
  return requestJson('/api/config', {
    method: 'POST',
    body: { tenantId, config }
  });
}

export function apiGetCarePage(shareToken) {
  return requestJson(`/api/care-pages/${encodeURIComponent(shareToken)}`);
}

export function apiSubmitGuestRelay(payload) {
  return requestJson('/api/guest-relay', { method: 'POST', body: payload });
}

export function apiSubmitGuestRelayWithTurnstile(payload, turnstileToken = '') {
  return requestJson('/api/guest-relay', {
    method: 'POST',
    body: payload,
    headers: turnstileToken ? { 'X-Turnstile-Token': turnstileToken } : {}
  });
}

export function apiUpdateEvent(payload) {
  return requestJson('/api/events', { method: 'POST', body: payload });
}

export function apiVerifyAuditChain(tenantId) {
  return requestJson(`/api/audit/verify?tenant=${encodeURIComponent(tenantId)}`);
}

export function apiFetchCivicLandmarks(zipOrRegion = '55376', stateCode = 'MN') {
  return requestJson(`/api/gis/landmarks?zip=${encodeURIComponent(zipOrRegion)}&state=${encodeURIComponent(stateCode)}`);
}

export function apiRequestInviteCode(payload) {
  return requestJson('/api/auth/invite-request', { method: 'POST', body: payload });
}

export function apiVerifyInviteCode(payload) {
  return requestJson('/api/auth/invite-verify', { method: 'POST', body: payload });
}

export function apiSubmitPartnerPing(token, payload) {
  return requestJson('/api/partners/ping', {
    method: 'POST',
    body: { token, ...payload }
  });
}

export function apiFetchSanctuaryCaptions(tenantId, lang = 'en') {
  return requestJson(`/api/sanctuary/captions?tenant=${encodeURIComponent(tenantId)}&lang=${encodeURIComponent(lang)}`, {
    timeoutMs: 5000
  });
}

export function apiPushSanctuaryAudioChunk(payload) {
  return requestJson('/api/sanctuary/caption-chunk', {
    method: 'POST',
    body: payload,
    timeoutMs: 12000
  });
}

export function apiFetchPastorHeroPulse(tenantId) {
  return requestJson(`/api/pulse/monthly?tenant=${encodeURIComponent(tenantId)}`);
}