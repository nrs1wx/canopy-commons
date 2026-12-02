const VERSION = 'canopy-v1';
const SHELL = ['/', '/offline', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL);
    const response = await fetch('/');
    if (response.ok) {
      await cache.put('/', response.clone());
      const html = await response.text();
      const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map((match) => match[1]);
      await Promise.all(assets.map(async (asset) => {
        try { const assetResponse = await fetch(asset); if (assetResponse.ok) await cache.put(asset, assetResponse); } catch { /* The page shell remains available. */ }
      }));
    }
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('canopy-') && key !== VERSION).map((key) => caches.delete(key)))),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) caches.open(VERSION).then((cache) => cache.put('/', response.clone()));
          return response;
        })
        .catch(async () => {
          if (url.pathname !== '/offline') return Response.redirect(new URL('/offline', self.location.origin).href, 302);
          return (await caches.match('/offline')) || (await caches.match('/'));
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && (url.pathname.startsWith('/assets/') || SHELL.includes(url.pathname))) {
          caches.open(VERSION).then((cache) => cache.put(request, response.clone()));
        }
        return response;
      });
    }),
  );
});
