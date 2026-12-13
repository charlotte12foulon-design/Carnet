// Service worker : met l'appli en cache pour l'ouvrir sans réseau.
// Nouvelle version = nouveau nom de cache ; elle s'active seulement quand la personne
// touche « Mettre à jour » (jamais pendant une séance).
const CACHE = 'carnet-523cb533a4';
const FICHIERS = ["./","fonts/cormorant-600.woff2","fonts/inter.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","manifest.webmanifest","menu-crous.json","zxing.js"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)));
});
self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('carnet-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./', { cacheName: CACHE }).then((r) => r || fetch(req)));
    return;
  }
  // Le menu du Crous change souvent : réseau d'abord, cache si hors ligne.
  if (new URL(req.url).pathname.endsWith('menu-crous.json')) {
    e.respondWith(fetch(req).then((r) => { const c = r.clone(); caches.open(CACHE).then((k) => k.put('menu-crous.json', c)); return r; }).catch(() => caches.match('menu-crous.json', { cacheName: CACHE })));
    return;
  }
  e.respondWith(caches.match(req, { cacheName: CACHE, ignoreSearch: true }).then((r) => r || fetch(req)));
});
