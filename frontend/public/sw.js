// ======================================================
// SERVICE WORKER - FINANZAS PERSONALES
// ======================================================
// Caché de archivos principales y recursos estáticos.
// Permite abrir la estructura de la aplicación offline.
// Nunca almacena peticiones a la API ni datos financieros.
// ======================================================

const CACHE_PREFIX = "finanzas-";
const VERSION = "v4";

const SHELL_CACHE = `${CACHE_PREFIX}shell-${VERSION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-${VERSION}`;

// Archivos principales de la aplicación.
const SHELL_FILES = [
  "/",
  "/index.html",
  "/manifest.json",
  "/favicon.svg?v=2",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
];

// Archivos estáticos que se pueden almacenar.
const STATIC_FILE_PATTERN =
  /\.(?:js|css|png|jpg|jpeg|svg|webp|ico|woff|woff2|ttf)$/i;

// ======================================================
// PRECARGA DEL APP SHELL
// ======================================================

async function precacheAppShell() {
  const cache = await caches.open(SHELL_CACHE);

  // Guardar los archivos principales.
  await cache.addAll(SHELL_FILES);

  // Leer el HTML generado por Vite.
  const htmlResponse = await cache.match("/index.html");

  if (!htmlResponse) {
    throw new Error("No se encontró index.html en la caché.");
  }

  const html = await htmlResponse.text();

  // Obtener automáticamente los JS y CSS generados por Vite.
  const matches = [
    ...html.matchAll(
      /(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/gi,
    ),
  ];

  const assets = matches
    .map((match) => new URL(match[1], self.location.origin))
    .filter(
      (url) =>
        url.origin === self.location.origin &&
        /\.(?:js|css)$/i.test(url.pathname),
    )
    .map((url) => url.href);

  // Precargar los archivos principales de JavaScript y CSS.
  if (assets.length > 0) {
    await cache.addAll(assets);
  }
}

// ======================================================
// INSTALACIÓN
// ======================================================

self.addEventListener("install", (event) => {
  event.waitUntil(
    precacheAppShell().then(() => self.skipWaiting()),
  );
});

// ======================================================
// ACTIVACIÓN
// ======================================================

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        const oldCaches = keys.filter(
          (key) =>
            key.startsWith(CACHE_PREFIX) &&
            key !== SHELL_CACHE &&
            key !== RUNTIME_CACHE,
        );

        return Promise.all(
          oldCaches.map((key) => caches.delete(key)),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// ======================================================
// INTERCEPTAR SOLICITUDES
// ======================================================

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") {
    return;
  }

  const url = new URL(request.url);

  // No intervenir en solicitudes externas.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Nunca guardar información financiera de la API.
  if (
    url.pathname === "/api" ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // ====================================================
  // MANIFEST: CACHÉ PRIMERO
  // ====================================================

  if (url.pathname === "/manifest.json") {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request);

        if (cached) {
          return cached;
        }

        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(SHELL_CACHE);
            await cache.put(request, response.clone());
          }

          return response;
        } catch {
          return new Response("Manifest no disponible.", {
            status: 503,
          });
        }
      })(),
    );

    return;
  }

  // ====================================================
  // NAVEGACIÓN: RED PRIMERO, CACHÉ COMO RESPALDO
  // ====================================================

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(SHELL_CACHE);

            await cache.put(
              "/index.html",
              response.clone(),
            );
          }

          return response;
        } catch {
          const cached = await caches.match("/index.html");

          if (cached) {
            return cached;
          }

          return new Response(
            "No hay conexión. Conéctate a Internet para abrir Finanzas Personales.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
              },
            },
          );
        }
      })(),
    );

    return;
  }

  // ====================================================
  // ARCHIVOS ESTÁTICOS: CACHÉ PRIMERO
  // ====================================================

  if (!STATIC_FILE_PATTERN.test(url.pathname)) {
    return;
  }

  event.respondWith(
    (async () => {
      const cached = await caches.match(request);

      if (cached) {
        return cached;
      }

      try {
        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(RUNTIME_CACHE);

          await cache.put(
            request,
            response.clone(),
          );
        }

        return response;
      } catch {
        return new Response(
          "Recurso no disponible sin conexión.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
            },
          },
        );
      }
    })(),
  );
});