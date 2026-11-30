import type { ReactNode } from 'react'
import { Meter } from './Meter'
import { RecessedWell } from './RecessedWell'
import './Breakdown.css'

/** A titled list of breakdown rows, such as the parts of a total. */
export function BreakdownSection({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="cortex-breakdown" aria-label={title}>
      <h3 className="cortex-breakdown__title">{title}</h3>
      {note && <p className="cortex-breakdown__note">{note}</p>}
      <ul className="cortex-breakdown__rows">{children}</ul>
    </section>
  )
}

interface BreakdownRowProps {
  label: string
  value: ReactNode
  detail?: ReactNode
  /** The row's served share of the total, drawn as a meter. */
  percent?: number | null
}

/** One part of a breakdown: its name and reading, an optional detail line and its share. */
export function BreakdownRow({ label, value, detail, percent }: BreakdownRowProps) {
  return (
    <li>
      <RecessedWell dataLabel="breakdown-row">
        <span className="cortex-breakdown__label">{label}</span>
        <span className="cortex-breakdown__value">{value}</span>
        {detail && <span className="cortex-breakdown__detail">{detail}</span>}
        {percent != null && <span className="cortex-breakdown__meter"><Meter percent={percent} label={`${label} share`} /></span>}
      </RecessedWell>
    </li>
  )
}
