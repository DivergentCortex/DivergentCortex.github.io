import { useEffect, useRef, type ReactNode } from 'react'
import './OverviewModal.css'

interface OverviewDialogProps { title: string; view?: string; badge?: ReactNode; subtitle?: string; tools?: ReactNode; foot?: ReactNode; children: ReactNode; onClose: () => void }

/** An overview leaves the surrounding site navigation available. The badge and the subtitle sit beside the title, a view name lets a page size one dialog through data-view, and a foot is the footer line under the body. */
export function OverviewDialog({ title, view, badge, subtitle, tools, foot, children, onClose }: OverviewDialogProps) {
  const panel = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.preventDefault(); close.current() }
    }
    function onPointer(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Element) || panel.current?.contains(target)) return
      if (target.closest('.app-shell__sidebar, .app-shell__header')) return
      close.current()
    }
    const opener = document.activeElement
    panel.current?.focus({ preventScroll: true })
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer, true)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer, true)
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])

  return <>
    <div className="cortex-overview-backdrop" data-pass-through="" aria-hidden="true" />
    <div ref={panel} className="cortex-overview" data-view={view} role="dialog" aria-labelledby="overview-title" tabIndex={-1}>
      <div className="cortex-overview__head">
        <h2 className="cortex-overview__title" id="overview-title">{title}</h2>
        {badge}
        {subtitle && <span className="cortex-overview__subtitle">{subtitle}</span>}
        <div className="cortex-overview__tools">
          {tools}
          <button className="cortex-overview__close" type="button" onClick={onClose} aria-label="Close">×</button>
        </div>
      </div>
      <div className="cortex-overview__body">{children}</div>
      {foot && <footer className="cortex-overview__foot">{foot}</footer>}
    </div>
  </>
}
