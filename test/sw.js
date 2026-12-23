// OnWing — offline cache for the hosted version. The archives and the index live in browser storage, not here.
const CACHE = 'onwing-test-0.7.10', MINE = /^onwing-test-/;   // never touch the cache of the other (live/test) copy
const REST = ['manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // right after a release the server may still hand out the previous page: then fail here, and the next check tries again
    const page = await fetch(new Request('index.html', { cache: 'reload' })), text = page.ok ? await page.text() : '';
    if (!text.includes("APP_VERSION = '0.7.10'")) throw new Error('page of 0.7.10 is not served yet');
    const c = await caches.open(CACHE), html = () => new Response(text, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    await c.put('./', html()); await c.put('index.html', html());
    await c.addAll(REST.map(f => new Request(f, { cache: 'reload' })));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => MINE.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// everything comes from this version's cache; a new version arrives only as a whole, through a new service worker
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
