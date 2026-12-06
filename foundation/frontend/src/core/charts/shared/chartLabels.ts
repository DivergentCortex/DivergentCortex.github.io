/** Display-only labels; raw dataset keys, coordinates and values stay unchanged. */
export function chartLabel(value: unknown, kind: 'category' | 'series' | 'observation'): string {
  if (value === null || value === undefined) return 'Missing ' + kind
  return String(value)
}
