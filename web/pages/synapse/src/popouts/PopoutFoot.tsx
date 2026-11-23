import type { ReactNode } from 'react'
import '../styles/popouts.css'

/** A footer note with optional actions. */
export function PopoutFoot({ note, children }: { note: string; children?: ReactNode }) {
  return <div className="synapse-popouts__foot-line">
    <span className="cortex-overview__subtitle synapse-popouts__foot-note">{note}</span>
    {children}
  </div>
}
