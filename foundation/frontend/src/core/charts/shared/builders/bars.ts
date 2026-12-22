import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import { chartLabel, observationReading, spelledReading } from '../chartLabels'
import type { ChartInk } from '../chartTheme'
import type { ChartFace, PlotInput } from '../chartTypes'
import { servedStateOf, servedThresholds } from '../valueSiblings'

/** Categories a compact plot shows before it scrolls, with one bar and with grouped bars per category. */
const COMPACT_ROWS = 5
const COMPACT_GROUPED_ROWS = 3
/** The height a compact grouped plot keeps above its grid for the legend, in pixels. */
const COMPACT_LEGEND_HEIGHT = 24
/** The height one ranked row takes with its name beside the bar, in pixels. */
const ROW_HEIGHT = 28
/** The height one ranked row takes with its name above the bar, and what each further grouped bar adds. */
const STACKED_ROW = { height: 40, perBar: 13 }
/** A bar drawn under its name: its thickness and the gap to the name, in pixels. */
const STACKED_BAR = { width: 10, gap: 4 }
/** The widest a category name runs beside its bar before it wraps, in pixels. Above its bar it runs the plot's width. */
const NAME_BESIDE = 260

/** A card is too narrow to hold names beside its bars, so each name sits above its own bar. */
const namesAbove = (face?: ChartFace) => face === 'card' || face === 'short'

/** The height one ranked row takes, so a long ranking grows instead of crushing its bars. */
export const rankedRowHeight = (face: ChartFace | undefined, barsPerRow = 1) =>
  namesAbove(face) ? STACKED_ROW.height + (barsPerRow - 1) * STACKED_ROW.perBar : ROW_HEIGHT
/** The room a printed value takes past the longest bar of a ranking, in pixels. */
const VALUE_ROOM = 96
/** The same room where the value is printed with its unit and an operand. */
const SPELLED_ROOM = 200
/** The narrowest a name beside its bar runs, and the least room its bars keep, on a narrow chart, in pixels. */
const NAME_BESIDE_MIN = 96
const BAR_ROOM_MIN = 64
/** The gap ECharts keeps between a category name and its axis line, in pixels. */
const NAME_GAP = 8

/**
 * One bar per served row, or grouped bars per measure. A bar whose value has a served warning or critical
 * state takes that state's colour; nothing is coloured by a state the rows do not serve.
 */
export function bars<Row extends object>({ rows, columns, units, sizing, face, width, colorByCategory, upright = false, max, printed = !upright, spelled = false }: PlotInput<Row>, ink?: ChartInk): EChartsOption {
  const compact = sizing === 'compact'
  const { measures } = columns
  const shown = measures ? COMPACT_GROUPED_ROWS : COMPACT_ROWS
  const scrollable = compact && !upright && rows.length > shown
  const top = compact ? (measures ? COMPACT_LEGEND_HEIGHT : 4) : (measures ? '12%' : '6%')
  const above = !upright && namesAbove(face)
  const groupHeight = (measures?.length ?? 1) * STACKED_ROW.perBar - (STACKED_ROW.perBar - STACKED_BAR.width)
  const limits = measures || !ink ? [] : servedThresholds(rows, columns)
  const rule = limits.length > 0 && { markLine: { symbol: 'none', silent: true, animation: false, data: limits.map(limit => {
    const color = ink!.state(limit.state) ?? ink!.reference
    return { ...(upright ? { yAxis: limit.value } : { xAxis: limit.value }), lineStyle: { color, type: 'dashed' as const, width: 1 },
      label: { show: true, formatter: limit.label, position: 'insideEndTop' as const, color: ink!.text } }
  }) } }
  // A row with no reading has no bar to print a value at the end of, so it says so where its bar would start.
  const read = measures ? measures.map(measure => measure.column) : [columns.value]
  const unread = printed && !upright ? rows.flatMap((row, index) => read.every(column => (row[column] ?? null) === null) ? [index] : []) : []
  const missing = unread.length > 0 && { markPoint: { silent: true, animation: false, symbol: 'circle', symbolSize: 0,
    label: { show: true, position: 'right' as const, formatter: observationReading(null), ...(ink && { color: ink.reference }) },
    data: unread.map(index => ({ name: observationReading(null), coord: [0, index] })) } }
  const stateColor = (row: unknown, column: string) => {
    const named = measures ? measures.find(measure => measure.column === column)?.state : columns.state
    const state = row && typeof row === 'object' ? servedStateOf(row, column, undefined, named) : undefined
    return state === 'warning' || state === 'critical' ? ink?.state(state) : undefined
  }
  const bar = (column: string, text: string, unit: string, name?: string) => {
    const alarmed = rows.some(row => stateColor(row, column) !== undefined)
    return {
      type: 'bar' as const, ...(name && { name }),
      encode: upright ? { x: columns.category, y: column, itemName: columns.category } : { x: column, y: columns.category, itemName: columns.category },
      ...(above ? { barWidth: STACKED_BAR.width, barGap: '30%' } : compact && { barCategoryGap: '28%' }),
      ...(colorByCategory && { colorBy: 'data' as const }),
      ...(alarmed && { itemStyle: { color: ({ data, color }: { data?: unknown; color?: unknown }) => stateColor(data, column) ?? color as string } }),
      label: { show: printed, position: upright ? 'top' as const : 'right' as const,
        formatter: ({ data }: { data?: unknown }) => {
          const row = data as Record<string, unknown> | undefined
          const observed = row?.[text]
          if (spelled) return [spelledReading(observed, unit), ...(columns.operands ?? []).map(operand =>
            `${spelledReading(row?.[operand.column], operand.unit ?? units)} ${operand.label}`)].join(' · ')
          return text === column ? `${observationReading(observed, unit)}${unit === '%' ? '%' : ''}` : chartLabel(observed, 'observation')
        } },
      // One measure is one series, so its hovered bar stands alone; grouped bars bring their own measure forward.
      emphasis: { focus: measures ? 'series' as const : 'self' as const },
      ...rule,
      ...(column === read[0] && missing),
    }
  }
  // A fixed top splits in half: a third of 100 rounds to 30, which prints a 90 against the 100.
  const value = { type: 'value' as const, max, splitNumber: compact || max !== undefined ? 2 : 3, axisLabel: { hideOverlap: true } }
  const name = (entry: string) => chartLabel(entry, 'category')
  const grid = { outerBoundsMode: 'same' as const, outerBoundsContain: 'axisLabel' as const }
  const valueRoom = !printed ? 8 : spelled && columns.operands ? SPELLED_ROOM : VALUE_ROOM
  // On a narrow chart the names beside the bars give up width, so the bars and their values keep theirs. ECharts
  // reserves a wrapped name's whole unwrapped width, so a narrowed name is cut; the tooltip heading reads it whole.
  const nameBeside = width ? Math.max(NAME_BESIDE_MIN, Math.min(NAME_BESIDE, width - valueRoom - BAR_ROOM_MIN)) : NAME_BESIDE
  const narrowed = nameBeside < NAME_BESIDE
  const nameOverflow = narrowed ? 'truncate' as const : 'break' as const
  const nameTooltip = { show: true, formatter: chartTooltip(columns, units) }
  // Fitting the grid to its labels measures a cut name at its whole width, so a narrowed column of names is
  // given its own fixed room at the left instead.
  const besideGrid = narrowed ? { outerBoundsMode: 'none' as const, left: nameBeside + NAME_GAP } : { ...grid, left: 0 }
  return {
    ...(measures && { legend: { top: 0, left: 0 } }),
    grid: upright ? { ...grid, left: '2%', right: '3%', top: 32, bottom: 4 }
      : face ? { ...besideGrid, right: valueRoom, top: measures ? COMPACT_LEGEND_HEIGHT : 4, bottom: 4 }
        : { ...grid, left: '2%', right: scrollable ? '18%' : '14%', top, bottom: compact ? 4 : '6%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', formatter: chartTooltip(columns, units) },
    xAxis: upright ? { type: 'category', axisLabel: { hideOverlap: true, formatter: name } }
      : { ...value, show: !(face && printed) },
    yAxis: upright ? { ...value, name: units, nameTextStyle: { align: 'left' } } : { type: 'category', inverse: true,
      ...(narrowed && face && { triggerEvent: true, tooltip: nameTooltip }),
      // A name above its bar starts at the plot's edge, where the axis line would touch it.
      ...(above && { axisLine: { show: false }, axisTick: { show: false } }),
      axisLabel: { ...((compact || face) && { interval: 0 }),
        ...(above ? { inside: true, margin: 0, align: 'left' as const, verticalAlign: 'bottom' as const,
          padding: [0, 0, groupHeight / 2 + STACKED_BAR.gap, 0], width, overflow: 'truncate' as const }
          : face && { width: nameBeside, overflow: nameOverflow }),
        formatter: name } },
    ...(scrollable && {
      dataZoom: [
        { type: 'inside', yAxisIndex: 0, startValue: 0, endValue: shown - 1, zoomOnMouseWheel: false, moveOnMouseWheel: true },
        { type: 'slider', yAxisIndex: 0, startValue: 0, endValue: shown - 1, width: 8, right: 2, top, bottom: 18,
          brushSelect: false, showDetail: false, showDataShadow: false, handleSize: 0 },
      ],
    }),
    series: measures ? measures.map(measure => bar(measure.column, measure.column, measure.unit ?? units, measure.label)) :
      [bar(columns.value, columns.valueText ?? columns.value, units)],
  }
}
