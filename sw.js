const CACHE = 'safak_sayar_v2';
const FILES = ['./', 'index.html', 'app.js', 'css/tailwind.css', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'temalar/kamuflaj.jpg', 'temalar/anime_kirmizi.jpg', 'temalar/anime_anahtar.jpg', 'temalar/anime_itachi.jpg',
  'temalar/futbol_siyah_beyaz.jpg', 'temalar/futbol_gs1.jpg', 'temalar/futbol_gs2.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
