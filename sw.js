/* NU Chemistry Study — offline cache (v21) */
const CACHE = 'nucs-v21';
const CORE = [
  './', 'index.html', 'style.css?v=21', 'app.js?v=21', 'animations.js?v=21',
  'features.js?v=21', 'premium.js?v=21', 'lab.js?v=21', 'sims.js?v=21',
  'periodic.js?v=21', 'tests.js?v=21', 'study.js?v=21', 'tools.js?v=21',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=21', 'data/course-3.json?v=21', 'data/course-4.json?v=21',
  'data/course-5.json?v=21', 'data/course-6.json?v=21', 'data/course-7.json?v=21',
  'data/course-8.json?v=21', 'data/course-9.json?v=21', 'data/course-10.json?v=21',
  'data/course-11.json?v=21', 'data/course-12.json?v=21', 'data/course-13.json?v=21'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: false }).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res && res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
