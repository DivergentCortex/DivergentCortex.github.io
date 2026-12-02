import { NOT_REPORTED } from '@/core/format/missing'
export { NOT_REPORTED }
/** The quiet fill on every other row of a served table; a token, never a raw colour. */
export const ROW_STRIPE = 'color-mix(in srgb, var(--cortex-surface-elevated) 35%, transparent)'

export { MONO, PAL, T } from '@/core/charts/spec/specPalette'
export const SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"

export function formatTokens(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return formatCount(v)
}

export function formatCount(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return v.toLocaleString('en-US')
}

export function formatUsd(v: number | string | null | undefined): string {
  if (v == null || v === '') return NOT_REPORTED
  const n = Number(v)
  if (Number.isNaN(n)) return NOT_REPORTED
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** A served enum or id as screen text: underscores read as spaces; the served value is untouched. */
export function formatLabel(v: string | null | undefined): string {
  if (v == null || v === '') return NOT_REPORTED
  return v.replace(/_/g, ' ')
}

/** Served money value shown beside its display form, for field tables. */
export function formatUsdWithServed(v: number | string | null | undefined): string {
  if (v == null || v === '' || Number.isNaN(Number(v))) return NOT_REPORTED
  return `${formatUsd(v)} · served ${v}`
}

/** Pricing coverage as the two served counts, so a partial cost is not read as the total. */
export function formatPricedCoverage(priced: number | null | undefined, unpriced: number | null | undefined): string {
  if (priced == null || unpriced == null) return NOT_REPORTED
  return `${formatCount(priced)} models priced · ${formatCount(unpriced)} unpriced`
}

export { formatAge, formatAgeMinutes } from '@/core/format/age'
export { formatLocalTimestamp } from '@/core/format/timestamp'

export function formatPercent(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return Number(v).toFixed(1) + '%'
}

/** A served percentage shown exactly as served, with the percent sign. */
export function formatSharePercent(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return `${v}%`
}


