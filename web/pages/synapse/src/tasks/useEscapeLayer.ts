import { useEffect, useRef } from 'react'

/**
 * Escape steps back one layer of the Tasks surface. The handler runs in the capture phase and stops the
 * event, so the overview dialog's own Escape close only sees the key once no layer is left to step back from.
 */
export function useEscapeLayer(active: boolean, onEscape: () => void) {
  const handler = useRef(onEscape)
  handler.current = onEscape
  useEffect(() => {
    if (!active) return
    const lifecycle = new AbortController()
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      handler.current()
    }, { capture: true, signal: lifecycle.signal })
    return () => lifecycle.abort()
  }, [active])
}
