// Offline support: the page itself is network-first (so updates arrive), everything else cache-first.
const CACHE = 'unicorn-v12';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png', './unicorn.webp', './unicorn-head.webp', './finds/f0.webp', './finds/f1.webp', './finds/f2.webp', './finds/f3.webp', './finds/f4.webp', './finds/f5.webp', './finds/f6.webp', './finds/f7.webp', './comps/c0.webp', './comps/c1.webp', './comps/c2.webp', './comps/c3.webp', './comps/c4.webp', './comps/c5.webp', './comps/c6.webp', './comps/c7.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

const keep = (req, res) => {
  if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-store' }).then(res => keep(req, res)).catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => keep(req, res))));
});
