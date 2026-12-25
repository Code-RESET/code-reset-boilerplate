// ============================================================
// service-worker.js
// Cache básico de los archivos estáticos del shell (cache-first).
// Al agregar módulos nuevos, súmalos a CORE_ASSETS si quieres que
// funcionen offline. Subir CACHE_VERSION cada vez que cambies
// archivos base para forzar actualización en los teléfonos.
// ============================================================

const CACHE_VERSION = "code-reset-v2";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/styles.css",
  "./js/router.js",
  "./js/auth.js",
  "./js/config-real.js",
  "./js/errores.js",
  "./js/firebase-config.js",
  "./js/utils.js",
  "./js/modules/dashboard.js",
  "./assets/logo-code-reset.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

// En GitHub Pages todas las apps comparten dominio y, por lo tanto, cachés.
// El prefijo sale de la carpeta de la app (ej. "/mi-app/|"): así cada una
// solo lee y borra lo suyo, sin configurar nada en cada proyecto.
const CACHE_PREFIX = new URL(self.registration.scope).pathname + "|";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Solo archivos GET de esta app. Firebase y config de prueba van directo.
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.endsWith(".local.js")
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request, { cacheName: CACHE_NAME }).then((cached) => cached || fetch(event.request))
  );
});
