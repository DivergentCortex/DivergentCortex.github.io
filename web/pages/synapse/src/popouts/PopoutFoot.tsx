import type { ReactNode } from 'react'

/** A footer note with optional actions. */
export function PopoutFoot({ note, children }: { note: string; children?: ReactNode }) {
  return <div className="cortex-popout__foot-line">
    <span className="cortex-overview__subtitle cortex-popout__foot-note">{note}</span>
    {children}
  </div>
}
