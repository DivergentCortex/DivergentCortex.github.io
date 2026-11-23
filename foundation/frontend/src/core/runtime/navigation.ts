import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void): () => void {
  const ac = new AbortController()
  window.addEventListener('popstate', onChange, { signal: ac.signal })
  return () => ac.abort()
}

function readPath(): string {
  return window.location.pathname
}

export function navigate(path: string): void {
  window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, readPath)
}
