import { useLayoutEffect, useRef } from 'react'

const STATE_KEY = 'cortexModalEntries'
const VIEWS_KEY = 'cortexModalViews'
const session = Date.now().toString(36)
let nextId = 0
export interface ModalView { key: string; value: string | readonly string[] }
const live = new Map<string, { path: string; back: () => void; view: () => ModalView | undefined }>()
const removed = new Set<string>()
let recheckPending = false

function entries(): string[] {
  const value: unknown = window.history.state?.[STATE_KEY]
  return Array.isArray(value) ? value : []
}

function savedViews(): Record<string, ModalView> {
  return window.history.state?.[VIEWS_KEY] ?? {}
}

/** Read a view from this history entry so refresh can reopen it with fresh data. */
export function readModalView(key: string): ModalView['value'] | undefined {
  const views = savedViews()
  const id = entries().reverse().find(entry => views[entry]?.key === key)
  return id === undefined ? undefined : views[id].value
}

function onPopState() {
  const [id, layer] = [...live.entries()].at(-1) ?? []
  if (!id || layer?.path !== window.location.pathname || entries().includes(id)) return
  const destination = window.history.state
  layer.back()
  // A pending action can refuse to dismiss. Keep its Back entry if it stayed open.
  window.requestAnimationFrame(() => {
    if (live.get(id) === layer && window.history.state === destination && window.location.pathname === layer.path) {
      push(id, layer.path, layer.view())
    }
  })
}

function push(id: string, path: string, view?: ModalView) {
  const stack = entries().filter(entry => live.get(entry)?.path === path)
  const existing = savedViews()
  const views = Object.fromEntries(stack.filter(entry => existing[entry]).map(entry => [entry, existing[entry]]))
  if (view) views[id] = view
  window.history.pushState({ ...window.history.state, [STATE_KEY]: [...stack, id], [VIEWS_KEY]: views }, '')
}

function prune() {
  if (recheckPending) return
  recheckPending = true
  queueMicrotask(() => {
    recheckPending = false
    const current = entries()
    let retained = current.length
    if (current.some(entry => removed.has(entry))) {
      // A refreshed stack may still hold history for a transient child that did not reopen.
      while (retained > 0 && !live.has(current[retained - 1])) retained -= 1
    }
    if (retained < current.length) window.history.go(retained - current.length)
    removed.clear()
  })
}

function remove(ids: string[]) {
  if (!ids.length) return
  for (const id of ids) {
    if (live.get(id)?.path === window.location.pathname) removed.add(id)
    live.delete(id)
  }
  if (!live.size) window.removeEventListener('popstate', onPopState)
  prune()
}

/** Back from an overview can also dismiss a drilldown rendered inside that overview. */
export function dismissTopModal(fallback: () => void) {
  const top = [...live.values()].at(-1)
  if (top?.path === window.location.pathname) top.back()
  else fallback()
}

/** One history entry per visible level. Local dismissals consume that level's entry as well. */
export function useModalHistory(depth: number, onBack: () => void, view?: ModalView) {
  const ids = useRef<string[]>([])
  const callback = useRef(onBack)
  const currentView = useRef(view)
  const revision = useRef(0)
  useLayoutEffect(() => { callback.current = onBack }, [onBack])
  useLayoutEffect(() => { currentView.current = view }, [view])

  useLayoutEffect(() => {
    const mounted = ++revision.current
    remove(ids.current.splice(depth))
    while (ids.current.length < depth) {
      const path = window.location.pathname
      const restore = currentView.current
      const saved = savedViews()
      const restoredId = restore && entries().find(entry =>
        !entry.startsWith(`${session}:`) && !live.has(entry) && saved[entry]?.key === restore.key)
      const id = restoredId || `${session}:${++nextId}`
      if (!restoredId) push(id, path, restore)
      if (!live.size) window.addEventListener('popstate', onPopState)
      live.set(id, { path, back: () => callback.current(), view: () => currentView.current })
      ids.current.push(id)
    }
    return () => queueMicrotask(() => {
      // StrictMode and depth changes re-enter the effect before this cleanup runs.
      if (mounted === revision.current) remove(ids.current.splice(0))
    })
  }, [depth])
}
