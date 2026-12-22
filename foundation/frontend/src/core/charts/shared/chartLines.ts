import type { ValueState } from '../../components/StateValue'
import { displayLabel } from '../../format/labels'
import { chartLabel } from './chartLabels'
import type { ChartColumns, ChartMeasure, PreparedPoint, SeriesConfig } from './chartTypes'
import { servedAt, servedStateOf } from './valueSiblings'

/** One drawn line: its reading name, and one entry per category of the shared axis. */
export interface ChartLine<Row extends object> {
  name: string
  /** The measure's own unit, where it is not the chart's. */
  unit?: string
  reference: boolean
  /** The served series value, which names an identity such as a provider. */
  identity: string
  values: (number | null)[]
  states: (ValueState | undefined)[]
  points: (PreparedPoint<Row> | undefined)[]
}

export interface ChartLines<Row extends object> {
  categories: string[]
  lines: ChartLine<Row>[]
}

/** A served number; a decimal column may arrive as its digits in a string. */
function plotted(served: unknown): number | null {
  const number = typeof served === 'string' && served.trim() !== '' ? Number(served) : served
  return typeof number === 'number' && Number.isFinite(number) ? number : null
}

/**
 * A name of its own for every line. Two served series can read alike, and a chart that keys on the name would
 * draw them as one, so each of them adds its served identity, or its place where that is the same too.
 */
function distinctNames<Row extends object>(lines: readonly ChartLine<Row>[]): ChartLine<Row>[] {
  const taken = new Set<string>()
  return lines.map((line, place) => {
    const shared = lines.some((other, at) => at !== place && other.name === line.name)
    const named = shared && line.identity && line.identity !== line.name ? `${line.name} (${line.identity})` : line.name
    const name = taken.has(named) ? `${named} (${place + 1})` : named
    taken.add(name)
    return name === line.name ? line : { ...line, name }
  })
}

/**
 * Served rows as lines over one category axis. A row holds either one reading, with its series named in
 * `columns.series`, or a whole series as aligned arrays in the category and value columns; array rows share
 * the first row's categories, by position, so a clock that repeats keeps both samples. Nothing is computed: a
 * category without a reading stays null. `newestFirst` says how the rows are served; the axis reads oldest first.
 */
export function chartLines<Row extends object>(rows: readonly Row[], columns: ChartColumns<Row>,
  series: readonly SeriesConfig[] = [], newestFirst = false): ChartLines<Row> {
  const labels = new Map(series.map(entry => [entry.id, entry.label]))
  const measures: readonly Partial<ChartMeasure<Row>>[] = columns.measures ?? [{ column: columns.value }]
  const arrays = rows.length > 0 && rows.every(row => Array.isArray(row[columns.category]))
  const lines = new Map<string, ChartLine<Row>>()
  const lineOf = (row: Row, position: number, measure: Partial<ChartMeasure<Row>>) => {
    const identity = columns.series ? chartLabel(row[columns.series], 'series') : ''
    // An array row is a whole line, so two rows that share a name stay two lines.
    const key = JSON.stringify([arrays ? position : identity, measure.label])
    const line = lines.get(key) ?? { name: measure.label ?? labels.get(identity) ?? (columns.words ? displayLabel({}, identity) : identity), unit: measure.unit,
      reference: measure.reference ?? false, identity, values: [], states: [], points: [] }
    lines.set(key, line)
    return line
  }
  const served = arrays ? (rows[0][columns.category] as unknown[]).map(entry => chartLabel(entry, 'category'))
    : [...new Set(rows.map(row => chartLabel(row[columns.category], 'category')))]
  const categories = newestFirst ? served.reverse() : served
  const places = new Map(categories.map((category, place) => [category, place]))
  rows.forEach((row, position) => {
    for (const measure of measures) {
      const line = lineOf(row, position, measure)
      const column = measure.column!
      const put = (place: number, index?: number) => {
        const value = servedAt(row, column, index) ?? null
        line.values[place] = plotted(value)
        line.states[place] = servedStateOf(row, column, index, columns.measures ? measure.state : columns.state)
        line.points[place] = { row, index: index ?? position, category: categories[place], value }
      }
      if (arrays) categories.forEach((_, place) => put(place, newestFirst ? categories.length - 1 - place : place))
      else put(places.get(chartLabel(row[columns.category], 'category'))!)
    }
  })
  return { categories, lines: distinctNames([...lines.values()]).map(line => ({ ...line,
    values: categories.map((_, place) => line.values[place] ?? null) })) }
}

/** The same lines from the first category any of them has a reading for, so an empty lead-in takes no room. */
export function fromFirstReading<Row extends object>({ categories, lines }: ChartLines<Row>): ChartLines<Row> {
  const first = categories.findIndex((_, place) => lines.some(line => line.values[place] !== null))
  if (first < 1) return { categories, lines }
  return { categories: categories.slice(first), lines: lines.map(line => ({ ...line,
    values: line.values.slice(first), states: line.states.slice(first), points: line.points.slice(first) })) }
}
