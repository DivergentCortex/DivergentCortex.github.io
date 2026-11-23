/** Display-only labels; raw dataset keys, coordinates and values stay unchanged. */
export function chartLabel(value: unknown, kind: 'category' | 'series' | 'observation', missingText?: string): string {
  if (value === null || value === undefined) return missingText ?? 'Missing ' + kind
  return String(value)
}
