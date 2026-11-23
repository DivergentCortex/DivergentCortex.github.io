import { stackedBars } from './builders/stackedBars'
import { bars } from './builders/bars'
import { areaLine } from './builders/areaLine'
import { stackedArea } from './builders/stackedArea'
import { rose } from './builders/rose'
import { ringGauge } from './builders/ringGauge'
import type { ChartSizing, Plot, PlotInput } from './chartTypes'

export const chartSizing: Readonly<Record<Plot, ChartSizing>> = {
  stackedBars: 'ranked',
  bars: 'ranked',
  line: 'trend',
  areaLine: 'trend',
  stackedArea: 'trend',
  pie: 'composition',
  donut: 'composition',
  rose: 'composition',
  ringGauge: 'gaugeRow',
}

export function chartOptions<Row extends object>(plot: Plot, input: PlotInput<Row>) {
  if (plot === 'stackedBars') return stackedBars(input)
  if (plot === 'bars') return bars(input)
  if (plot === 'stackedArea') return stackedArea(input)
  if (plot === 'rose' || plot === 'pie' || plot === 'donut') return rose(input, plot)
  if (plot === 'ringGauge') return ringGauge(input, input.gaugeSlots ?? [])
  return areaLine(input, plot !== 'line')
}
