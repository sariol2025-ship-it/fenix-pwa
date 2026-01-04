/**
 * FENIX PWA Service Worker
 * 
 * Implementación siguiendo MÉTODO GUARDIÁN:
 * - Estrategia Network-First para autenticación
 * - Bypass de Firebase para sincronización en tiempo real
 * - Cache de activos estáticos solo
 * - Sin modificar ninguna lógica de la aplicación
 */

// Nombre del cache
const CACHE_NAME = 'fenix-pwa-v1';

// Archivos a cachear (solo HTML principal)
const CACHE_URLS = [
  './FENIX-1.9-CORREGIDO.html',
  './manifest.json'
];

// Dominios de Firebase que NO deben ser cacheados (sincronización en tiempo real)
const FIREBASE_DOMAINS = [
  'firestore.googleapis.com',
  'firebaseio.com',
  'googleapis.com',
  'firebasestorage.googleapis.com'
];

// Instalar Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('📦 [SW] Cache abierto para FENIX');
        return cache.addAll(CACHE_URLS).catch(err => {
          console.log('⚠️ [SW] Error cacheando, continuando...', err.message);
        });
      })
      .then(() => {
        console.log('✅ [SW] FENIX instalado correctamente');
        return self.skipWaiting();
      })
  );
});

// Activar Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => {
            console.log('🗑️ [SW] Eliminando cache antiguo:', name);
            return caches.delete(name);
          })
      );
    }).then(() => {
      console.log('✅ [SW] FENIX activado');
      return self.clients.claim();
    })
  );
});

// Interceptar solicitudes
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // GUARDIA 1: Si es Firebase, usar red directa (no cachear)
  const isFirebase = FIREBASE_DOMAINS.some(domain => url.hostname.includes(domain));
  if (isFirebase) {
    event.respondWith(
      fetch(event.request)
        .catch(() => {
          console.log('🌐 [SW] Firebase sin conexión, permitiendo fallo natural');
          return new Response(JSON.stringify({error: 'offline'}), {
            headers: {'Content-Type': 'application/json'}
          });
        })
    );
    return;
  }

  // GUARDIA 2: Si es autenticación o login, usar red directa
  if (url.pathname.includes('login') || url.pathname.includes('auth')) {
    event.respondWith(fetch(event.request));
    return;
  }

  // GUARDIA 3: Para solicitudes no GET, pasar directamente
  if (event.request.method !== 'GET') {
    event.respondWith(fetch(event.request));
    return;
  }

  // Estrategia: Network First, fallback a cache
  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Si la respuesta es válida, clonar y cachear
        if (response && response.status === 200 && response.type === 'basic') {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // Fallback a cache si está offline
        return caches.match(event.request).then(cachedResponse => {
          if (cachedResponse) {
            console.log('📦 [SW] Sirviendo desde cache:', url.pathname);
            return cachedResponse;
          }
          
          // Si no hay cache y es el HTML principal, devolver el HTML
          if (event.request.url.includes('FENIX-1.9-CORREGIDO.html')) {
            return caches.match('./FENIX-1.9-CORREGIDO.html');
          }
          
          return new Response('Offline', {status: 503});
        });
      })
  );
});

// Mensajes desde la aplicación
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
  if (event.data === 'getVersion') {
    event.ports[0].postMessage({version: CACHE_NAME});
  }
});
