/* NU Chemistry Study — offline cache (v37) */
const CACHE = 'nucs-v37';
const CORE = [
  './', 'index.html', 'style.css?v=37', 'app.js?v=37', 'animations.js?v=37', 'parity.js?v=37', 'easy.js?v=37',
  'features.js?v=37', 'premium.js?v=37', 'lab.js?v=37', 'sims.js?v=37',
  'periodic.js?v=37', 'tests.js?v=37', 'study.js?v=37', 'tools.js?v=37',
  'manifest.json', 'icon.svg',
  'data/course-1.json?v=37', 'data/course-3.json?v=37', 'data/course-4.json?v=37',
  'data/course-5.json?v=37', 'data/course-6.json?v=37', 'data/course-7.json?v=37',
  'data/course-8.json?v=37', 'data/course-9.json?v=37', 'data/course-10.json?v=37',
  'data/course-11.json?v=37', 'data/course-12.json?v=37', 'data/course-13.json?v=37'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(
    /* cache:'reload' so precaching can never store a stale
       HTTP-cached index.html/script from the previous version. */
    CORE.map(u => c.add(new Request(u, { cache: 'reload' })))
  )).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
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
    }).catch(() => caches.match(e.request, { ignoreSearch: true })
      .then(hit => hit || caches.match('index.html', { ignoreSearch: true })))
  );
});
