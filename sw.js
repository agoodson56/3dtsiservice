/* Maintenance release 2026-12-01: Service Worker Self-Destruct
   This replaces the old caching SW to clear all cached content
   and unregister itself, ensuring visitors always get fresh pages. */

// Clear all caches immediately on install
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.keys().then((names) => {
            return Promise.all(names.map((name) => caches.delete(name)));
        })
    );
});

// Take over immediately and unregister
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((names) => {
            return Promise.all(names.map((name) => caches.delete(name)));
        }).then(() => {
            return self.registration.unregister();
        }).then(() => {
            return self.clients.matchAll();
        }).then((clients) => {
            clients.forEach((client) => client.navigate(client.url));
        })
    );
});
