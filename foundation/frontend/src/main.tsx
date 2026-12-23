import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import type { DehydratedState } from '@tanstack/react-query'
import { logError } from '@modules/tslogger/browser'
import '@/core/theme/base.css'
import { readPath } from '@/core/runtime/navigation'
import { App } from './App'

const root = document.getElementById('root') as HTMLElement
const hasQueryView = /[?&](?:area|scenario|workflow|open|p)=/.test(window.location.search)
const matchesRoute = !hasQueryView && root.hasChildNodes() && root.dataset.route === readPath()
const stateNode = matchesRoute ? document.getElementById('__CORTEX_QUERY_STATE__') : null
const dehydratedState = stateNode?.textContent ? JSON.parse(stateNode.textContent) as DehydratedState : undefined
if (dehydratedState?.queries) {
  const now = Date.now()
  for (const query of dehydratedState.queries) query.state.dataUpdatedAt = now
}
const app = (
  <StrictMode>
    <App dehydratedState={dehydratedState} />
  </StrictMode>
)

// A prerendered document names its route in data-route. When the address matches, hydrate the
// rendered markup (and any preloaded query cache) instead of replacing it.
if (matchesRoute) {
  hydrateRoot(root, app, {
    onRecoverableError: (error, info) => {
      logError(error, { source: 'hydrateRoot recoverable', componentStack: info.componentStack ?? undefined })
    },
  })
} else {
  root.replaceChildren()
  createRoot(root).render(app)
}
