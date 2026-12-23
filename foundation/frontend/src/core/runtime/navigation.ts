import { createContext, useContext, useSyncExternalStore } from 'react'

export const ServerPathContext = createContext<string | undefined>(undefined)

function subscribe(onChange: () => void): () => void {
  const ac = new AbortController()
  window.addEventListener('popstate', onChange, { signal: ac.signal })
  return () => ac.abort()
}

export function readPath(): string {
  // The static server adds a trailing slash to directory URLs.
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

const SITE_PATH_PARTS = /^(\/[^?#]*)(.*)$/
const FILE_NAME = /\.[^/]+$/

/**
 * The address a static host serves without a redirect. Every page is a directory with an index document, and a host answers the form without
 * the trailing slash with a 301 to the slash form, so every in-app link and history entry carries the slash. A query or fragment stays after it.
 * A path that names a file, or a value that is not a site path, is returned unchanged.
 */
export function directoryHref(href: string): string {
  const parts = SITE_PATH_PARTS.exec(href)
  if (!parts) return href
  const [, path, rest] = parts
  if (path.endsWith('/') || FILE_NAME.test(path)) return href
  return `${path}/${rest}`
}

export function navigate(path: string): void {
  window.history.pushState(null, '', directoryHref(path))
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Swaps the current history entry for `path` instead of adding a new one. For a redirect: the page that sent the visitor here never sits in back-history. */
export function replace(path: string): void {
  window.history.replaceState(null, '', directoryHref(path))
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** The current route. `serverPath` is the route a prerender is drawing; in the browser the route is read from the address. */
export function usePath(serverPath?: string): string {
  const contextPath = useContext(ServerPathContext)
  return useSyncExternalStore(subscribe, readPath, () => serverPath ?? contextPath ?? readPath())
}
