/**
 * Splice™ v24.1.0 — Locked W3C Trusted Types Policy + ServiceWorker / Worker ScriptURL Converter
 * Blocks dynamic HTML/eval sinks while permitting same-origin modules & blob: map workers cleanly.
 */
let _cachedPolicy = null;

function validateAllowedScriptUrl(raw) {
  const u = String(raw || '').trim();
  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : 'https://www.splicetogether.com';
  if (u.startsWith('blob:') || u.startsWith('/') || u.startsWith(origin + '/')) return u;
  if (u.startsWith('https://challenges.cloudflare.com/') || u.startsWith('https://unpkg.com/')) return u;
  throw new TypeError('Blocked untrusted script URL: ' + u.slice(0, 64));
}

export function initSpliceTrustedTypesPolicy() {
  if (typeof window === 'undefined' || !window.trustedTypes || typeof window.trustedTypes.createPolicy !== 'function') {
    return null;
  }
  const spec = {
    createHTML: () => { throw new TypeError('Splice forbids dynamic HTML string sinks.'); },
    createScript: () => { throw new TypeError('Splice forbids dynamic script evaluation.'); },
    createScriptURL: validateAllowedScriptUrl
  };
  try {
    if (!window.__spliceTrustedPolicy) {
      window.__spliceTrustedPolicy = window.trustedTypes.createPolicy('splice-policy', spec);
    }
    _cachedPolicy = window.__spliceTrustedPolicy;
  } catch { /* already registered */ }
  try {
    if (!window.trustedTypes.defaultPolicy) {
      window.trustedTypes.createPolicy('default', spec);
    }
  } catch { /* default policy already active */ }
  return _cachedPolicy;
}

export function toTrustedScriptUrl(rawUrl) {
  const clean = validateAllowedScriptUrl(rawUrl);
  const pol = _cachedPolicy || initSpliceTrustedTypesPolicy();
  return pol && typeof pol.createScriptURL === 'function' ? pol.createScriptURL(clean) : clean;
}