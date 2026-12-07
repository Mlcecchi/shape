// Cache offline: o app abre na academia mesmo sem sinal.
const CACHE = 'shape-v1';
const ASSETS = [
  './', 'index.html', 'style.css', 'app.js', 'data.js', 'manifest.webmanifest',
  'img/status-gordo.jpg', 'img/status-normal.jpg', 'img/status-forte.jpg',
  'img/icon-180.png', 'img/icon-512.png',
  ...['p2','p3','p4','p5','p6','p7','p8','p9','p10','p11','p12','p13','p18','p19'].map(p => `img/ex/${p}.jpg`)
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
