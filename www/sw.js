// Works without internet. Change the number whenever any file changes, so phones fetch the new version.
const CACHE = 'pathfinder-1';
const FILES = ['./', 'index.html', 'style.css', 'words.js', 'cloth.js', 'app.js', 'manifest.webmanifest', 'fonts/caladea-latin-400-normal.woff2', 'fonts/caladea-latin-400-italic.woff2', 'fonts/caladea-latin-700-normal.woff2', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request))); });
