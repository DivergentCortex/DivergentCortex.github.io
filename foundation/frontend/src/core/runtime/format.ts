export function formatValue(value: unknown): string {
  if (value === null || value === undefined) return 'not reported'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}
