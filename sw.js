/* NU Chemistry Study — offline cache (v24) */
const CACHE = 'nucs-v24';
const CORE = [
  './', 'index.html', 'style.css?v=24', 'app.js?v=24', 'animations.js?v=24', 'parity.js?v=24',
  'features.js?v=24', 'premium.js?v=24', 'lab.js?v=24', 'sims.js?v=24',
  'periodic.js?v=24', 'tests.js?v=24', 'study.js?v=24', 'tools.js?v=24',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=24', 'data/course-3.json?v=24', 'data/course-4.json?v=24',
  'data/course-5.json?v=24', 'data/course-6.json?v=24', 'data/course-7.json?v=24',
  'data/course-8.json?v=24', 'data/course-9.json?v=24', 'data/course-10.json?v=24',
  'data/course-11.json?v=24', 'data/course-12.json?v=24', 'data/course-13.json?v=24'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  /* Network-first for code/markup so fixes reach users immediately;
     cache is only the offline fallback. */
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false })
      .then(hit => hit || caches.match('index.html')))
  );
});
