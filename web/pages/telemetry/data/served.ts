import { servedValueState, type ValueState } from '@/core/components/StateValue'
import strings from '../config/page-text.json'
import type { ApiData, Row } from './types'

export const NOT_REPORTED: string = (strings as { not_reported?: string }).not_reported ?? 'not reported'

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })

/** The served rows of a route, or an empty list while it loads or when it failed. */
export function rowsOf<R = Row>(api: ApiData, route: string): R[] {
  return (api[route]?.rows ?? []) as R[]
}

export function firstRow(api: ApiData, route: string): Row | null {
  return rowsOf(api, route)[0] ?? null
}

/** A served value as text with its unit. Formatting only: the value is never rounded past what the view served. */
export function text(value: unknown, unit?: string): string {
  if (value === null || value === undefined || value === '') return NOT_REPORTED
  const body = typeof value === 'number' ? numberFormat.format(value) : String(value)
  if (!unit) return body
  return unit === '%' || unit.startsWith('°') ? `${body}${unit}` : `${body} ${unit}`
}

/** The band the view served for a value. A missing value reads as missing; a value the view gave no band reads as info. */
export function stateOf(row: Row | null, stateColumn: string | undefined, valueColumn?: string): ValueState {
  if (valueColumn && (row?.[valueColumn] === null || row?.[valueColumn] === undefined)) return 'missing'
  if (!stateColumn) return 'info'
  return servedValueState(row?.[stateColumn] as string | undefined) ?? 'info'
}

/** A served number for a gauge or bar, or null. */
export function percentOf(row: Row | null, column: string): number | null {
  const value = row?.[column]
  return typeof value === 'number' ? value : null
}
