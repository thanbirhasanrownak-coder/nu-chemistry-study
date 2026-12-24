/* NU Chemistry Study — offline cache (v27) */
const CACHE = 'nucs-v27';
const CORE = [
  './', 'index.html', 'style.css?v=27', 'app.js?v=27', 'animations.js?v=27', 'parity.js?v=27', 'easy.js?v=27',
  'features.js?v=27', 'premium.js?v=27', 'lab.js?v=27', 'sims.js?v=27',
  'periodic.js?v=27', 'tests.js?v=27', 'study.js?v=27', 'tools.js?v=27',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=27', 'data/course-3.json?v=27', 'data/course-4.json?v=27',
  'data/course-5.json?v=27', 'data/course-6.json?v=27', 'data/course-7.json?v=27',
  'data/course-8.json?v=27', 'data/course-9.json?v=27', 'data/course-10.json?v=27',
  'data/course-11.json?v=27', 'data/course-12.json?v=27', 'data/course-13.json?v=27'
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
