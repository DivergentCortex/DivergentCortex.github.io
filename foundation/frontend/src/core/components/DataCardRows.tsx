import { ProviderName } from './ProviderName'
import type { CSSProperties, ReactNode } from 'react'
import { RecessedWell } from './RecessedWell'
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

/** One labelled figure in a DataCardStatsGrid. `ink` colours the value only, for a served state; `provider` gives the label its provider identity colour and animated mark. */
export function DataCardStat({ label, value, ink, provider }: { label: string; value: ReactNode; ink?: string; provider?: string | null }) {
  const text = typeof value === 'string' ? value : undefined
  return (
    <RecessedWell tone="quiet" stacked tooltip={text && `${label}: ${text}`} ariaLabel={text && `${label}: ${text}`}>
      <span className="cortex-data-card-stat__label">{provider ? <ProviderName provider={provider}>{label}</ProviderName> : label}</span>
      <span className="cortex-data-card-stat__value" tabIndex={0} style={ink ? { '--cortex-data-card-stat-ink': ink } as CSSProperties : undefined}>{value}</span>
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
