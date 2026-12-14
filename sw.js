// Offline cache for Tommy's games.
// Paths are relative to this file, so it works no matter where the site is hosted.
const cacheName = 'tommy-games-v3';
const cacheAssets = [
  './',
  'index.html',
  'icon.png',
  'manifest.json',
  'kids.js',
  'kids.css',
  'vehicles.js',
  'common.css',
  'disable-zoom.js',
  'zoo-story.html',
  'car-wash.html',
  'bus-math.html',
  'bus-numbers.html',
  'counting-game-1.html',
  'memory-game-1.html',
  'learn-letters-1.html',
  'color-letters-1.html',
  'car-logos.html',
  'thumb-zoo.svg',
  'thumb-carwash.svg',
  'thumb-busmath.svg',
  'thumb-busnumbers.svg',
  'sound-check.html',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(
    caches.open(cacheName).then(cache =>
      // add one by one so a single missing file doesn't break the whole cache
      Promise.all(cacheAssets.map(a => cache.add(a).catch(() => {})))
    )
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== cacheName).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network first (so updates show up), cache as a fallback when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(cacheName).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
