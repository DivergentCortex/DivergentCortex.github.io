import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts/core'
import { LabelLayout } from 'echarts/features'

/**
 * Series identity past four colours (DESIGN.md, Data Series): a name at the end of each line, or one
 * named panel per series. Both are opt-in; a chart that uses neither is unchanged. Chart text takes
 * the chart theme's type size and font.
 */

// Shifting colliding names apart needs the layout feature, which only series with a labelLayout use.
echarts.use([LabelLayout])

const LABEL_GAP = 6
/** How far, in pixels, a two-line clock under a narrow panel starts left of its plot. */
const STACKED_CLOCK_SHIFT = 16
/** The longest a name may run beside the plot before it is cut short. */
const LABEL_MAX = 200

/** The room the widest series name takes beside the plot, measured in the chart theme's type. */
function widestName(names: readonly string[]): number {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return LABEL_MAX
  const probe = document.body.appendChild(document.createElement('span'))
  probe.style.font = 'var(--cortex-text-data) var(--cortex-font-mono)'
  const { fontSize, fontFamily } = getComputedStyle(probe)
  probe.remove()
  context.font = `${fontSize} ${fontFamily}`
  return Math.min(LABEL_MAX, Math.max(0, ...names.map(name => context.measureText(name).width + LABEL_GAP)))
}

/**
 * A name beside each line's newest sample. `inset` is the room the plot keeps for the widest name, so
 * the plot fills the rest of its card; `series` spreads into one line series. Colliding names shift apart.
 */
export function directLabels(names: readonly string[]) {
  const width = widestName(names)
  return {
    inset: width + LABEL_GAP * 2,
    series: (values: readonly (number | null)[], everySymbol: boolean) => {
      let newest = values.length - 1
      while (newest >= 0 && values[newest] === null) newest -= 1
      return {
        showSymbol: true,
        showAllSymbol: true,
        // ECharts shifts data labels apart, which it does not do for a line's end label.
        symbol: everySymbol ? 'emptyCircle'
          : (_value: unknown, point: { dataIndex: number }) => point.dataIndex === newest ? 'circle' : 'none',
        label: { show: true, position: 'right' as const, distance: LABEL_GAP, color: 'inherit',
          width, overflow: 'truncate' as const,
          formatter: (point: { dataIndex: number; seriesName?: string }) =>
            point.dataIndex === newest ? point.seriesName ?? '' : '' },
        // A label still attached to its symbol keeps that position; naming `x` frees it to shift.
        labelLayout: (item: { labelRect: { x: number } }) =>
          ({ x: item.labelRect.x, align: 'left' as const, verticalAlign: 'middle' as const, moveOverlap: 'shiftY' as const }),
      }
    },
  }
}

/** The room a legend entry's line and symbol take before its name. */
const LEGEND_ICON = 44
/** The room one legend name takes down its column. */
const LEGEND_ROW = 16
/** The unit line above a stacked plot, the plot with its clock, and the gap under it. */
const PLOT_TOP = 40
const PLOT_HEIGHT = 280
const PLOT_GAP = 12

/** The whole number of times `size` goes into `room`, and one more when a part is left over. */
const fitting = (room: number, size: number) => (room - room % size) / size
const covering = (room: number, size: number) => fitting(room + size - 1, size)

/**
 * Every name in vertical legends under the plot, none behind a pager, in as many columns as `width`
 * holds. `grid` keeps the plot at its full width and `height` is what the plot and the names need.
 */
export function columnLegend(names: readonly string[], width: number) {
  const columnWidth = widestName(names) + LEGEND_ICON
  const rows = covering(names.length, Math.max(1, fitting(width, columnWidth)))
  const columns = names.flatMap((_, index) => index % rows === 0 ? [names.slice(index, index + rows)] : [])
  const top = PLOT_TOP + PLOT_HEIGHT + PLOT_GAP
  return {
    height: top + rows * LEGEND_ROW + PLOT_GAP,
    grid: { top: PLOT_TOP, height: PLOT_HEIGHT },
    legend: columns.map((data, index) => ({ type: 'plain' as const, orient: 'vertical' as const, top, itemGap: 2,
      left: index * columnWidth, data })),
  }
}

/** The height at which every panel of `smallMultiples` keeps its title clear of its plot. */
export const panelsHeight = (series: number) => covering(series, COLUMNS) * 52 + 60
/** The height at which every row of `rowMultiples` keeps its name clear of the next. */
export const rowsHeight = (series: number) => covering(series, 2) * 16 + 56

export interface MultiplePanel {
  name: string
  values: (number | null)[]
}

const COLUMNS = 4
/** Shares of the chart's height, in percent, kept for the unit line above and the clock below. */
const HEAD = 9
const FOOT = 8
/** Share of the chart's height, in percent, added below for a second clock line. */
const FOOT_LINE = 6
/** Share of a panel's width, in percent, kept for its value labels. */
const GUTTER = 7

/**
 * One titled panel per series over a shared clock, each reading its own labelled scale, so a small
 * series stays readable beside a large one. The value unit stands once, above the panels, with the
 * served `capacity` when there is one. Hovering a panel reads that series alone.
 */
export function smallMultiples(panels: readonly MultiplePanel[], categories: readonly string[], unit: string,
  capacity?: number, chartWidth?: number): Pick<EChartsOption, 'grid' | 'title' | 'xAxis' | 'yAxis' | 'series'> {
  // Under a plot narrower than its two end clocks they stand one above the other, in one label, since the
  // axis drops a second label that would touch the first.
  const stacked = chartWidth !== undefined &&
    chartWidth * (100 / COLUMNS - GUTTER - 1) < widestName(categories.slice(0, 1)) * 2 * 100
  // A stacked clock starts a little left of its plot, in the value gutter, so a dated one stays on the chart.
  const clocks = stacked ? { showMaxLabel: false, margin: 2, padding: [0, 0, 0, -STACKED_CLOCK_SHIFT],
    formatter: (clock: string) => `${clock}\n${categories.at(-1) ?? ''}` } : { showMaxLabel: true, hideOverlap: true }
  // A percent never passes 100, so a sample resting on 100 keeps the panel's scale there.
  const max = unit === '%' ? 100 : undefined
  const filled = panels.length + COLUMNS - 1
  const lines = (filled - filled % COLUMNS) / COLUMNS
  const width = 100 / COLUMNS
  const height = (100 - HEAD - FOOT - (stacked ? FOOT_LINE : 0)) / lines
  const left = (index: number) => `${(index % COLUMNS) * width + GUTTER}%`
  const top = (index: number) => HEAD + ((index - index % COLUMNS) / COLUMNS) * height
  const title = { padding: 0, textStyle: { fontWeight: 'normal' as const } }
  return {
    grid: panels.map((_, index) => ({ left: left(index), width: `${width - GUTTER - 1}%`,
      top: `${top(index) + height * 0.42}%`, height: `${height * 0.5}%` })),
    title: [{ ...title, text: capacity === undefined ? unit : `${unit}, usable ${capacity} ${unit}`, left: 0, top: 0 },
      ...panels.map((panel, index) => ({ ...title, text: panel.name, left: left(index), top: `${top(index)}%` })),
      ...panels.flatMap((panel, index) => unsampled(panel) ? [{ ...title, text: NO_SAMPLES, left: left(index),
        top: `${top(index) + height * 0.55}%` }] : [])],
    xAxis: panels.map((_, index) => ({ type: 'category' as const, gridIndex: index, boundaryGap: false, data: [...categories],
      axisTick: { show: false },
      // Stacked clocks are wide, so they stand under every other panel and two neighbours never touch.
      axisLabel: { show: index >= panels.length - COLUMNS && (!stacked || index % 2 === 0), interval: Math.max(categories.length - 2, 0),
        showMinLabel: true, ...clocks, alignMinLabel: 'left' as const, alignMaxLabel: 'right' as const } })),
    // The baseline is zero, so each panel labels only the top of its own scale.
    yAxis: panels.map((_, index) => ({ type: 'value' as const, gridIndex: index, splitNumber: 1, min: 0,
      axisLabel: { showMinLabel: false }, ...(max === undefined ? {} : { max }) })),
    series: panelSeries(panels),
  }
}

/** What a panel says in place of a plot when its series holds no sample in the span. */
const NO_SAMPLES = 'no samples'
const unsampled = (panel: MultiplePanel) => panel.values.every(value => value === null)
/** A sample with no sampled neighbour has no line to stand on. */
const isolated = (values: readonly (number | null)[], index: number) =>
  values[index] !== null && (values[index - 1] ?? null) === null && (values[index + 1] ?? null) === null

// An isolated sample is drawn as its own mark, and a line draws no marks elsewhere.
const panelSeries = (panels: readonly MultiplePanel[]) => panels.map((panel, index) => ({ type: 'line' as const,
  name: panel.name, data: panel.values, xAxisIndex: index, yAxisIndex: index, connectNulls: false,
  showSymbol: panel.values.some((_, at) => isolated(panel.values, at)), showAllSymbol: true, symbolSize: 4,
  symbol: (_value: unknown, point: { dataIndex: number }) => isolated(panel.values, point.dataIndex) ? 'circle' : 'none',
  lineStyle: { width: 1.5 }, areaStyle: { opacity: 0.2 } }))

/** Shares of a row column's width, in percent: the name, then the plot. The top of its scale follows, with
 * the room left over as the gutter before the next column's name. */
const ROW_NAME = 63
const ROW_PLOT = 13
/** Share of the chart's height, in percent, kept above the rows for the unit line and a two-line clock. */
const ROW_STACKED_HEAD = 14

/**
 * The same identity for a face too narrow or short for titled panels: two columns of rows, each a name,
 * its own plot and the top of that plot's scale. A column shares one clock above its first row, where it
 * shows before a framed chart is scrolled.
 */
export function rowMultiples(panels: readonly MultiplePanel[], categories: readonly string[], unit: string,
  capacity?: number, chartWidth?: number): Pick<EChartsOption, 'grid' | 'title' | 'xAxis' | 'yAxis' | 'series'> {
  // A clock wider than the room beside the plot, such as a dated one, cannot run outward past the column,
  // so the two ends stand one above the other, ending where the plot ends.
  const stacked = chartWidth !== undefined &&
    chartWidth * (50 - (ROW_NAME + ROW_PLOT) / 2) < widestName(categories.slice(0, 1)) * 100
  const clocks = stacked
    ? { showMinLabel: false, showMaxLabel: true, alignMaxLabel: 'right' as const,
        formatter: (clock: string) => `${categories[0] ?? ''}\n${clock}` }
    // The plot is narrower than two clocks, so each end's clock runs outward from its end.
    : { showMinLabel: true, showMaxLabel: true, alignMinLabel: 'right' as const, alignMaxLabel: 'left' as const }
  const head = stacked ? ROW_STACKED_HEAD : HEAD
  const rows = (panels.length + panels.length % 2) / 2
  const height = (100 - head - FOOT) / rows
  const column = (index: number) => index < rows ? 0 : 50
  const top = (index: number) => head + (index % rows) * height
  const title = { padding: 0, textStyle: { fontWeight: 'normal' as const } }
  return {
    grid: panels.map((_, index) => ({ left: `${column(index) + ROW_NAME / 2}%`, width: `${ROW_PLOT / 2}%`,
      top: `${top(index) + height * 0.15}%`, height: `${height * 0.7}%` })),
    title: [{ ...title, text: capacity === undefined ? unit : `${unit}, usable ${capacity} ${unit}`, left: 0, top: 0 },
      ...panels.map((panel, index) => ({ ...title, text: panel.name, left: `${column(index)}%`, top: `${top(index)}%` })),
      ...panels.flatMap((panel, index) => unsampled(panel) ? [{ ...title, text: NO_SAMPLES,
        left: `${column(index) + ROW_NAME / 2}%`, top: `${top(index)}%` }] : [])],
    xAxis: panels.map((_, index) => ({ type: 'category' as const, gridIndex: index, boundaryGap: false, data: [...categories],
      axisTick: { show: false },
      ...(index % rows === 0 && { position: 'top' as const, axisLine: { show: false, onZero: false } }),
      axisLabel: { show: index % rows === 0, margin: 2, interval: Math.max(categories.length - 2, 0), ...clocks } })),
    yAxis: panels.map((_, index) => ({ type: 'value' as const, gridIndex: index, position: 'right' as const,
      splitNumber: 1, min: 0, splitLine: { show: false },
      axisLabel: { showMinLabel: false, verticalAlignMaxLabel: 'top' as const },
      ...(unit === '%' ? { max: 100 } : {}) })),
    series: panelSeries(panels),
  }
}
