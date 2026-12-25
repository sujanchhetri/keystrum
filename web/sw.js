// Offline cache so the installed app works without a connection
const CACHE = 'keystrum-v4';
const FILES = ['./', 'index.html', 'core.js', 'ads.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'packs/index.json', 'fonts/bungee-latin-400-normal.woff2', 'fonts/rubik-latin-400-normal.woff2', 'fonts/rubik-latin-600-normal.woff2', 'fonts/rubik-latin-800-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-500-normal.woff2', 'fonts/noto-sans-devanagari-devanagari-700-normal.woff2', 'fonts/noto-sans-devanagari-latin-500-normal.woff2', 'fonts/noto-sans-devanagari-latin-700-normal.woff2',
  'packs/en-qwerty.json', 'packs/en-dvorak.json', 'packs/en-colemak.json', 'packs/ne-traditional.json', 'packs/ne-romanized.json', 'packs/hi-inscript.json', 'packs/es-es.json', 'packs/fr-azerty.json', 'packs/de-qwertz.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
