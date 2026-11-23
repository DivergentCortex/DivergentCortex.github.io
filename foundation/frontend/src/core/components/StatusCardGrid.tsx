import type { ReactNode } from 'react'
import './StatusCardGrid.css'

export function StatusCardGrid({ children }: { children: ReactNode }) {
  return <section className="status-card-grid">{children}</section>
}
