export interface CaptureLocation {
  file: string
  keys: string[]
}

/** Select the configured response without changing its keys or values. */
export function selectCapture(document: unknown, keys: readonly string[]): unknown {
  let current = document
  for (const key of keys) {
    if (current === null || typeof current !== 'object' || !(key in current)) {
      throw new Error(`Captured response is missing ${key}`)
    }
    current = (current as Record<string, unknown>)[key]
  }
  return current
}
