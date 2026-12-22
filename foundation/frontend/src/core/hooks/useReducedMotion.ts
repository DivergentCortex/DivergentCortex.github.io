import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void): () => void {
  const motion = window.matchMedia(QUERY)
  motion.addEventListener('change', onChange)
  return () => motion.removeEventListener('change', onChange)
}

function readPreference(): boolean {
  return window.matchMedia(QUERY).matches
}

/** True while the visitor asks for reduced motion; follows the setting when it changes. A prerender, which has no visitor, draws full motion; the browser corrects it on takeover. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, readPreference, () => false)
}
