import type { CSSProperties, ReactNode } from 'react'
import { valueStateInk, type ValueState } from './StateValue'
import './LimitGauge.css'

/** A 240 degree arc, open at the bottom, and a smaller one inside it that carries the quarter ticks. */
const ARC = 'M 20.16 81 A 46 46 0 1 1 99.84 81'
const TICKS = 'M 28.82 76 A 36 36 0 1 1 91.18 76'

/** A served limit drawn as a tick across the arc. */
export interface GaugeMark {
  label: string
  value: number
}

/** One zone of the scale, drawn on the track between two served numbers in the unit of `max`. A side left out runs to
 *  that end of the scale, and a critical zone continues a little past it, since anything beyond is critical too. */
export interface GaugeBand {
  state: 'good' | 'warning' | 'critical'
  from?: number
  to?: number
}

interface LimitGaugeProps {
  /** What the dial measures, such as 5-hour or CPU fan. */
  label: string
  /** The served reading, in the unit of `max`; a percentage when `max` is left out. No threshold is set here. */
  percent?: number | string | null
  /** The reading at the empty end of the arc. */
  min?: number
  /** The reading at the full arc. Both ends are printed under it. It is the dial's scale and never a limit. */
  max?: number
  /** The reading as the page wants it read; shown in the dial. */
  display: ReactNode
  /** The reading's unit, on its own line under `display`. */
  unit?: string
  /** Served limits, in the unit of `max`. Leave out what the source does not serve. */
  marks?: readonly GaugeMark[]
  /** Zones drawn on the track from served numbers. They are placed, never compared with the reading. */
  bands?: readonly GaugeBand[]
  /** The served state of the reading: the arc and the number take its colour, warning and critical pulse, missing greys
   *  the dial. */
  valueState?: ValueState | null
  /** Small lines under the dial, such as when the window resets and how old the reading is. */
  notes?: readonly ReactNode[]
}

/** One served reading as a dial gauge, with a zone and a tick for each served limit. Without a state the arc is violet. */
export function LimitGauge({ label, percent = null, min = 0, max, display, unit, marks = [], bands = [], valueState, notes = [] }: LimitGaugeProps) {
  const full = max ?? 100
  const numeric = typeof percent === 'string' && percent.trim() !== '' ? Number(percent) : percent
  const reading = typeof numeric === 'number' && Number.isFinite(numeric) ? numeric : null
  const state = reading === null ? 'missing' : valueState ?? undefined
  return (
    <figure className="cortex-limit-gauge" data-value-state={state}>
      <span className="cortex-limit-gauge__dial" role={reading === null ? 'img' : 'meter'} aria-label={label}
        aria-valuemin={reading === null ? undefined : min} aria-valuemax={reading === null ? undefined : full} aria-valuenow={reading ?? undefined}
        aria-valuetext={reading !== null && (state === 'warning' || state === 'critical') ? `${reading}${unit ? ` ${unit}` : ''}, ${state}` : undefined}>
        <svg viewBox="0 0 120 100" aria-hidden="true" style={{ '--min': min, '--full': full } as CSSProperties}>
          <path d={ARC} pathLength={100} className="cortex-limit-gauge__track" />
          {bands.map(({ state: zone, from, to }) => (
            <path key={`${zone} ${from} ${to}`} d={ARC} pathLength={100} className="cortex-limit-gauge__band" data-zone={zone}
              style={{ '--from': from ?? min, '--to': to ?? full } as CSSProperties} />
          ))}
          <path d={TICKS} pathLength={100} className="cortex-limit-gauge__ticks" />
          {reading !== null && (
            <path d={ARC} pathLength={100} className="cortex-limit-gauge__fill"
              style={{ '--reading': reading, '--state-ink': state && state !== 'info' ? valueStateInk[state] : undefined } as CSSProperties} />
          )}
          {bands.filter(band => band.state === 'critical').flatMap(band => [
            ...(band.from === undefined ? ['start'] : []), ...(band.to === undefined ? ['end'] : []),
          ]).map(end => <path key={end} d={ARC} pathLength={100} className="cortex-limit-gauge__beyond" data-end={end} />)}
          {marks.map(mark => (
            <line key={mark.label} x1={98} x2={114} y1={58} y2={58} className="cortex-limit-gauge__mark"
              style={{ '--mark': mark.value } as CSSProperties} />
          ))}
          {max !== undefined && <>
            <text x={18} y={98} className="cortex-limit-gauge__end">{min}</text>
            <text x={102} y={98} className="cortex-limit-gauge__end">{max}</text>
          </>}
        </svg>
        <span className="cortex-limit-gauge__value" data-fitted={max === undefined ? undefined : true}>
          {display}
          {unit && reading !== null && <span className="cortex-limit-gauge__unit">{unit}</span>}
        </span>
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
