import './ActivityStrip.css'

interface ActivityStripProps {
  /** Oldest first. `null` is a slot with no data. */
  values: ReadonlyArray<0 | 1 | null>
  tone: 'active' | 'muted'
  /** The accessible summary, e.g. "Terminal moved in 10 of the last 12 minutes". */
  label: string
  /** A smaller strip for dense rows. */
  compact?: boolean
}

/** One small bar per time slot: tall when there was activity, short when there was none. */
export function ActivityStrip({ values, tone, label, compact = false }: ActivityStripProps) {
  return (
    <span className="cortex-activity" role="img" aria-label={label} data-tone={tone} data-compact={compact || undefined}>
      {values.map((value, slot) => <span key={slot} className="cortex-activity__bar" data-value={value ?? 'none'} />)}
    </span>
  )
}
