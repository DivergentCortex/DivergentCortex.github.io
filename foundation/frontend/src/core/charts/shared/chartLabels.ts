/** Display-only labels; raw dataset keys, coordinates and values stay unchanged. */
export function chartLabel(value: unknown, kind: 'category' | 'series' | 'observation'): string {
  if (value === null || value === undefined) return 'Missing ' + kind
  return String(value)
}

const grouped = new Intl.NumberFormat('en-US', { maximumFractionDigits: 6 })
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 })

/** A served reading as printed in a tooltip or data table: grouped digits, a currency sign for USD, "not reported" for a missing value. */
export function observationReading(value: unknown, units?: string): string {
  if (value === null || value === undefined) return 'not reported'
  // A decimal column may arrive as a string of digits; a USD reading of it still prints as money.
  const money = units?.toLowerCase() === 'usd'
  const number = money && typeof value === 'string' && value.trim() !== '' ? Number(value) : value
  if (typeof number !== 'number' || !Number.isFinite(number)) return String(value)
  return money ? dollars.format(number) : grouped.format(number)
}
