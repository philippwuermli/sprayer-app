// Speichert die ganze App auf dem Gerät, damit sie offline startet.
// 4e4a24a061 ändert sich mit jeder neuen App-Version, dadurch lädt der Browser sie neu.
const CACHE = 'sprayer-4e4a24a061';
const FILES = ['./', './manifest.webmanifest', './dose-180.png', './dose-192.png', './dose-512.png', './dose-rund-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('sprayer-') && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const wanted = request.mode === 'navigate' ? './' : request;
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(wanted, { ignoreSearch: true })).then((hit) => hit ?? fetch(request)));
});
