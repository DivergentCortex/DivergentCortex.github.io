
const grouped = new Intl.NumberFormat('en-US')

/** Render a served count with thousands separators; the value itself is not changed. */
export function formatCount(value: string | number | null): string | number | null {
  return typeof value === 'number' ? grouped.format(value) : value
}
