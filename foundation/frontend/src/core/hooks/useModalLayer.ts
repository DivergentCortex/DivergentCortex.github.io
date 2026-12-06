import { useEffect, useRef } from 'react'

const FOCUSABLE = 'button:not(:disabled), a[href], select:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])'

/** Focus moves into a dialog, Tab stays inside it, Escape closes it when it can close, and focus returns to the opener on unmount. */
export function useModalLayer(onClose: (() => void) | null) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    const controller = new AbortController()
    const opener = document.activeElement
    const node = panel.current
    node?.focus({ preventScroll: true })
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && close.current) {
        event.preventDefault()
        close.current()
        return
      }
      if (event.key !== 'Tab' || !node) return
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (items.length === 0) { event.preventDefault(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }, { signal: controller.signal })
    return () => {
      controller.abort()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  return panel
}
