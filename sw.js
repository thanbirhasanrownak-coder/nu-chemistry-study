/* NU Chemistry Study — offline cache (v32) */
const CACHE = 'nucs-v32';
const CORE = [
  './', 'index.html', 'style.css?v=32', 'app.js?v=32', 'animations.js?v=32', 'parity.js?v=32', 'easy.js?v=32',
  'features.js?v=32', 'premium.js?v=32', 'lab.js?v=32', 'sims.js?v=32',
  'periodic.js?v=32', 'tests.js?v=32', 'study.js?v=32', 'tools.js?v=32',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=32', 'data/course-3.json?v=32', 'data/course-4.json?v=32',
  'data/course-5.json?v=32', 'data/course-6.json?v=32', 'data/course-7.json?v=32',
  'data/course-8.json?v=32', 'data/course-9.json?v=32', 'data/course-10.json?v=32',
  'data/course-11.json?v=32', 'data/course-12.json?v=32', 'data/course-13.json?v=32'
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
     cache is only the offline fallback. 'no-cache' revalidates with
     the server instead of trusting the browser HTTP cache, so a new
     deploy is not masked by a stale index.html/script copy. */
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false })
      .then(hit => hit || caches.match('index.html')))
  );
});
