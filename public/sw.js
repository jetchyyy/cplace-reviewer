const CACHE_NAME = 'ceepa-v8';
// Only files that exist in the production build. Hashed JS/CSS in /assets is
// cached on first use by the fetch handler below.
const ASSETS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/brand/odyssey-logo-stacked-color.svg',
  '/brand/odyssey-logo-stacked-reverse.svg',
];

// Install Event
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event
self.addEventListener('fetch', (e) => {
  // The account API is always live: never cache it (it carries the login session).
  if (new URL(e.request.url).pathname.startsWith('/api/')) return;

  // Pages: network first, so a new deploy shows up on the next open instead of
  // serving a stale index.html that points at old asset files. Cache is the
  // offline fallback.
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          if (res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('/index.html').then((r) => r || caches.match('/')))
    );
    return;
  }
  // Everything else from this site: serve from cache, refresh it in the background,
  // and save anything not cached yet so the app keeps working offline.
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;

  e.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(e.request).then((cached) => {
        const network = fetch(e.request)
          .then((res) => {
            if (res.status === 200) cache.put(e.request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    )
  );
});

// Push notifications (sent by the Worker; see worker/webPush.ts).
self.addEventListener('push', (e) => {
  let n = {};
  try {
    n = e.data ? e.data.json() : {};
  } catch {
    // unreadable message: still show something, or browsers penalise the site
  }
  e.waitUntil(
    self.registration.showNotification(n.title || 'CEEPA', {
      body: n.body || 'Open CEEPA to see what’s new.',
      icon: '/icons/icon-192.png',
      tag: n.tag || 'ceepa',
      data: { url: n.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/', self.location.origin).href;
  e.waitUntil(self.clients.openWindow(url));
});
