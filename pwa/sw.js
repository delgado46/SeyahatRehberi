const CACHE_NAME = 'seyahat-rehberi-v8';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './data.js',
  './app.js',
  './manifest.json',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './images/hotels/hotel_boutique.jpg',
  './images/hotels/hotel_modern.jpg',
  './images/hotels/hotel_tokyo.jpg',
  './images/hotels/room_deluxe.jpg',
  './images/hotels/room_standard.jpg',
  './images/hotels/room_studio.jpg'
];

const EXTERNAL_PRECACHE = [
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(APP_SHELL);
      // Harita kütüphanesini çevrimdışı kullanım için arka planda önbelleğe al
      await Promise.allSettled(
        EXTERNAL_PRECACHE.map((url) =>
          fetch(url, { mode: 'cors' }).then((res) => {
            if (res && res.ok) return cache.put(url, res);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Canlı API çağrılarını önbelleğe alma
  if (
    url.hostname.includes('openai.com') ||
    url.hostname.includes('tavily.com') ||
    url.hostname.includes('mymemory.translated.net') ||
    url.hostname.includes('nominatim.openstreetmap.org')
  ) {
    return;
  }

  // Sayfa açılışı (iPhone Ana Ekranından uçak modunda açıldığında anında açılsın)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy));
          }
          return response;
        })
        .catch(() => caches.match('./index.html').then((res) => res || caches.match('./')))
    );
    return;
  }

  // Uygulama dosyaları ve harita bileşenleri için Cache-First + arka plan güncelleme
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const isLocal = url.origin === self.location.origin;
            const isLeafletOrTile =
              url.hostname.includes('unpkg.com') ||
              url.hostname.includes('tile.openstreetmap.org');
            if (isLocal || isLeafletOrTile) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
