import type { ReactNode } from 'react'
import './DataCard.css'

export function DataCardEvidenceRow({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-evidence-row">{children}</div>
}

export function DataCardStatsGrid({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-stats">{children}</div>
}

export function DataCardReadingRow({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-reading-row">{children}</div>
}
