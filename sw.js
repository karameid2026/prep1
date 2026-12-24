const V = 'prep1-v21';
const ASSETS = ['./','./index.html','./styles.css?v=21','./app.js?v=21','./data.js?v=21','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./audio/l1-seg1.mp3','./audio/l1-seg2.mp3','./audio/l1-seg3.mp3','./audio/l1-seg4.mp3','./audio/l1-why1.mp3','./audio/l1-why2.mp3','./audio/l1-why3.mp3','./audio/l1-why4.mp3','./audio/l3-seg1.mp3','./audio/l3-seg2.mp3','./audio/l3-seg3.mp3','./audio/l3-why1.mp3','./audio/l3-why2.mp3','./audio/l3-why3.mp3','./audio/correct.mp3','./audio/wrong.mp3','./audio/levelup.mp3'];
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V).then(c => Promise.all(ASSETS.map(u =>
      fetch(new Request(u, {cache:'reload'})).then(r => r.ok ? c.put(u, r) : null).catch(() => null)
    ))).then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        const copy = res.clone();
        caches.open(V).then(c => c.put(req, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
