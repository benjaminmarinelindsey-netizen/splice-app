const CACHE_NAME = 'splice-v22.1.1';
const HTML_NAV_TIMEOUT_MS = 1500;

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
  '/assets/fonts/SourceSerif4-Variable.woff2',
  '/assets/fonts/Inter-Variable.woff2',
  '/js/core/pwa-capture.js',
  '/js/app.js',
  '/js/core/theme-boot.js',
  '/js/core/art.js',
  '/js/core/dom.js',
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
  '/data/locales/zh.json'
];

function isOptionalAsset(urlPath) {
  return urlPath.startsWith('/assets/fonts/') || urlPath.startsWith('/assets/icon-') || urlPath.startsWith('/assets/apple-touch-icon-');
}

function fetchWithTimeout(request, timeoutMs, init = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { ...init, signal: controller.signal })
    .finally(() => clearTimeout(timer));
}

self.addEventListener('install', event => {
  const coreUrls = PRECACHE_URLS.filter(u => !isOptionalAsset(u));
  const optionalUrls = PRECACHE_URLS.filter(u => isOptionalAsset(u));

  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      await cache.addAll(coreUrls.map(url => new Request(url, { cache: 'reload' })));
      await Promise.allSettled(
        optionalUrls.map(url => cache.add(new Request(url, { cache: 'reload' })))
      );
    })
  );
});

self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/go/')) return;

  const isHtmlNav =
    request.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname === '/index.html';

  if (isHtmlNav) {
    event.respondWith(
      fetchWithTimeout(request, HTML_NAV_TIMEOUT_MS, { cache: 'no-store' })
        .then(response => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put('/index.html', copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then(hit => hit || caches.match('/')))
    );
    return;
  }

  if (isOptionalAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then(cached => {
        if (cached) return cached;
        return fetch(request).then(response => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {});
          }
          return response;
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);
      const networkFetch = fetch(request)
        .then(response => {
          if (response && response.ok && response.type === 'basic') {
            cache.put(request, response.clone()).catch(() => {});
          }
          return response;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkFetch);
        return cached;
      }

      const fresh = await networkFetch;
      if (fresh) return fresh;
      return caches.match('/index.html');
    })
  );
});

self.addEventListener('push', event => {
  let payload = {
    title: 'Splice™ Church Care',
    body: 'Open Splice to view your care update.',
    url: '/'
  };
  try {
    if (event.data) {
      const parsed = event.data.json();
      const src = parsed?.notification || parsed || {};
      payload = {
        title: src.title || payload.title,
        body: src.body || payload.body,
        url: src.navigate || src.url || src.data?.url || '/'
      };
    }
  } catch { /* fallback to neutral copy */ }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: '/assets/icon-v202-icon-192.png',
      badge: '/assets/icon-v202-icon-192.png',
      data: { url: payload.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = event.notification?.data?.url || '/';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      for (const client of clients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) return self.clients.openWindow(targetUrl);
      return null;
    })
  );
});
// v22.1.0: Guarded skipWaiting listener + C++ Static Routing network bypass for /api/*
self.addEventListener('message', event => {
  if (event.data && (event.data.type === 'SKIP_WAITING' || event.data.type === 'SPLICE_SKIP_WAITING')) {
    self.skipWaiting();
  }
});
self.addEventListener('install', event => {
  if (typeof event.addRoutes === 'function') {
    try {
      event.addRoutes([{ condition: { urlPattern: { pathname: '/api/*' } }, source: 'network' }]);
    } catch { /* progressive enhancement */ }
  }
});
