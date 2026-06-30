const CACHE_NAME = 'rick-morty-v4';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/dashboard.html',
    '/css/styles.css',
    '/js/auth.js',
    '/js/api.js',
    '/js/app.js'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(STATIC_ASSETS);
        })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => name !== CACHE_NAME && name !== 'rick-morty-api-cache')
                    .map(name => caches.delete(name))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    // Para peticiones a la API, intentamos network primero, luego cache
    if (event.request.url.includes('rickandmortyapi.com')) {
        event.respondWith(
            fetch(event.request).then(response => {
                const clonedResponse = response.clone();
                caches.open('rick-morty-api-cache').then(cache => {
                    cache.put(event.request, clonedResponse);
                });
                return response;
            }).catch(() => {
                return caches.match(event.request);
            })
        );
    } else {
        // Para assets estáticos, cache primero, luego network
        event.respondWith(
            caches.match(event.request).then(response => {
                return response || fetch(event.request);
            })
        );
    }
});
