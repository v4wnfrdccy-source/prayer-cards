const CACHE = 'prayer-cards-v7';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const same = new URL(r.url).origin === location.origin;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (same) { // network first so updates show up right away; cache is the offline fallback
      try { const res = await fetch(r.url, { cache: 'no-cache' }); if (res.ok) cache.put(r, res.clone()); return res; }
      catch (_) { return (await cache.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' ? await cache.match('index.html') : Response.error()); }
    }
    const hit = await cache.match(r); if (hit) return hit; // fonts: cache first
    try { const res = await fetch(r); if (res.ok || res.type === 'opaque') cache.put(r, res.clone()); return res; } catch (_) { return Response.error(); }
  })());
});
