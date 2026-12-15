const CACHE_NAME = 'ps5-buddy-cache-v1-astro';
const ASSETS_TO_CACHE = [
  './manifest.json',
  './cover-index.json',
  './astro-bot.png',
  './platinum-trophy.png',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);

  // Supabase/Wikipedia/PlayStation API: sempre dalla rete, cache solo come fallback offline.
  if (requestUrl.hostname.includes('supabase.co') || requestUrl.hostname.includes('wikipedia.org') || requestUrl.hostname.includes('playstation.com')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Navigazioni (il documento HTML) e il file sw.js stesso: network-first.
  // Astro genera asset con nome hashato ad ogni build (es. /_astro/xyz.css);
  // servire un HTML vecchio dalla cache punterebbe ad asset che la build
  // successiva ha già cancellato, rompendo lo stile. Qui si tenta sempre la
  // rete per avere l'ultimo HTML pubblicato, e si cade sulla cache solo se
  // offline.
  const isNavigation = event.request.mode === 'navigate' || requestUrl.pathname === '/' || requestUrl.pathname.endsWith('/index.html');
  if (isNavigation || requestUrl.pathname.endsWith('/sw.js')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Asset con hash nel nome (/_astro/*): sono immutabili per costruzione
  // (contenuto diverso = nome diverso), quindi cache-first è sicuro e veloce.
  if (requestUrl.pathname.includes('/_astro/')) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Resto degli asset statici (icone, manifest, cover-index...): stale-while-revalidate.
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const fetchPromise = fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      }).catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});

// Tapping a reminder notification focuses the app (or opens it)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) return c.focus(); }
      return self.clients.openWindow('./');
    })
  );
});
