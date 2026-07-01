const CACHE_NAME = 'perfume-haven-v1';
const ASSETS = [
    './index.html',
    './style.css',
    './manifest.json',
    './assets/hero.jpg',
    './assets/oud_royale.jpg',
    './assets/citrus_breeze.jpg',
    './assets/rose_amour.jpg',
    './assets/midnight_amber.jpg',
    './assets/neroli_bliss.jpg',
    './assets/santal_silk.jpg',
    './assets/jasmine_dream.jpg',
    './assets/vanilla_woods.jpg'
];

// Install Event
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(ASSETS);
        }).then(() => self.skipWaiting())
    );
});

// Activate Event
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// Fetch Event (Network first, fall back to cache)
self.addEventListener('fetch', (event) => {
    // Avoid caching non-HTTP requests (like chrome extensions or schemes)
    if (!event.request.url.startsWith(self.location.origin)) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                // If network request succeeds, clone and store in cache
                if (response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return response;
            })
            .catch(() => {
                // If offline, fallback to cache
                return caches.match(event.request).then((cachedResponse) => {
                    if (cachedResponse) {
                        return cachedResponse;
                    }
                    // Fallback for pages
                    if (event.request.headers.get('accept').includes('text/html')) {
                        return caches.match('./index.html');
                    }
                });
            })
    );
});
