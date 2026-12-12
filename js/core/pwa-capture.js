/**
 * Splice™ v20.4.0 — Synchronous <head> PWA Install Prompt Capture
 * Runs under CSP `script-src 'self'` before async ES modules parse so early
 * Chromium/Android/Desktop `beforeinstallprompt` events are never missed.
 */
(function () {
  try {
    var w = window.innerWidth || 1024, h = window.innerHeight || 768;
    var shortEdge = Math.min(w, h);
    var coarse = Boolean(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    var ipad = navigator.platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1;
    var touchPrimary = coarse || ipad;
    var dev = "desktop";
    if (touchPrimary && (shortEdge < 600 || (w > h && h <= 520))) dev = w > h ? "phone-landscape" : "phone";
    else if (touchPrimary && shortEdge >= 600) dev = "tablet";
    else if (!touchPrimary && Number(navigator.maxTouchPoints || 0) > 0 && shortEdge >= 600) dev = "touch-laptop";
    document.documentElement.dataset.device = dev;
    document.documentElement.dataset.pointer = touchPrimary ? "coarse" : "fine";
  } catch (e) {}
  window.__spliceDeferredInstall = null;
  window.__spliceAppInstalled = false;

  function isEmbeddedQuery() {
    try {
      return new URLSearchParams(window.location.search || '').get('embed') === '1';
    } catch {
      return false;
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    if (isEmbeddedQuery()) return;
    window.__spliceDeferredInstall = event;
    document.documentElement.dataset.installReady = 'true';
    window.dispatchEvent(new CustomEvent('splice:install-ready'));
  });

  window.addEventListener('appinstalled', function () {
    window.__spliceDeferredInstall = null;
    window.__spliceAppInstalled = true;
    delete document.documentElement.dataset.installReady;
    document.documentElement.dataset.installed = 'true';
    window.dispatchEvent(new CustomEvent('splice:app-installed'));
  });
})();