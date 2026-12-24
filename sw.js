/* NU Chemistry Study — offline cache (v18) */
const CACHE = 'nucs-v18';
const CORE = [
  './', 'index.html', 'style.css?v=18', 'app.js?v=18', 'animations.js?v=18',
  'features.js?v=18', 'premium.js?v=18', 'lab.js?v=18', 'sims.js?v=18',
  'periodic.js?v=18', 'tests.js?v=18', 'study.js?v=18', 'tools.js?v=18',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=18', 'data/course-3.json?v=18', 'data/course-4.json?v=18',
  'data/course-5.json?v=18', 'data/course-6.json?v=18', 'data/course-7.json?v=18',
  'data/course-8.json?v=18', 'data/course-9.json?v=18', 'data/course-10.json?v=18',
  'data/course-11.json?v=18', 'data/course-12.json?v=18', 'data/course-13.json?v=18'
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
