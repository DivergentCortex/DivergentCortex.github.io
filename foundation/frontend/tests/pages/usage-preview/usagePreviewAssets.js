const fixtureRoot = new URL(self.location.href).searchParams.get('source')
const assetPath = /^\/(?:brand-media\/|web\/pages\/palimpsest\/config\/)/

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (!fixtureRoot || event.request.method !== 'GET' || url.origin !== self.location.origin || !assetPath.test(url.pathname)) return
  url.pathname = fixtureRoot + url.pathname
  event.respondWith(fetch(new Request(url, event.request)))
})
