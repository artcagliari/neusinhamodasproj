const CACHE = 'neusinha-cache-v1'
const OFFLINE_URLS = ['/', '/manifest.webmanifest', '/images/fallback.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(OFFLINE_URLS)))
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached ?? fetch(event.request).catch(() => caches.match('/images/fallback.svg'))),
  )
})
