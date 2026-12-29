// OnWing test version is closed: online -> the page that leads to the main version; offline -> the last test build still opens.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try { const r = await fetch(e.request, { signal: AbortSignal.timeout(6000) }); if (r.ok) return r; } catch (x) { }
    return (await caches.match(e.request, { ignoreSearch: true })) || Response.error();
  })());
});
