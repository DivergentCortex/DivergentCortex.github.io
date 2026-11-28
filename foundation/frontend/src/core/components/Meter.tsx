import type { CSSProperties } from 'react'
import { Pill } from './DataSurfaces'
import './Meter.css'

interface MeterProps {
  /** A served percentage, 0 to 100. */
  percent?: number | null
  fillColor?: string
  /** A second served percentage drawn as a tick on the track, e.g. the highest the value has been. */
  mark?: number | null
  /** What the meter measures and its supplied state, for assistive technology. */
  label: string
  /** A supplied warning state; the meter does not choose a threshold. */
  tone?: 'warning'
}

/** A served percentage as a filled track. The track only draws the number; it sets no thresholds of its own. */
export function Meter({ percent = null, mark = null, label, tone, fillColor }: MeterProps) {
  return (
    <span className="cortex-meter" role={percent === null ? 'img' : 'meter'} aria-label={label} aria-valuemin={percent === null ? undefined : 0} aria-valuemax={percent === null ? undefined : 100} aria-valuenow={percent ?? undefined}>
      <span className="cortex-meter__fill" data-tone={tone} style={{ '--meter': `${percent ?? 0}%`, background: fillColor } as CSSProperties} />
      {mark !== null && <span className="cortex-meter__mark" style={{ '--meter': `${mark}%` } as CSSProperties} />}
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
            <Pill>{share.label}</Pill> <span className="cortex-share__value">{share.display}</span>
          </span>
        ))}
      </span>
    </span>
  )
}
