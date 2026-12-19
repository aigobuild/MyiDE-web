// MyiDE PWA service worker: offline app shell for the hosted web build (myide.dev / GitHub Pages).
// API traffic is always network-only and never cached. Relative to the registration scope so the
// same build works at a custom domain root or a project subpath.
const CACHE = 'myide-shell-v1'
const scope = self.registration.scope
const scoped = (path) => new URL(path, scope).href
const scopePath = new URL('./', scope).pathname
const apiPrefix = new URL('api/', scope).pathname
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'favicon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
].map(scoped)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') {
    return
  }
  const target = new URL(request.url)
  if (target.origin !== self.location.origin) {
    return
  }
  // API calls (status, agent streaming, engine, connections) are never cached.
  if (target.pathname === apiPrefix || target.pathname.startsWith(apiPrefix)) {
    return
  }
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            void caches.open(CACHE).then((cache) => cache.put(scoped('index.html'), copy))
          }
          return response
        })
        .catch(
          async () =>
            (await caches.match(scoped('index.html'))) ||
            (await caches.match(scoped('./'))) ||
            Response.error()
        )
    )
    return
  }
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached
      }
      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic' && target.pathname.startsWith(scopePath)) {
          const copy = response.clone()
          void caches.open(CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })
    })
  )
})
