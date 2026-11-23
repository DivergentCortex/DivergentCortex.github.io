import { tooltipSurface } from '../../components/Tooltip'
import type { ChartColumns } from './chartTypes'
import { chartLabel } from './chartLabels'

export function chartTooltip<Row>(columns: ChartColumns<Row>, units: string, missingText?: string) {
  return (params: unknown): HTMLElement => {
    const points = Array.isArray(params) ? params : [params]
    const lines: string[] = []
    for (const point of points) {
      if (!point || typeof point !== 'object' || !('data' in point)) continue
      const row = point.data as Row
      const category = chartLabel(row[columns.category], 'category', missingText)
      const series = columns.series ? [chartLabel(row[columns.series], 'series', missingText)] : []
      const value = chartLabel(row[columns.valueText ?? columns.value], 'observation', missingText)
      lines.push([category, ...series, value, units].join(' '))
    }
    return tooltipSurface(lines)
  }
}

/** Formats an axis tooltip whose points carry the served category and series values. */
export function seriesTooltip(units: string, missingText?: string) {
  return (params: unknown): HTMLElement => {
    const points = Array.isArray(params) ? params : [params]
    const lines: string[] = []
    for (const point of points) {
      if (!point || typeof point !== 'object') continue
      const mark = point as { name?: unknown; seriesName?: unknown; value?: unknown }
      lines.push([chartLabel(mark.name, 'category', missingText),
        chartLabel(mark.seriesName, 'series', missingText),
        chartLabel(mark.value, 'observation', missingText), units].join(' '))
    }
    return tooltipSurface(lines)
  }
}
