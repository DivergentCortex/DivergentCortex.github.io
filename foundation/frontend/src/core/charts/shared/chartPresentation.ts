import type { BarSeriesOption, EChartsOption, LineSeriesOption } from 'echarts'
import { barLight, wash, type ChartDepth, type chartTheme } from './chartTheme'
import { chartLabel } from './chartLabels'
import type { ChartCeiling, SeriesSlot } from './chartTypes'

/** Caller choices about paint: a rotated palette, each series keeping its own area fill, a capacity ceiling. */
export interface ChartPaint {
  seriesSlot?: SeriesSlot
  areaPaint?: 'series'
  ceiling?: ChartCeiling
}

/** Square, solid bars: what a chart drawn without an element to measure takes. */
const NO_DEPTH: ChartDepth = { barStart: 1, round: 0 }

/** Bind paint, depth and title clearance; data, datasets and encodings remain untouched. */
export function chartPresentation(option: EChartsOption, theme: ReturnType<typeof chartTheme>,
  { seriesSlot, areaPaint, ceiling }: ChartPaint = {}, depth: ChartDepth = NO_DEPTH): EChartsOption {
  const palette = seriesSlot ? [...theme.color.slice(seriesSlot - 1), ...theme.color.slice(0, seriesSlot - 1)] : theme.color
  const series = Array.isArray(option.series) ? option.series : option.series ? [option.series] : []
  const grids = Array.isArray(option.grid) ? option.grid : option.grid ? [option.grid] : undefined
  const legends = Array.isArray(option.legend) ? option.legend : option.legend ? [option.legend] : undefined
  const legendKind = series.some(entry => entry.type === 'pie') ? 'category' : 'series'
  const drawnIn = Array.isArray(option.color) ? option.color as string[] : palette
  const nextColor = (index: number) => drawnIn[index % drawnIn.length]
  const upright = !Array.isArray(option.xAxis) && option.xAxis?.type === 'category'

  const paintLine = (entry: LineSeriesOption, index: number): LineSeriesOption =>
    entry.areaStyle && areaPaint !== 'series' ? { ...entry, areaStyle: { ...entry.areaStyle, color: wash(nextColor(index)) } } : entry
  const paintBar = (entry: BarSeriesOption, index: number): BarSeriesOption => {
    const stacked = Boolean(entry.stack)
    const { round, barStart } = depth
    const lit = (color: unknown) => typeof color === 'string' && barStart < 1 ? barLight(color, barStart, upright) : color as string
    const own = entry.itemStyle?.color
    const eachRow = entry.colorBy === 'data'
    const shape = stacked ? {} : { borderRadius: upright ? [round, round, 0, 0] : [0, round, round, 0] }
    // A bar coloured row by row resolves its colour when it is drawn; ECharts hands that callback one series colour.
    if (typeof own === 'function' || eachRow) {
      return { ...entry, itemStyle: { ...entry.itemStyle, ...shape, color: point => {
        const given = eachRow ? { ...point, color: nextColor(point.dataIndex) } : point
        return lit(typeof own === 'function' ? own(given) : own ?? given.color)
      } } }
    }
    return { ...entry, itemStyle: { ...entry.itemStyle, ...shape, color: lit(own ?? nextColor(index)) } }
  }
  const painted = series.map((entry, index) => {
    const drawn = entry.type === 'line' ? paintLine(entry, index) : entry.type === 'bar' ? paintBar(entry, index) : entry
    return { ...drawn, selectedMode: 'single' as const }
  })
  const ceilingLine = ceiling && { type: 'line' as const, data: [], silent: true,
    // A static reference: an animating mark line is left at a stub when the chart resizes mid-draw.
    markLine: { silent: true, animation: false, symbol: 'none', data: [{ yAxis: ceiling.value }],
      lineStyle: { color: theme.textStyle.color, type: 'dashed' as const },
      label: { formatter: ceiling.label, position: 'insideEndTop' as const, color: theme.textStyle.color } } }
  return { ...option,
    ...(seriesSlot && { color: palette }),
    // The pointer lights the whole row of a bar it reads, and draws a line through the sample of a trend.
    ...(option.tooltip && series.some(entry => entry.type === 'bar') && { tooltip: { ...option.tooltip, axisPointer: { type: 'shadow' as const } } }),
    ...(ceiling && { yAxis: { ...(option.yAxis as object), max: ceiling.value } }),
    ...(legends && { legend: legends.map(legend => ({ ...legend,
      formatter: legend.formatter ?? ((value: unknown) => chartLabel(value, legendKind)),
    })) }),
    // Several grids are a panel layout that places itself; a single grid takes the theme's title clearance.
    ...(grids?.length === 1 && { grid: grids.map(grid => ({ ...grid, top: typeof grid.top === 'number' ? grid.top : theme.grid.top })) }),
    series: ceilingLine ? [...painted, ceilingLine] : painted }
}
