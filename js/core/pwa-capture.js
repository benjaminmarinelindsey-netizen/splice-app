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

/* SPLICE-SEO-CAPTURE-START */
(function () {
  var params = new URLSearchParams(window.location.search || "");
  var isSandboxOrEmbed =
    params.has("ops") ||
    params.has("embed") ||
    params.has("mode") ||
    params.has("carepage") ||
    params.has("care_tide") ||
    params.has("token") ||
    params.has("invite_role") ||
    params.has("vendor_verify") ||
    params.has("share_target");

  if (isSandboxOrEmbed && document.head && !document.getElementById("spliceRobotsNoindex")) {
    var meta = document.createElement("meta");
    meta.id = "spliceRobotsNoindex";
    meta.name = "robots";
    meta.content = "noindex, nofollow, noarchive";
    document.head.appendChild(meta);
  }

  var wtIndex = 0;
  var wtPlaying = true;
  var wtTimer = null;

  function renderWalkthroughScene(idx) {
    var tabs = document.querySelectorAll("[data-wt-step]");
    var panels = document.querySelectorAll("[data-wt-panel]");
    if (!tabs.length || !panels.length) return;
    wtIndex = ((idx % panels.length) + panels.length) % panels.length;
    for (var i = 0; i < tabs.length; i++) {
      var active = i === wtIndex;
      tabs[i].setAttribute("aria-selected", active ? "true" : "false");
    }
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = j !== wtIndex;
    }
    var counter = document.getElementById("wtStepCounter");
    if (counter) counter.textContent = "Step " + (wtIndex + 1) + " of " + panels.length;
  }

  function dispatchLiveWalkthroughScene(stepIdx) {
    try {
      window.dispatchEvent(new CustomEvent("splice:walkthrough-scene", { detail: { step: Number(stepIdx) || 0 } }));
    } catch (_e) {}
  }

  function setWalkthroughPlaying(play) {
    wtPlaying = Boolean(play);
    if (wtTimer) { clearInterval(wtTimer); wtTimer = null; }
    var btn = document.getElementById("wtTogglePlayBtn");
    if (btn) btn.textContent = wtPlaying ? "Pause Tour" : "Auto-Play (90s)";
    if (wtPlaying) {
      wtTimer = setInterval(function () {
        var band = document.getElementById("publicLandingOverview");
        if (!band || band.hidden) return;
        renderWalkthroughScene(wtIndex + 1);
      }, 6500);
    }
  }

  function syncPublicOverview() {
    var band = document.getElementById("publicLandingOverview");
    var showBtn = document.getElementById("showOverviewFooterBtn");
    if (!band) return;
    var isStandalone = false;
    try {
      isStandalone = Boolean(
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
        window.navigator.standalone === true
      );
    } catch (_e) {}
    var dismissed = false;
    try {
      dismissed = window.localStorage.getItem("splice_hide_overview_v231") === "1";
    } catch (_e) {}
    var hasVerifiedMember = false;
    try {
      hasVerifiedMember = Boolean(
        window.localStorage.getItem("splice_verified_member") ||
        window.sessionStorage.getItem("splice_verified_member") ||
        params.has("church")
      );
    } catch (_e) {}
    if (isSandboxOrEmbed || isStandalone || dismissed || hasVerifiedMember) {
      band.hidden = true;
      if (document.body) document.body.classList.remove("cold-split-stage-active");
      if (showBtn && !isSandboxOrEmbed) showBtn.hidden = false;
      setWalkthroughPlaying(false);
      return;
    }
    band.hidden = false;
    if (document.body) document.body.classList.add("cold-split-stage-active");
    if (showBtn) showBtn.hidden = true;

    var loomUrl = (band.getAttribute("data-loom-embed") || "").trim();
    var slot = document.getElementById("loomPlayerSlot");
    if (loomUrl && loomUrl.indexOf("https://www.loom.com/embed/") === 0 && slot && !slot.getAttribute("data-mounted")) {
      setWalkthroughPlaying(false);
      slot.setAttribute("data-mounted", "1");
      while (slot.firstChild) slot.removeChild(slot.firstChild);
      var wrap = document.createElement("div");
      wrap.className = "seo-loom-aspect";
      var frame = document.createElement("iframe");
      frame.className = "seo-loom-iframe";
      frame.src = loomUrl;
      frame.title = "Splice 90-Second Church Care Walkthrough";
      frame.setAttribute("loading", "lazy");
      frame.setAttribute("allowfullscreen", "true");
      wrap.appendChild(frame);
      slot.appendChild(wrap);
      return;
    }

    renderWalkthroughScene(0);
    var reducedMotion = false;
    try {
      reducedMotion = Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_e) {}
    setWalkthroughPlaying(!reducedMotion);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", syncPublicOverview);
  } else {
    syncPublicOverview();
  }

  document.addEventListener("click", function (ev) {
    var stepBtn = ev.target && ev.target.closest ? ev.target.closest("[data-wt-step]") : null;
    if (stepBtn) {
      setWalkthroughPlaying(false);
      var chosenStep = Number(stepBtn.getAttribute("data-wt-step") || 0);
      renderWalkthroughScene(chosenStep);
      dispatchLiveWalkthroughScene(chosenStep);
      return;
    }
    var trg = ev.target && ev.target.closest ? ev.target.closest("[data-seo-action]") : null;
    if (!trg) return;
    var act = trg.getAttribute("data-seo-action");
    var band = document.getElementById("publicLandingOverview");
    var showBtn = document.getElementById("showOverviewFooterBtn");
    if (act === "wt-toggle-play") {
      setWalkthroughPlaying(!wtPlaying);
    } else if (act === "wt-next") {
      setWalkthroughPlaying(false);
      renderWalkthroughScene(wtIndex + 1);
    } else if (act === "hide-overview" && band) {
      band.hidden = true;
      if (document.body) document.body.classList.remove("cold-split-stage-active");
      setWalkthroughPlaying(false);
      if (showBtn) showBtn.hidden = false;
      try { window.localStorage.setItem("splice_hide_overview_v231", "1"); } catch (_e) {}
    } else if (act === "show-overview" && band) {
      band.hidden = false;
      if (document.body) document.body.classList.add("cold-split-stage-active");
      if (showBtn) showBtn.hidden = true;
      try { window.localStorage.removeItem("splice_hide_overview_v231"); } catch (_e) {}
      renderWalkthroughScene(0);
      setWalkthroughPlaying(true);
      try { band.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (_e) {}
    } else if (act === "jump-porch") {
      var mainEl = document.getElementById("mainView");
      if (mainEl) {
        ev.preventDefault();
        try { mainEl.scrollIntoView({ behavior: "smooth", block: "start" }); mainEl.focus(); } catch (_e) {}
      }
    }
  });
})();
/* SPLICE-SEO-CAPTURE-END */

/* v25.6.2 Stale-Module Boot Watchdog (Zero inline styles · One-time cache heal) */
(function () {
  window.addEventListener('load', function () {
    window.setTimeout(function () {
      var main = document.getElementById('mainView');
      if (!main || main.children.length > 0) return;
      try {
        if (sessionStorage.getItem('splice_esm_heal_v2562') !== '1') {
          sessionStorage.setItem('splice_esm_heal_v2562', '1');
          var p = (window.caches && typeof window.caches.keys === 'function')
            ? window.caches.keys().then(function (ks) { return Promise.all(ks.map(function (k) { return window.caches.delete(k); })); })
            : Promise.resolve();
          p.finally(function () { window.location.reload(); });
          return;
        }
      } catch (e) {}
      var box = document.createElement('section');
      box.className = 'card card-spaced';
      var h = document.createElement('h2');
      h.textContent = 'Finish Loading Latest Splice Update';
      var msg = document.createElement('p');
      msg.className = 'muted block-gap-sm';
      msg.textContent = 'Your browser cached an older script file during a live update. Tap below to load the fresh workspace.';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-amber block-gap-md';
      btn.textContent = 'Reload Fresh Workspace ↻';
      btn.addEventListener('click', function () {
        var u = new URL(window.location.href);
        u.searchParams.set('v', String(Date.now()));
        window.location.replace(u.href);
      });
      box.appendChild(h);
      box.appendChild(msg);
      box.appendChild(btn);
      main.appendChild(box);
    }, 3200);
  });
})();
