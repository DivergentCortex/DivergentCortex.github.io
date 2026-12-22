import { servedValueState, type ValueState } from '../../components/StateValue'
import type { ChartColumns } from './chartTypes'

/** One entry of a served column: the column itself, or its item at `index` where the row serves an aligned array. */
export function servedAt(row: object, column: string, index?: number): unknown {
  const served = (row as Record<string, unknown>)[column]
  return Array.isArray(served) ? (index === undefined ? undefined : served[index]) : served
}

/**
 * The state the view serves beside a value, in `<column>_value_state` or in the column the page names. A
 * value without one has no state; the chart never works one out.
 */
export function servedStateOf(row: object, column: string, index?: number, stateColumn = `${column}_value_state`): ValueState | undefined {
  const served = servedAt(row, stateColumn, index)
  return typeof served === 'string' ? servedValueState(served) : undefined
}

/** A served limit a plot draws as a line: its value and the words that name it. */
export interface ServedLimit {
  value: number
  label: string
  state?: ValueState
}

/**
 * A served limit that holds for everything drawn. Rows that serve different limits have no one line to draw,
 * so they get none; each reading's served state still says which side of its own limit it is on.
 */
export function sharedLimit(rows: readonly object[], column: string): number | undefined {
  const served = new Set(rows.flatMap(row => (row as Record<string, unknown>)[column]).filter(value => typeof value === 'number'))
  const [limit] = served
  return served.size === 1 ? limit : undefined
}

/** The thresholds the view serves beside a value, by the fleet's names or in the columns the page names. */
export function servedThresholds<Row extends object>(rows: readonly Row[], columns: ChartColumns<Row>): ServedLimit[] {
  const named: readonly { column: string; label: string; state?: ValueState }[] = columns.thresholds ?? [
    { column: `${columns.value}_threshold`, label: 'threshold' },
    { column: `${columns.value}_warning_threshold`, label: 'warning', state: 'warning' },
    { column: `${columns.value}_critical_threshold`, label: 'critical', state: 'critical' },
  ]
  return named.flatMap(({ column, label, state }) => {
    const value = sharedLimit(rows, column)
    return value === undefined ? [] : [{ value, label, state }]
  })
}

/**
 * Fails on a column the page names and the rows do not carry, so a wrong name shows as a configuration error
 * rather than as a chart with a part missing. A column served as null is present.
 */
export function requireNamed(rows: readonly object[], named: readonly (string | undefined)[]) {
  if (rows.length === 0) return
  const absent = named.filter(column => column !== undefined && !rows.some(row => column in row))
  if (absent.length > 0) throw new Error(`The served rows have no column named ${[...new Set(absent)].join(', ')}.`)
}

/** Every column a chart's configuration names, required of its rows. */
export function requireColumns<Row extends object>(rows: readonly Row[], columns: ChartColumns<Row>) {
  requireNamed(rows, [columns.category, ...(columns.qualifiers ?? []),
    ...(columns.measures ? columns.measures.flatMap(measure => [measure.column, measure.state]) : [columns.value]),
    columns.series, columns.valueText, columns.state, columns.ceiling, ...(columns.thresholds ?? []).map(threshold => threshold.column),
    ...(columns.operands ?? []).map(operand => operand.column), columns.members?.column])
  const { members } = columns
  if (members) requireNamed(rows.flatMap(row => membersOf(row, members.column)), [members.name, members.value])
}

/** The items of a served list column, in the served order; a row served without a list has none. */
export function membersOf(row: object, column: string): Record<string, unknown>[] {
  const served = (row as Record<string, unknown>)[column]
  return Array.isArray(served) ? served as Record<string, unknown>[] : []
}
