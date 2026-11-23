import type { ReactNode } from 'react'
import './ChartObservations.css'

export function ChartObservations({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return <details className="cortex-chart-observations">
    <summary>{title}</summary>
    <ul id={id}>{children}</ul>
  </details>
}
