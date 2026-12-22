import type { TooltipComponentOption } from 'echarts'
import { tooltipSurface, type TooltipReading } from '../../components/Tooltip'
import type { ChartColumns } from './chartTypes'
import { chartLabel, observationReading } from './chartLabels'
import { membersOf, servedStateOf } from './valueSiblings'

/** Pixels between the pointer and its tooltip, and between a tooltip and the window's edge. */
const POINTER_GAP = 16
const WINDOW_EDGE = 8

/**
 * The colour a mark is drawn in. A bar is lit towards its value end, so its colour is the one it ends on; any
 * other blend, such as a flow between two nodes, has no colour of its own.
 */
function markColor(point: object): string | undefined {
  if (!('color' in point)) return undefined
  const { color } = point
  if (typeof color === 'string') return color
  if (!('seriesType' in point) || point.seriesType !== 'bar') return undefined
  return (color as { colorStops?: { color: string }[] } | null)?.colorStops?.at(-1)?.color
}

/** One served reading with its unit. A currency reading carries its sign, and a missing one has no unit. */
export function tooltipReading(observed: unknown, units: string, rest: Omit<TooltipReading, 'value' | 'unit' | 'missing'> = {}): TooltipReading {
  const missing = observed === null || observed === undefined
  return {
    ...rest,
    value: observationReading(observed, units),
    ...(!missing && units.toLowerCase() !== 'usd' && { unit: units }),
    missing,
  }
}

/** The heading over its readings; the ones that were not reported follow the reported ones. */
export function readingsSurface(heading: string, readings: readonly TooltipReading[]): HTMLElement {
  return tooltipSurface(heading, [...readings.filter(reading => !reading.missing), ...readings.filter(reading => reading.missing)])
}

/** The category heads the tooltip once; each series is a row keyed by its own colour and its served state. */
export function chartTooltip<Row>(columns: ChartColumns<Row>, units: string, _options?: { wrapColumns?: boolean }) {
  return (params: unknown): HTMLElement => {
    const points: unknown[] = Array.isArray(params) ? params : [params]
    let heading = ''
    const readings: TooltipReading[] = []
    for (const point of points) {
      // A category name cut short on its axis reads whole from its own tooltip, which carries only the name.
      if (point && typeof point === 'object' && 'componentType' in point && (point.componentType === 'xAxis' || point.componentType === 'yAxis')
        && 'value' in point) {
        heading ||= chartLabel(point.value, 'category')
        continue
      }
      if (!point || typeof point !== 'object' || !('data' in point)) continue
      const data = point.data
      const scalar = data === null || typeof data !== 'object'
      const row = data as Row
      const stateOf = (column: string, stateColumn?: string) => scalar || !row ? undefined : servedStateOf(row, column, undefined, stateColumn)
      heading ||= chartLabel(scalar && 'name' in point ? point.name : row?.[columns.category], 'category')
      if (columns.measures && !scalar) {
        // Grouped series share one row and arrive in measure order, so each point reads its own measure.
        const measure = columns.measures.find(entry => 'seriesName' in point && entry.label === point.seriesName)
        if (!measure) continue
        readings.push(tooltipReading(row[measure.column], measure.unit ?? units,
          { color: markColor(point), name: measure.label, state: stateOf(measure.column, measure.state) }))
        continue
      }
      readings.push(tooltipReading(scalar ? data : row[columns.valueText ?? columns.value], units, {
        color: markColor(point),
        ...(columns.series && { name: chartLabel(scalar && 'seriesName' in point ? point.seriesName : row?.[columns.series], 'series') }),
        state: stateOf(columns.value, columns.state),
      }))
      if (scalar) continue
      readings.push(...(columns.operands ?? []).map(operand =>
        tooltipReading(row[operand.column], operand.unit ?? units, { name: operand.label })))
      const { members } = columns
      if (members) readings.push(...membersOf(row as object, members.column).map(member =>
        tooltipReading(member[members.value], units, { name: chartLabel(member[members.name], 'category') })))
    }
    return readingsSurface(heading, readings)
  }
}

/**
 * Everything about a chart's tooltip but its words: no vendor box around the Foundation surface, and a place
 * beside the pointer that is always inside the window, however narrow the chart. The canvas applies it to
 * every chart, so a builder supplies only a trigger and a formatter.
 */
export function tooltipBox(chart: HTMLElement): TooltipComponentOption {
  return {
    confine: false,
    // A dialog is its own layer, so its charts keep their tooltips in it.
    appendTo: chart.closest<HTMLElement>('dialog, [role="dialog"]') ?? document.body,
    padding: 0,
    borderWidth: 0,
    backgroundColor: 'transparent',
    extraCssText: 'box-shadow:none',
    position: ([x, y], _params, _surface, _mark, { contentSize: [width, height] }) => {
      const box = chart.getBoundingClientRect()
      const within = (start: number, size: number, room: number) =>
        Math.max(WINDOW_EDGE, Math.min(start, room - size - WINDOW_EDGE))
      const right = box.left + x + POINTER_GAP
      const fits = right + width + WINDOW_EDGE <= window.innerWidth
      const left = within(fits ? right : box.left + x - POINTER_GAP - width, width, window.innerWidth)
      const top = within(box.top + y + POINTER_GAP, height, window.innerHeight)
      return [left - box.left, top - box.top]
    },
  }
}
