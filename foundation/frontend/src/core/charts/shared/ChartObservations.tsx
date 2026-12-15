import { useId, type ReactNode } from 'react'
import { Table2 } from 'lucide-react'
import { Tooltip } from '../../components/Tooltip'
import './ChartObservations.css'

export function ChartObservations({ title, caption = 'Data table', children, selectable }: { title: string; caption?: string; children: ReactNode; selectable?: boolean }) {
  const id = useId()
  return <details className="cortex-chart-observations" onKeyDown={event => {
    if (event.key !== 'Escape' || !event.currentTarget.open) return
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.open = false
    event.currentTarget.querySelector('summary')?.focus()
  }}>
    <Tooltip text={title}>
      <summary aria-label={title} aria-controls={id}><Table2 aria-hidden="true" /><span>{caption}</span></summary>
    </Tooltip>
    <div className="cortex-chart-observations__panel">
      <div id={id} role="group" aria-label={title} tabIndex={selectable ? undefined : 0}>{children}</div>
    </div>
  </details>
}
