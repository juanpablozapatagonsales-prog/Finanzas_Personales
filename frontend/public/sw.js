// Service Worker - Finanzas Personales
// Estrategia: app shell precacheado + caché dinámico de estáticos (offline).
// Las llamadas a la API NUNCA se cachean (datos financieros privados).
const VERSION = 'v2';
const SHELL_CACHE = `finanzas-shell-${VERSION}`;
const RUNTIME_CACHE = `finanzas-runtime-${VERSION}`;
const SHELL_FILES = ['/', '/index.html', '/icon-192.png', '/icon-512.png', '/icon-maskable-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => ![SHELL_CACHE, RUNTIME_CACHE].includes(k)).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // API en otro dominio: no tocar
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname === '/manifest.json' || url.pathname === '/favicon.svg') return;

  // Navegación: red primero, y si no hay conexión, el shell cacheado
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html').then((r) => r || caches.match('/'))),
    );
    return;
  }

  // Estáticos (JS/CSS/imágenes con hash): stale-while-revalidate
  event.respondWith(
    caches.open(RUNTIME_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((response) => {
          if (response.ok) cache.put(request, response.clone());
          return response;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
