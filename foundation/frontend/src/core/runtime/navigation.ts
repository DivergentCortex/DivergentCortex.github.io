import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void): () => void {
  const ac = new AbortController()
  window.addEventListener('popstate', onChange, { signal: ac.signal })
  return () => ac.abort()
}

function readPath(): string {
  // The static server adds a trailing slash to directory URLs.
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

export function navigate(path: string): void {
  window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Swaps the current history entry for `path` instead of adding a new one. For a redirect: the page that sent the visitor here never sits in back-history. */
export function replace(path: string): void {
  window.history.replaceState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, readPath)
}
