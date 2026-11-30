import type { ReactNode } from 'react'
import { valueStateInk, type ValueState } from './StateValue'
import './LimitGauge.css'

/** A 240 degree arc, open at the bottom, and a smaller one inside it that carries the quarter ticks. */
const ARC = 'M 20.16 81 A 46 46 0 1 1 99.84 81'
const TICKS = 'M 28.82 76 A 36 36 0 1 1 91.18 76'

interface LimitGaugeProps {
  /** What the limit is, such as 5-hour or primary. */
  label: string
  /** The served percentage used, 0 to 100. The dial only draws it; no threshold is set here. */
  percent?: number | string | null
  /** The percentage as the page wants it read; shown in the dial. */
  display: ReactNode
  /** The served state of the reading: the arc takes its colour, warning and critical pulse, missing greys the dial. */
  valueState?: ValueState | null
  /** Small lines under the dial, such as when the window resets and how old the reading is. */
  notes?: readonly ReactNode[]
}

/** One limit's served percentage as a dial gauge. */
export function LimitGauge({ label, percent = null, display, valueState, notes = [] }: LimitGaugeProps) {
  const numeric = typeof percent === 'string' && percent.trim() !== '' ? Number(percent) : percent
  const reading = typeof numeric === 'number' && Number.isFinite(numeric) ? Math.min(100, Math.max(0, numeric)) : null
  const state = reading === null ? 'missing' : valueState ?? undefined
  return (
    <figure className="cortex-limit-gauge" data-value-state={state}>
      <span className="cortex-limit-gauge__dial" role={reading === null ? 'img' : 'meter'} aria-label={label}
        aria-valuemin={reading === null ? undefined : 0} aria-valuemax={reading === null ? undefined : 100} aria-valuenow={reading ?? undefined}>
        <svg viewBox="0 0 120 100" aria-hidden="true">
          <path d={ARC} pathLength={100} className="cortex-limit-gauge__track" />
          <path d={TICKS} pathLength={100} className="cortex-limit-gauge__ticks" />
          {reading !== null && (
            <path d={ARC} pathLength={100} className="cortex-limit-gauge__fill"
              style={{ stroke: valueStateInk[state ?? 'info'], strokeDasharray: `${reading} 100` }} />
          )}
        </svg>
        <span className="cortex-limit-gauge__value">{display}</span>
      </span>
      <figcaption className="cortex-limit-gauge__label">{label}</figcaption>
      {notes.map((note, index) => <span key={index} className="cortex-limit-gauge__note">{note}</span>)}
    </figure>
  )
}

/** A row of limit gauges that wraps and balances on its own. */
export function LimitGauges({ children }: { children: ReactNode }) {
  return <div className="cortex-limit-gauges">{children}</div>
}
