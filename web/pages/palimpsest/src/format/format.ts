import { log } from '@modules/tslogger/browser'

export const NOT_REPORTED = 'not reported'

export const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
export const SANS = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif"

export const T = {
  s1: '#5EE7FF',
  s2: '#9B6BFF',
  s3: '#7FD9A8',
  s4: '#A8A5C4',
  steelBright: '#ADA9C4',
  steel: '#8A8AA8',
  slate: '#2A2A3A',
  edge: '#6E6B85',
  elevated: '#1F1F2B',
  bloom: '#C4A8FF',
  luminous: '#9B6BFF',
  glowRest: 'rgba(155,107,255,0.25)',
  text: '#D6D6E6',
  ok: '#3DFFB0',
  warn: '#FFC93D',
  crit: '#FF4D6A',
  critBright: '#FF8FA3',
  sodium: '#FF9E1B',
} as const

export const PAL = [T.s1, T.s2, T.s3, T.s4, T.sodium] as const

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

export function formatAge(s: number | null | undefined): string {
  if (s == null || Number.isNaN(s)) return NOT_REPORTED
  return formatCount(s) + 's ago'
}

export function formatPercent(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return Number(v).toFixed(1) + '%'
}

/** A served percentage shown exactly as served, with the percent sign. */
export function formatSharePercent(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return NOT_REPORTED
  return `${v}%`
}

export async function copyPlainText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (error) {
    log(`Clipboard write failed, trying fallback: ${String(error)}`, 'warning')
  }

  let area: HTMLTextAreaElement | undefined
  try {
    area = document.createElement('textarea')
    area.value = text
    area.style.cssText = 'position:fixed;opacity:0;'
    document.body.appendChild(area)
    area.select()
    if (document.execCommand('copy')) return true
    log('Clipboard fallback returned failure', 'warning')
  } catch (error) {
    log(`Clipboard fallback failed: ${String(error)}`, 'warning')
  } finally {
    area?.remove()
  }
  return false
}
