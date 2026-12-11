/**
 * Splice™ v20.4.0 — Synchronous <head> PWA Install Prompt Capture
 * Runs under CSP `script-src 'self'` before async ES modules parse so early
 * Chromium/Android/Desktop `beforeinstallprompt` events are never missed.
 */
(function () {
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