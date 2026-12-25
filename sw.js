// Çevrimdışı çalışma: sayfa ve liste önce ağdan, olmazsa saklanandan; büyük okuyucu dosyaları bir kez iner.
const SAYFA = 'sayfa-1', OKUYUCU = 'okuyucu-1';
const ILK = ['./', 'arama.js', 'okuyucu.js', 'kayitlar.json', 'bilgi.json', 'manifest.webmanifest', 'ikon/192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(SAYFA).then(c => c.addAll(ILK))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SAYFA && x !== OKUYUCU).map(x => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(okuyucu|yazi)\//.test(u.pathname)) {
    e.respondWith(caches.open(OKUYUCU).then(async c => { const v = await c.match(e.request); if (v) return v; const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; }));
    return;
  }
  e.respondWith(caches.open(SAYFA).then(async c => {
    try { const r = await fetch(e.request, {signal: AbortSignal.timeout(6000)}); if (r.ok) await c.put(e.request, r.clone()); return r; }
    catch (h) { const v = await c.match(e.request, {ignoreSearch: true}); if (v) return v; throw h; }
  }));
});
