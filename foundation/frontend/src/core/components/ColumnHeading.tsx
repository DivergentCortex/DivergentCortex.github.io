import type { ReactNode } from 'react'
import './ColumnHeading.css'

/** Raised label inside a column header. The parent table or feed owns alignment and semantics. */
export function ColumnHeading({ children }: { children: ReactNode }) {
  return <span className="cortex-column-heading">{children}</span>
}
