const CACHE='nutrivista-v9';
const FILES=['./','./index.html','./nutrivision-demo.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener('fetch',event=>event.respondWith(caches.match(event.request).then(saved=>saved||fetch(event.request))));
