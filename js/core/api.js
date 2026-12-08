const isProdSubdomain = typeof window !== 'undefined' &&
  /(^|\.)splicetogether\.com$/i.test(window.location.hostname) &&
  window.location.hostname.toLowerCase() !== 'splicetogether.com';

export const API_BASE = isProdSubdomain ? '' : 'https://splice-care-api.splicetogether.com';

async function requestJson(path, { method = 'GET', body = null, headers = {} } = {}) {
  const url = `${API_BASE}${path}`;
  const reqHeaders = { Accept: 'application/json', ...headers };
  if (body !== null) reqHeaders['Content-Type'] = 'application/json';

  try {
    const resp = await fetch(url, {
      method,
      headers: reqHeaders,
      credentials: 'same-origin',
      cache: 'no-store',
      body: body !== null ? JSON.stringify(body) : undefined
    });
    const text = await resp.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    return { ok: resp.ok, status: resp.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || 'network_error', data: null };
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