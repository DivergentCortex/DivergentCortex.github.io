import type { EChartsOption } from 'echarts'
import { stackedBars } from './builders/stackedBars'
import { bars } from './builders/bars'
import { areaLine } from './builders/areaLine'
import { stackedArea } from './builders/stackedArea'
import { rose } from './builders/rose'
import { ringGauge } from './builders/ringGauge'
import type { ChartInk } from './chartTheme'
import type { ChartSizing, Plot, PlotInput } from './chartTypes'

export const chartSizing: Readonly<Record<Plot, ChartSizing>> = {
  stackedBars: 'ranked',
  bars: 'ranked',
  line: 'trend',
  areaLine: 'trend',
  trend: 'trend',
  stackedArea: 'trend',
  pie: 'composition',
  donut: 'composition',
  rose: 'composition',
  ringGauge: 'gaugeRow',
}

/** A plot drawn one mark per row. A trend aligns its rows into lines first, so TrendPlot builds it. */
export type MarkPlotKind = Exclude<Plot, 'trend' | 'stackedArea'>

/** A plot's option. Without `ink` the marks take the chart theme's own colours. */
export function chartOptions<Row extends object>(plot: MarkPlotKind | 'stackedArea', input: PlotInput<Row>, ink?: ChartInk): EChartsOption {
  if (plot === 'stackedBars') return stackedBars(input, ink)
  if (plot === 'bars') return bars(input, ink)
  if (plot === 'stackedArea') return stackedArea(input)
  if (plot === 'rose' || plot === 'pie' || plot === 'donut') return rose(input, plot, ink)
  if (plot === 'ringGauge') return ringGauge(input, input.gaugeSlots ?? [])
  return areaLine(input, plot !== 'line')
}
