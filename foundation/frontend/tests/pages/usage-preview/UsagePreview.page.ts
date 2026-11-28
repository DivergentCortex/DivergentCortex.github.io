import entryAsset from '../../../../../web/pages/palimpsest/src/main.tsx?url'
import deckAsset from '../../../../../web/pages/palimpsest/src/controls/DeckSection.tsx?url'

async function prepareAssets(entry: URL) {
  const path = entry.pathname
  const source = path.slice(0, path.indexOf('/web/pages/palimpsest/src/main.tsx'))
  if (!source.startsWith('/@fs/')) throw new Error('The fixture cannot resolve the current Usage source.')
  const worker = new URL('./usagePreviewAssets.js', location.href)
  worker.searchParams.set('source', source)
  await navigator.serviceWorker.register(worker, { scope: './' })
  await navigator.serviceWorker.ready

  if (!navigator.serviceWorker.controller) {
    await new Promise<void>(resolve => {
      navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true })
    })
  }
}

function usePreviewDeck() {
  const map = document.createElement('script')
  map.type = 'importmap'
  map.textContent = JSON.stringify({
    imports: {
      [new URL(deckAsset, location.href).href]: new URL('./UsagePreviewDeck.tsx', location.href).pathname,
    },
  })
  document.head.append(map)
}

async function showUsage() {
  const entry = new URL(entryAsset, location.href)
  await prepareAssets(entry)
  const view = new URLSearchParams(location.search).get('view')
  if (view === 'ch1' || view === 'foundation') usePreviewDeck()
  await import(/* @vite-ignore */ entry.href)
}

showUsage().catch(error => {
  const root = document.getElementById('root')
  if (root) root.textContent = error instanceof Error ? error.message : 'The Usage preview could not load.'
})
