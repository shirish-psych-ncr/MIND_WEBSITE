const cacheName = 'mindgrace-staging-v1';
const offline = ['/en/offline', '/hi/offline'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(offline)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const navigation = request.mode === 'navigate';
  const cacheable = !url.search && (
    /^\/(?:en|hi)\/tools\//.test(url.pathname)
    || /^\/(?:assets|_astro|vendor)\//.test(url.pathname)
    || /^\/(?:locale-manifest|hindi-ui)\.json$/.test(url.pathname)
  );
  if (!cacheable && !navigation) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(request);
      if (cacheable && response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      const cached = cacheable ? await cache.match(request) : null;
      if (cached) return cached;
      if (navigation) {
        const fallback = await cache.match(url.pathname.startsWith('/hi/') ? offline[1] : offline[0]);
        if (fallback) return fallback;
      }
      return new Response('', { status: 503 });
    }
  })());
});
