/**
 * Splice™ v22.1.3 — Offline-Resilient Service Worker (Immediate Activate + Network-First Assets With Offline Fallback)
 */
const CACHE_NAME = 'splice-v30.6.4';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/splice.css',
  '/assets/splice-arch.svg',
  '/assets/icon-v202-icon-192.png',
  '/assets/icon-v202-icon-512.png',
  '/assets/icon-v202-icon-maskable-512.png',
  '/assets/apple-touch-icon-v202-180.png',
  '/js/core/pwa-capture.js',
  '/js/core/trusted-types.js',
  '/js/core/webview-safe-io.js',
  '/js/app.js',
  '/data/care_catalog.json',
  '/js/core/theme-boot.js',
  '/js/core/art.js',
  '/js/core/dom.js',
  '/js/core/capabilities.js',
  '/js/core/state-machines.js',
  '/js/core/tz-clock.js',
  '/js/core/phase0-chrome.js',
  '/js/core/resilience-v289.js',
  '/js/core/porch-spotlight-v289.js',
  '/js/core/zero-wall-v290.js',
  '/js/core/edge-local-v291.js',
  '/js/core/zero-form-ai-v292.js',
  '/js/core/interop-hub-v293.js',
  '/js/core/force-multipliers-v294.js',
  '/js/core/v29-storage.js',
  '/js/core/network-care-v295.js',
  '/js/core/care-transitions-v302.js',
  '/js/core/paper-landline-v302.js',
  '/js/core/concentric-rings-v302.js',
  '/js/core/frontier-presence-v303.js',
  '/js/core/whole-life-myhouse-v304.js',
  '/js/core/next-steps-growth-v304.js',
  '/js/core/clean-fit-wave-a-v305.js',
  '/js/core/playbooks-resilience-wave-b-v3051.js',
  '/js/core/outreach-physics-wave-c-v3052.js',
  '/js/core/intelligence-trust-wave-d-v306.js',
  '/js/core/audit-hardening-v3061.js',
  '/js/core/frontier-care-kits-v3062.js',
  '/js/core/crypto-trust-v303.js',
  '/js/core/wallet-pass-v303.js',
  '/js/services/shepherd-analytics.js',
  '/js/core/device.js',
  '/js/core/storage-idb.js',
  '/js/core/state.js',
  '/js/core/data.js',
  '/js/core/api.js',
  '/js/core/bus.js',
  '/js/core/notify-gate.js',
  '/js/core/nav-manifest.js',
  '/js/core/offline-queue.js',
  '/js/core/tours.js',
  '/js/core/i18n.js',
  '/js/core/shells.js',
  '/js/core/palette.js',
  '/js/services/safety.js',
  '/js/services/mosaic-unfolder.js',
  '/js/services/body-graph.js',
  '/js/services/porch-oplog.js',
  '/js/services/notify-governor.js',
  '/js/services/connectors.js',
  '/js/ops/founder.js',
  '/js/layers/l1-member.js',
  '/js/layers/l1-welcome-kit.js',
  '/js/layers/l1-porch-plus.js',
  '/js/layers/l1-my-care.js',
  '/js/layers/l1-mosaic-pass.js',
  '/js/layers/l1-porch-pass.js',
  '/js/layers/l1-whole-person-care.js',
  '/js/layers/w1-signature-cards.js',
  '/js/layers/w7-champion-feedback.js',
  '/js/layers/w8-friendship-family-bridge.js',
  '/js/layers/w9-provision-radar-prf.js',
  '/js/core/qr-svg.js',
  '/js/layers/w6-storm-print-kit.js',
  '/js/layers/w5-desk-safeguards.js',
  '/js/layers/w4-meal-buddy-flows.js',
  '/js/layers/w3-emergency-binder.js',
  '/js/services/zk-binder-vault.js',
  '/js/services/pastor-sanctuary-crypto.js',
  '/js/layers/w10-wave2-caregiving.js',
  '/js/services/village-milkrun-svg.js',
  '/js/layers/w11-wave3-village-tables.js',
  '/js/services/stewardship-merkle-kiosk.js',
  '/js/layers/w12-wave4-stewardship-os.js',
  '/js/services/zip-climate-resolver.js',
  '/js/services/pantry-analytics.js',
  '/js/layers/w13-build-a-analytics-pantry.js',
  '/js/services/country-tempo-ai.js',
  '/js/services/qr-bucket-brigade.js',
  '/js/layers/w14-build-b-ai-tempo-global.js',
  '/js/services/pew-safeguarding-connection.js',
  '/js/layers/w15-build-c-connection-safeguarding.js',
  '/js/services/fiduciary-trust-crypto.js',
  '/js/services/resource-pods-ecosystem.js',
  '/js/layers/w16-build-d-enterprise-freeze.js',
  '/js/services/portable-passport-reset.js',
  '/js/layers/w17-gui-cockpit.js',
  '/js/services/household-match-validator.js',
  '/js/layers/w18-visual-micro-sheets.js',
  '/js/layers/w19-launchpad-personas.js',
  '/js/layers/l1-post-help.js',
  '/js/layers/l1-service-sync.js',
  '/js/layers/l1-resiliency.js',
  '/js/layers/l1-accessibility.js',
  '/js/layers/l1-discipleship.js',
  '/js/layers/l15-helper.js',
  '/js/layers/l2-care.js',
  '/js/layers/l2-visit-loops.js',
  '/js/layers/l2-benevolence-ops.js',
  '/js/layers/l2-shift-shuffler.js',
  '/js/layers/l3-leader.js',
  '/js/layers/l3-situation-room.js',
  '/js/layers/l3-launch-studio.js',
  '/js/layers/l3-reach-engine.js',
  '/js/layers/l3-mission-field.js',
  '/js/layers/l3-maplibre-basemap.js',
  '/js/layers/l3-spatial-v20.js',
  '/js/layers/l3-recon-leads.js',
  '/js/layers/l3-wave-mentor.js',
  '/js/layers/l3-shepherds-watch.js',
  '/js/layers/l3-field-manual.js',
  '/js/layers/l3-ecosystem.js',
  '/data/quotes_pool.json',
  '/data/safeharbor_playbooks.json',
  '/data/need_ladders.json',
  '/data/crisis_checklists.json',
  '/data/faith_shelf.json',
  '/data/help_catalog.json',
  '/data/i18n_packs.json',
  '/data/reach_playbooks.json',
  '/data/field_manual.json',
  '/data/state_compliance_packs.json',
  '/data/action_recipes_v21.json',
  '/data/signal_taxonomy_v22.json',
  '/data/locales/en.json',
  '/data/locales/es.json',
  '/data/locales/so.json',
  '/data/locales/hmn.json',
  '/data/locales/vi.json',
  '/data/locales/ar.json',
  '/data/locales/ru.json',
  '/data/locales/zh.json',
  '/js/layers/w28-v285-porch-pack.js',
  '/js/core/audio-tones.js',
  '/js/layers/w28-v285-leader-pack.js',
  '/js/core/church-dna.js'
];

self.addEventListener('install', event => {
  if (typeof event.addRoutes === 'function') {
    try {
      event.addRoutes([{ condition: { urlPattern: { pathname: '/api/*' } }, source: 'network' }]);
    } catch { /* optional C++ static routing */ }
  }
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const CORE_SHELL = new Set(["/", "/index.html", "/manifest.json", "/assets/splice.css", "/assets/splice-arch.svg", "/js/app.js", "/js/core/pwa-capture.js", "/js/core/trusted-types.js", "/js/core/webview-safe-io.js", "/js/core/dom.js", "/js/core/device.js", "/js/core/state.js", "/js/core/shells.js", "/js/core/data.js", "/js/core/i18n.js"]);
    const coreList = PRECACHE_URLS.filter(u => CORE_SHELL.has(u));
    const restList = PRECACHE_URLS.filter(u => !CORE_SHELL.has(u));
    await Promise.all(coreList.map(async u => {
      const resp = await fetch(new Request(u, { cache: "reload" }));
      if (!resp.ok || resp.status !== 200) throw new Error("Core Precache HTTP " + resp.status + " on " + u);
      await cache.put(u, resp);
    }));
    for (let i = 0; i < restList.length; i += 8) {
      const batch = restList.slice(i, i + 8);
      await Promise.allSettled(batch.map(async u => {
        const resp = await fetch(new Request(u, { cache: "reload" }));
        if (resp && resp.ok && resp.status === 200) await cache.put(u, resp);
      }));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data && (event.data.type === 'SKIP_WAITING' || event.data.type === 'SPLICE_SKIP_WAITING')) {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname === '/privacy' || url.pathname === '/terms' || url.pathname === '/trust') return;

  // Network-First for HTML, JS modules, CSS & JSON catalogs so deploys appear on 1st refresh; instant cache fallback offline
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(new Request(req, { cache: 'no-store' }));
      if (fresh && fresh.ok) {
        cache.put(req, fresh.clone()).catch(() => {});
        return fresh;
      }
    } catch { /* offline — serve from verified versioned cache below */ }
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    if (req.mode === 'navigate') {
      const shell = await cache.match('/index.html') || await cache.match('/');
      if (shell) return shell;
    }
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  })());
});

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch {}
  const note = payload.notification || payload;
  const title = String(note.title || 'Splice Care Update').slice(0, 80);
  const body = String(note.body || 'Open your church Care Porch to view details.').slice(0, 200);
  const navigateUrl = String(note.navigate || 'https://www.splicetogether.com/');
  event.waitUntil((async () => {
    if (self.navigator && typeof self.navigator.setAppBadge === "function") {
      try { await self.navigator.setAppBadge(Math.min(99, Number(note.badgeCount || 1))); } catch {}
    }
    await self.registration.showNotification(title, {
    body,
    icon: '/assets/icon-v202-icon-192.png',
    badge: '/assets/icon-v202-icon-192.png',
    data: { navigateUrl }
    });
  })());
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = String(event.notification?.data?.navigateUrl || '/');
  event.waitUntil((async () => {
    const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of allClients) {
      if ('focus' in c) { await c.focus(); return; }
    }
    if (self.clients.openWindow) await self.clients.openWindow(targetUrl);
  })());
});
