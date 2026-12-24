/* NU Chemistry Study — offline cache (v22) */
const CACHE = 'nucs-v22';
const CORE = [
  './', 'index.html', 'style.css?v=22', 'app.js?v=22', 'animations.js?v=22',
  'features.js?v=22', 'premium.js?v=22', 'lab.js?v=22', 'sims.js?v=22',
  'periodic.js?v=22', 'tests.js?v=22', 'study.js?v=22', 'tools.js?v=22',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=22', 'data/course-3.json?v=22', 'data/course-4.json?v=22',
  'data/course-5.json?v=22', 'data/course-6.json?v=22', 'data/course-7.json?v=22',
  'data/course-8.json?v=22', 'data/course-9.json?v=22', 'data/course-10.json?v=22',
  'data/course-11.json?v=22', 'data/course-12.json?v=22', 'data/course-13.json?v=22'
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
