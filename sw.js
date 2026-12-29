const CACHE = 'fatar-v5';
const SHELL = ['./', './index.html'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let sameOrigin = false;
  try { sameOrigin = new URL(req.url).origin === location.origin; } catch (err) {}
  if (!sameOrigin) return;            // المزامنة على سيرفر تانى متتقفيش ولا تتخزن
  const fresh = req.mode === 'navigate' ? { cache: 'no-store' } : undefined;
  e.respondWith(
    fetch(req, fresh).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(r => r ||
      (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
