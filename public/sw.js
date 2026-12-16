/* Service worker: la tienda abre sin conexión y las fotos cargan rápido. */
const VERSION = 'swee-v3';
const SHELL = ['/', '/manifest.webmanifest', '/sw-icon.svg', '/icon-192.png', '/icon-512.png',
  '/images/pagos/nequi-qr.png', '/images/pagos/bre-b-qr.png', '/images/pagos/nequi.png', '/images/pagos/bre-b.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.pathname.startsWith('/api/')) return;

  // Páginas: primero la red para tener siempre la última versión; sin conexión, la copia guardada.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((res) => {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put('/', copy));
      return res;
    }).catch(() => caches.match('/')));
    return;
  }

  // Archivos e imágenes: se muestra la copia guardada al instante y se actualiza en segundo plano.
  const cacheable = url.origin === location.origin || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com');
  if (!cacheable) return;
  event.respondWith(caches.open(VERSION).then((cache) => cache.match(request).then((cached) => {
    const fresh = fetch(request).then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    }).catch(() => cached);
    if (cached) { event.waitUntil(fresh); return cached; }
    return fresh;
  })));
});
