// Service Worker - Offline support & caching
const CACHE_NAME = 'yegetme-v2';
const CORE_ASSETS = [
    '/',
    '/index.html',
    '/styles/styles.css',
    '/auth-styles.css',
    '/firebase-config.js',
    '/auth-service.js',
    '/auth-handlers.js',
    '/data-service.js',
    '/history-service.js',
    '/styles/script.js'
];

self.addEventListener('install', (e) => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then(c => c.addAll(CORE_ASSETS).catch(err => console.warn('Cache add failed:', err)))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
        )).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (e) => {
    const url = new URL(e.request.url);

    // Don't cache firebase/API calls
    if (url.hostname.includes('firebase') ||
        url.hostname.includes('googleapis') ||
        url.hostname.includes('gstatic') ||
        e.request.method !== 'GET') {
        return;
    }

    // Network-first for HTML, cache-first for assets
    if (e.request.mode === 'navigate' || url.pathname.endsWith('.html')) {
        e.respondWith(
            fetch(e.request)
                .then(res => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
                    return res;
                })
                .catch(() => caches.match(e.request).then(r => r || caches.match('/index.html')))
        );
    } else {
        e.respondWith(
            caches.match(e.request).then(cached => {
                return cached || fetch(e.request).then(res => {
                    if (res.ok && res.type === 'basic') {
                        const clone = res.clone();
                        caches.open(CACHE_NAME).then(c => c.put(e.request, clone));
                    }
                    return res;
                });
            })
        );
    }
});