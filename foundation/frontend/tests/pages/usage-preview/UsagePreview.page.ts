import entryAsset from '../../../../../web/pages/palimpsest/src/main.tsx?url'

async function prepareAssets(entry: URL) {
  const path = entry.pathname
  const source = path.slice(0, path.indexOf('/web/pages/palimpsest/src/main.tsx'))
  if (!source.startsWith('/@fs/')) throw new Error('The fixture cannot resolve the current Usage source.')
  const worker = new URL('./usagePreviewAssets.js', location.href)
  worker.searchParams.set('source', source)
  worker.searchParams.set('routing', 'usage-deck')
  await navigator.serviceWorker.register(worker, { scope: './' })

  const lifetime = new AbortController()
  try {
    await new Promise<void>((resolve, reject) => {
      const confirm = () => {
        if (navigator.serviceWorker.controller?.scriptURL === worker.href) resolve()
      }
      AbortSignal.timeout(5000).addEventListener('abort', () => {
        reject(new Error('The Usage preview could not activate its fixture worker.'))
      }, { once: true, signal: lifetime.signal })
      navigator.serviceWorker.addEventListener('controllerchange', confirm, { signal: lifetime.signal })
      confirm()
    })
  } finally {
    lifetime.abort()
  }
}

async function showUsage() {
  const entry = new URL(entryAsset, location.href)
  await prepareAssets(entry)
  await import(/* @vite-ignore */ entry.href)
}

showUsage().catch(error => {
  const root = document.getElementById('root')
  if (root) root.textContent = error instanceof Error ? error.message : 'The Usage preview could not load.'
})
