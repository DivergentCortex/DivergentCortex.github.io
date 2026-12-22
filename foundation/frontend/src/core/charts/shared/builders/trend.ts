import type { EChartsOption, LineSeriesOption } from 'echarts'
import { observationReading } from '../chartLabels'
import type { ChartLines, ChartLine } from '../chartLines'
import { wash, type ChartInk } from '../chartTheme'
import type { SeriesSlot, TrendParts } from '../chartTypes'
import { columnLegend, directLabels, panelGrid, panelsHeight, rowLegend, smallMultiples } from '../seriesIdentity'
import { readingsSurface, tooltipReading } from '../tooltip'
import { servedAt, type ServedLimit } from '../valueSiblings'

/** Past this many series a colour alone no longer names a line, so each line carries its name. */
const COLOR_NAMED_SERIES = 4
/** Past this many overlaid series the lines are unreadable in one plot. */
const SHARED_PLOT_SERIES = 12
/** More names than this take too many lines above the plot. */
const LEGEND_ROW_SERIES = 6
/** The room the unit takes at the left of a one-line legend, in pixels. */
const UNIT_ROOM = 48
/** How much of the fill a line keeps once more lines share the plot than there are colours. */
const CROWDED_FILL = 0.4
/** Past this many categories a symbol on every sample hides the line. */
const SYMBOL_CATEGORIES = 31
/** Marks of identity once every colour is used: the next line style, then the next symbol. */
const LINE_STYLES = ['solid', 'dashed', 'dotted'] as const
const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond', 'emptyCircle', 'emptyRect'] as const

/** How a trend names its series: one panel each, at the line ends, in columns below, in one row, or not at all. */
export type TrendNaming = 'panels' | 'lineEnds' | 'columns' | 'row' | 'none'

export function trendNaming(series: number, { stack = false, panels, legend = 'auto' }: TrendParts): TrendNaming {
  if (panels) return 'panels'
  if (legend === 'none' || series < 2) return 'none'
  if (legend === 'row') return series <= LEGEND_ROW_SERIES ? 'row' : 'none'
  if (series > SHARED_PLOT_SERIES) return stack || panels === false ? 'columns' : 'panels'
  return stack || series > COLOR_NAMED_SERIES ? 'lineEnds' : 'row'
}

/** The height the chart needs when its names take more room than its sizing gives. */
export function trendHeight(naming: TrendNaming, names: readonly string[], width: number): number | undefined {
  if (naming === 'columns' && width > 0) return columnLegend(names, width).height
  return naming === 'panels' ? panelsHeight(names.length, panelGrid(names, width || undefined)) : undefined
}

/** Each line's colour: its provider's identity, or the next of the stack or series colours. */
function lineColors<Row extends object>(lines: readonly ChartLine<Row>[], ink: ChartInk, { stack, identity }: TrendParts, seriesSlot: SeriesSlot): string[] {
  const palette = stack ? ink.stack : ink.series
  return lines.map((line, index) => {
    if (line.reference) return ink.reference
    return (identity === 'provider' ? ink.provider(line.identity) : undefined) ?? palette[(index + seriesSlot - 1) % palette.length]
  })
}

export interface TrendInput<Row extends object> {
  data: ChartLines<Row>
  units: string
  title: string
  naming: TrendNaming
  parts: TrendParts
  /** Finer lines and only the first and last category, for a card face. */
  compact?: boolean
  thresholds: readonly ServedLimit[]
  ceiling?: number
  operands?: readonly { column: string; label: string; unit?: string }[]
  width: number
}

/** Lines, or one stack, over a shared category axis, drawn exactly as served. */
export function trend<Row extends object>({ data, units, title, naming, parts, compact = false, thresholds, ceiling, operands = [], width }: TrendInput<Row>, ink: ChartInk): EChartsOption {
  const { categories, lines } = data
  const { stack = false, axes = true, seriesSlot = 1, points = false, marks = [], max } = parts
  const names = lines.map(line => line.name || title)
  const colors = lineColors(lines, ink, parts, seriesSlot)
  // Lines stay solid until the colours run out; the line style then tells two lines of one colour apart.
  const bands = stack ? ink.stack.length : ink.series.length
  // Fills add up, so past a few lines they are thin, and past a readable overlay there are none.
  const fill = (color: string) => !stack && lines.length > SHARED_PLOT_SERIES ? 'transparent'
    : wash(color, stack || lines.length <= ink.series.length ? 1 : CROWDED_FILL)
  const tooltip: EChartsOption['tooltip'] = { trigger: 'axis', formatter: params => {
    const hovered = (Array.isArray(params) ? params : [params]).filter(point => lines[point.seriesIndex ?? -1])
    const at = hovered[0]?.dataIndex ?? 0
    const readings = hovered.map(point => {
      const index = point.seriesIndex!
      const line = lines[index]
      return tooltipReading(line.points[at]?.value, line.unit ?? units, { color: colors[index], name: names[index], state: line.states[at] })
    })
    const only = lines.length === 1 ? lines[0].points[at] : undefined
    return readingsSurface(categories[at] ?? '', [...readings, ...(only ? operands.map(operand =>
      tooltipReading(servedAt(only.row, operand.column, only.index), operand.unit ?? units, { name: operand.label })) : [])])
  } }
  // Each panel is named by its own title, so panels take no legend.
  if (naming === 'panels') {
    return { tooltip, color: colors,
      ...smallMultiples(lines.map((line, index) => ({ name: names[index], values: line.values, fill: wash(colors[index]) })), categories, units, ceiling, width || undefined) }
  }
  const ends = naming === 'lineEnds' ? directLabels(names) : undefined
  const below = naming === 'columns' && width > 0 ? columnLegend(names, width) : undefined
  const wrapped = naming === 'row' && width > 0 ? rowLegend(names, width, UNIT_ROOM) : undefined
  // Samples that are all zero give the axis no range, and the one ECharts invents runs past the reading.
  const flat = lines.every(line => line.values.every(value => value === null || value === 0))
  const flatTop = units === '%' ? 100 : 1
  // A served limit above every reading tops the axis, so the reader sees how far off it is.
  const limitTop = stack || !axes ? undefined
    : [...thresholds].sort((a, b) => b.value - a.value).find(limit => lines.every(line => line.values.every(value => typeof value !== 'number' || value < limit.value)))?.value
  const top = max ?? limitTop
  const everySymbol = points || categories.length === 1 || (!compact && !stack && categories.length <= SYMBOL_CATEGORIES)
  const rule = (name: string, color: string) => ({ lineStyle: { color, type: 'dashed' as const, width: 1 },
    label: { show: true, formatter: name, position: 'insideEndTop' as const, color: ink.text } })
  const rules = !axes ? [] : [
    ...thresholds.map(limit => ({ yAxis: limit.value, ...rule(`${limit.label} ${observationReading(limit.value, units)}`, ink.state(limit.state) ?? ink.reference) })),
    ...marks.filter(mark => categories.includes(mark.category)).map(mark => ({ xAxis: mark.category, ...rule(mark.label, ink.neutral) })),
  ]
  return {
    grid: !axes ? { left: 0, right: 0, top: 4, bottom: 0 }
      : { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '1%', right: ends?.inset ?? '4%',
        ...(below?.grid ?? { top: naming === 'none' ? 28 : 40 + (wrapped?.extra ?? 0), bottom: 4 }) },
    legend: below?.legend ?? wrapped?.legend,
    tooltip,
    xAxis: { type: 'category', boundaryGap: false, data: categories, show: axes,
      // The newest category ends at the plot's edge, so the plot keeps no room for half a label past it.
      // A card face shows only the ends of its span, so a long label between them never hides one.
      axisLabel: { showMinLabel: true, showMaxLabel: true, hideOverlap: true, alignMaxLabel: 'right',
        ...(compact && { interval: Math.max(categories.length - 2, 0) }) } },
    // The ceiling's label stands where the unit would and carries it.
    yAxis: { type: 'value', show: axes, name: ceiling === undefined ? units : undefined, nameTextStyle: { align: 'left' }, max: top,
      // A fixed top splits in half: a third of 100 rounds to 30, which prints a 90 against the 100.
      ...(max !== undefined && { splitNumber: 2 }),
      // The limit's own label reads its value, so the axis does not print it again beside a round one.
      ...(max === undefined && limitTop !== undefined && { axisLabel: { showMaxLabel: false } }),
      ...(flat && top === undefined && { min: 0, max: flatTop, interval: flatTop }) },
    series: lines.map((line, index): LineSeriesOption => {
      const color = colors[index]
      const round = (index - index % bands) / bands
      const turn = round % LINE_STYLES.length
      const symbol = naming === 'columns' ? SYMBOLS[((round - turn) / LINE_STYLES.length) % SYMBOLS.length] : 'emptyCircle'
      const end = ends?.series(line.values, everySymbol)
      // A reading the view serves as warning or critical is marked in that state's colour.
      const alarm = line.states.map(state => state === 'warning' || state === 'critical' ? ink.state(state) : undefined)
      const alarmed = alarm.some(Boolean)
      const resting = (value: unknown, at: { dataIndex: number }) =>
        typeof end?.symbol === 'function' ? end.symbol(value, at) : everySymbol || naming === 'columns' ? symbol : 'none'
      return {
        type: 'line', name: names[index], smooth: points ? false : 0.35, smoothMonotone: 'x',
        connectNulls: false, showSymbol: everySymbol || naming === 'columns' || alarmed,
        ...((categories.length === 1 || alarmed) && { showAllSymbol: true }),
        symbol, ...(points && { symbolSize: 7 }),
        // A symbol tells the line from others of its colour, so it stands at the line's two ends and on alarms only.
        ...(naming === 'columns' && { showAllSymbol: true, symbolSize: (_value: unknown, at: { dataIndex: number }) =>
          at.dataIndex === 0 || at.dataIndex === categories.length - 1 || alarm[at.dataIndex] ? 7 : 0 }),
        stack: stack && !line.reference ? 'stack' : undefined,
        itemStyle: { color }, lineStyle: { color, width: compact ? 1.5 : 2, type: line.reference ? 'dashed' : LINE_STYLES[turn] },
        // A theme area style fills every line, so a line without a fill says so.
        areaStyle: line.reference || points ? { opacity: 0 } : { color: fill(color) },
        emphasis: { focus: 'series' },
        ...end,
        ...(alarmed && { symbol: (value: unknown, at: { dataIndex: number }) => alarm[at.dataIndex] ? 'circle' : resting(value, at) }),
        data: alarmed ? line.values.map((value, at) => ({ value, ...(alarm[at] && { itemStyle: { color: alarm[at] } }) })) : line.values,
        ...(index === 0 && rules.length > 0 && { markLine: { symbol: 'none', silent: true, animation: false, data: rules } }),
      }
    }),
  }
}
