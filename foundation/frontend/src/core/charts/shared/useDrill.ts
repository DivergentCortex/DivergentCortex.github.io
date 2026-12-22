import { useState } from 'react'
import type { Coordinate } from './chartTypes'

/** The served keys a selection carries. Where a row holds aligned arrays, `index` picks the sample clicked. */
export function selectCoordinates<Row>(row: Row, keys: readonly (keyof Row)[], index = 0): Coordinate {
  const selected: Record<string, string | number | boolean | null> = {}
  for (const key of keys) {
    const served: unknown = row[key]
    const value: unknown = Array.isArray(served) ? served[index] : served
    if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) {
      selected[String(key)] = value as string | number | boolean | null
    }
  }
  return selected
}

export function drillSource(source: string, frames: readonly Coordinate[], keys: readonly string[], filters: Coordinate = {}): string | null {
  const parameters = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== null) parameters.set(key, String(value))
  }
  for (const key of keys) {
    const frame = frames.slice().reverse().find(frame => Object.hasOwn(frame, key))
    if (!frame || frame[key] === null || frame[key] === '') return null
    parameters.set(key, String(frame[key]))
  }
  const query = parameters.toString()
  return query ? source + (source.includes('?') ? '&' : '?') + query : source
}

export function useDrill() {
  const [frames, setFrames] = useState<readonly Coordinate[]>([])
  return {
    frames,
    advance: (frame: Coordinate) => setFrames(previous => [...previous, frame]),
    back: () => setFrames(previous => previous.slice(0, -1)),
    close: () => setFrames([]),
  }
}
