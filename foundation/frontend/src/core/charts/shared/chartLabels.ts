import { inDisplayUnit } from '../../format/displayUnits'
import { displayLabel } from '../../format/labels'

/** Display-only labels; raw dataset keys, coordinates and values stay unchanged. */
export function chartLabel(value: unknown, kind: 'category' | 'series' | 'observation'): string {
  if (value === null || value === undefined) return kind === 'observation' ? 'not reported' : 'Missing ' + kind
  return String(value)
}

/** A served name as the reader sees it. Where names are identifiers, `words` reads their underscores as spaces. */
export function servedName(value: unknown, kind: 'category' | 'series', words = false): string {
  const name = chartLabel(value, kind)
  return words ? displayLabel({}, name) : name
}

const grouped = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
/** Two decimals would print a reading under a hundredth as zero, so it keeps its first two digits instead. */
const HUNDREDTH = 0.01
const small = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 2 })
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 })

/** A served reading as printed on a bar, in a tooltip or in a data table: grouped digits, at most two decimals, a display unit's conversion (format/displayUnits), a currency sign for USD, "not reported" for a missing value. */
export function observationReading(value: unknown, units?: string): string {
  if (value === null || value === undefined) return 'not reported'
  const money = units?.toLowerCase() === 'usd'
  // A decimal or 64-bit column arrives as a string of digits and reads like any other number.
  const served = typeof value === 'string' && /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value
  if (typeof served !== 'number' || !Number.isFinite(served)) return String(value)
  const number = inDisplayUnit(served, units) as number
  if (money) return dollars.format(number)
  return number > -HUNDREDTH && number < HUNDREDTH ? small.format(number) : grouped.format(number)
}

/** A reading with its unit in one run of text: a currency sign before it, a percent sign against it, any other unit after a space. */
export function spelledReading(value: unknown, units: string): string {
  const reading = observationReading(value, units)
  if (value === null || value === undefined || units.toLowerCase() === 'usd') return reading
  return units === '%' ? `${reading}%` : `${reading} ${units}`
}
