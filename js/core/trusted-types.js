/**
 * Splice™ v24.0.3 — Locked W3C Trusted Types Policy (MapLibre Worker & Same-Origin Safe)
 * Blocks arbitrary string-to-script sinks while permitting same-origin modules & blob: map workers.
 */
export function initSpliceTrustedTypesPolicy() {
  if (typeof window === "undefined" || !window.trustedTypes || typeof window.trustedTypes.createPolicy !== "function") {
    return null;
  }
  try {
    if (window.__spliceTrustedPolicy) return window.__spliceTrustedPolicy;
    const allowUrl = raw => {
      const u = String(raw || "").trim();
      if (u.startsWith("blob:") || u.startsWith("/") || u.startsWith(window.location.origin + "/")) return u;
      if (u.startsWith("https://challenges.cloudflare.com/") || u.startsWith("https://unpkg.com/")) return u;
      throw new TypeError("Blocked untrusted script URL: " + u.slice(0, 64));
    };
    window.__spliceTrustedPolicy = window.trustedTypes.createPolicy("splice-policy", {
      createHTML: () => { throw new TypeError("Splice forbids dynamic HTML string sinks."); },
      createScript: () => { throw new TypeError("Splice forbids dynamic script evaluation."); },
      createScriptURL: allowUrl
    });
    return window.__spliceTrustedPolicy;
  } catch {
    return null;
  }
}
