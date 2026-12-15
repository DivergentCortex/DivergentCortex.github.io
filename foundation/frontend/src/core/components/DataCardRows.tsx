import { ProviderName } from './ProviderName'
import type { CSSProperties, ReactNode } from 'react'
import { RecessedWell } from './RecessedWell'
import './DataCard.css'

export function DataCardEvidenceRow({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-evidence-row">{children}</div>
}

/** A grid of figures. `holdHeight` keeps every row at its own height in a column that runs short, such as a long dialog. */
export function DataCardStatsGrid({ children, holdHeight = false }: { children: ReactNode; holdHeight?: boolean }) {
  return <div className="cortex-data-card-stats" data-hold-height={holdHeight || undefined}>{children}</div>
}

export function DataCardReadingRow({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-reading-row">{children}</div>
}

/** One labelled figure in a DataCardStatsGrid. `ink` colours the value only, for a served state; `provider` gives the label its provider identity colour and animated mark; `note` is a meter or short qualifier under the value. */
export function DataCardStat({ label, value, ink, provider, note }: { label: string; value: ReactNode; ink?: string; provider?: string | null; note?: ReactNode }) {
  const text = typeof value === 'string' ? value : undefined
  return (
    <RecessedWell tone="quiet" stacked tooltip={text && `${label}: ${text}`} ariaLabel={text && `${label}: ${text}`}>
      <span className="cortex-data-card-stat__label">{provider ? <ProviderName provider={provider}>{label}</ProviderName> : label}</span>
      <span className="cortex-data-card-stat__value" tabIndex={0} style={ink ? { '--cortex-data-card-stat-ink': ink } as CSSProperties : undefined}>{value}</span>
      {note}
    </RecessedWell>
  )
}

/** A served explanation under a card's chart: its label above its text, across the card. */
export function DataCardNote({ label, children }: { label: string; children: ReactNode }) {
  return (
    <RecessedWell tone="frost" utilityIcon="evidence" stacked className="cortex-data-card-note">
      <span className="cortex-data-card-note__label">{label}</span>
      <span className="cortex-data-card-note__text">{children}</span>
    </RecessedWell>
  )
}

/** Marks a card whose figures are example data, with the reason in its tooltip. */
export function DataCardExample({ why }: { why?: string }) {
  return (
    <RecessedWell tone="warning" statusIcon="attention" tooltip={why} ariaLabel={why ? `example: ${why}` : 'example'}>
      <span>example</span>
    </RecessedWell>
  )
}

/** The fixed-height, non-interactive slot a card's mini chart draws into. */
export function DataCardChart({ children }: { children: ReactNode }) {
  return <div className="cortex-data-card-chart">{children}</div>
}
