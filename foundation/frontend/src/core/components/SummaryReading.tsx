import type { StatusKey } from './icons/VisageIcons'
import { RecessedWell, type WellTone } from './RecessedWell'

export interface SummaryReadingProps {
  /** The read has not settled. */
  pending?: boolean
  /** The read failed, or the provider answered that it did. */
  failed?: boolean
  /** The served value; null or undefined on a settled read shows as not reported. */
  value: string | number | null | undefined
  /** The tone of a served value. Loading and failure carry their own. */
  tone?: WellTone
  statusIcon?: StatusKey
}

/** One value of a summary card in a toned well: loading, unavailable, not reported or the served value. */
export function SummaryReading({ pending = false, failed = false, value, tone = 'frost', statusIcon }: SummaryReadingProps) {
  if (pending) return <RecessedWell>loading</RecessedWell>
  if (failed) return <RecessedWell tone="critical" statusIcon="blocked">unavailable</RecessedWell>
  if (value == null) return <RecessedWell valueState="missing">{null}</RecessedWell>
  return <RecessedWell tone={tone} statusIcon={statusIcon}>{value}</RecessedWell>
}
