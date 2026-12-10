// Service worker de la Calculadora de Hallacas.
// Al instalar la app, guarda los archivos para usarla sin internet.
// Si cambias los archivos de la página, sube la VERSIÓN (v1 → v2)
// para que los teléfonos descarguen la nueva.
const VERSION = 'hallacas-v3';
const ARCHIVOS = [
  './',
  'index.html',
  'styles.css',
  'app.js',
  'chispa-navidad.png',
  'hallaca-navidad.png',
  'favicon.png',
  'favicon.ico',
  'apple-touch-icon.png',
  'manifest.webmanifest',
];

self.addEventListener('install', (evento) => {
  evento.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(
        claves.filter((clave) => clave !== VERSION).map((clave) => caches.delete(clave))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return;

  // La página: intenta internet primero; si no hay, usa la guardada.
  if (request.mode === 'navigate') {
    evento.respondWith(
      fetch(request).then((respuesta) => {
        const copia = respuesta.clone();
        caches.open(VERSION).then((cache) => cache.put(request, copia));
        return respuesta;
      }).catch(() => caches.match(request).then((guardada) => guardada || caches.match('index.html')))
    );
    return;
  }

  // Lo demás (CSS, JS, imágenes): usa lo guardado; si no está, lo baja.
  evento.respondWith(
    caches.match(request).then((guardada) => guardada || fetch(request).then((respuesta) => {
      const copia = respuesta.clone();
      caches.open(VERSION).then((cache) => cache.put(request, copia));
      return respuesta;
    }))
  );
});
