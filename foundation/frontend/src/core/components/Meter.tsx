import type { CSSProperties } from 'react'
import { Pill } from './DataSurfaces'
import { RecessedWell } from './RecessedWell'
import { valueStateInk, type ValueState } from './StateValue'
import './Meter.css'

interface MeterProps {
  /** A served percentage, 0 to 100; with `max`, a served reading in its own unit. */
  percent?: number | string | null
  /** The served value at the full track, in the unit of `percent` and `mark`. The stylesheet places both against it. */
  max?: number | null
  fillColor?: string
  /** A second served value drawn as a tick on the track, e.g. the highest the value has been or a warning level. */
  mark?: number | null
  /** Several served limits, each a tick on the track. */
  marks?: readonly { label: string; value: number }[]
  /** What the meter measures and its supplied state, for assistive technology. */
  label: string
  /** A supplied warning state; the meter does not choose a threshold. */
  tone?: 'warning'
  /** The served state of the value the bar draws; the fill takes that state's colour, and warning and critical pulse. */
  valueState?: ValueState
}

/** A served value as a filled track. The track only draws the number; it sets no thresholds of its own. */
export function Meter({ percent = null, max = null, mark = null, marks = [], label, tone, fillColor, valueState }: MeterProps) {
  const numeric = typeof percent === 'string' && percent.trim() !== '' ? Number(percent) : percent
  const reading = typeof numeric === 'number' && Number.isFinite(numeric) ? numeric : null
  const place = (value: number) => max === null ? `${value}%` : `calc(${value} * 100% / ${max})`
  return (
    <span className="cortex-meter" role={reading === null ? 'img' : 'meter'} aria-label={label} aria-valuemin={reading === null ? undefined : 0} aria-valuemax={reading === null ? undefined : max ?? 100} aria-valuenow={reading ?? undefined}>
      <span className="cortex-meter__fill" data-tone={tone} data-value-state={valueState}
        style={{ '--meter': place(reading ?? 0), background: valueState ? valueStateInk[valueState] : fillColor } as CSSProperties} />
      {mark !== null && <span className="cortex-meter__mark" style={{ '--meter': place(mark) } as CSSProperties} />}
      {marks.map(limit => <span key={limit.label} className="cortex-meter__mark" style={{ '--meter': place(limit.value) } as CSSProperties} />)}
    </span>
  )
}

export interface Share {
  /** The field the value came from; also the React key. */
  id: string
  label: string
  /** The served value. The bar gives each part room in proportion to it. */
  value: number
  /** The value as the caller wants it read. */
  display: string
}

/**
 * Served values side by side as parts of one bar, with a key under it. Layout sizes the parts from the values.
 * Each part's share belongs in the source's SQL view and moves there when the source serves it.
 */
export function ShareBar({ shares, label }: { shares: readonly Share[]; label: string }) {
  return (
    <span className="cortex-share">
      <span className="cortex-share__bar" role="img" aria-label={label}>
        {shares.map((share, slot) => (
          <span key={share.id} className="cortex-share__part" data-slot={slot} title={`${share.label} ${share.display}`} style={{ flexGrow: share.value }} />
        ))}
      </span>
      <span className="cortex-share__key">
        {shares.map((share, slot) => (
          <span key={share.id} className="cortex-share__entry">
            <span className="cortex-share__dot" data-slot={slot} aria-hidden="true" />
            <Pill>{share.label}</Pill> <RecessedWell className="cortex-share__value">{share.display}</RecessedWell>
          </span>
        ))}
      </span>
    </span>
  )
}
