const fixtureRoot = new URL(self.location.href).searchParams.get('source')
const assetPath = /^\/(?:brand-media\/|web\/pages\/palimpsest\/config\/)/
const deckPath = fixtureRoot + '/web/pages/palimpsest/src/controls/DeckSection.tsx'
const previewPage = new URL('./UsagePreview.html', self.location.href)
const previewDeck = new URL('./UsagePreviewDeck.tsx', self.location.href)

self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

async function serveDeck(event, url) {
  const client = await self.clients.get(event.clientId)
  const page = client && new URL(client.url)
  const mode = page?.searchParams.get('view')
  if (page?.pathname !== previewPage.pathname || (mode !== 'ch1' && mode !== 'foundation')) {
    return fetch(event.request)
  }

  const replacement = new URL(previewDeck)
  replacement.search = url.search
  return Response.redirect(replacement.href)
}

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (!fixtureRoot || event.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (url.pathname === deckPath && event.request.destination === 'script'
      && !url.searchParams.has('reference') && !url.searchParams.has('url')) {
    event.respondWith(serveDeck(event, url))
  } else if (assetPath.test(url.pathname)) {
    url.pathname = fixtureRoot + url.pathname
    event.respondWith(fetch(new Request(url, event.request)))
  }
})
