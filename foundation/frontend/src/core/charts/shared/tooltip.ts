import { tooltipSurface } from '../../components/Tooltip'
import type { ChartColumns } from './chartTypes'
import { chartLabel } from './chartLabels'

export function chartTooltip<Row>(columns: ChartColumns<Row>, units: string) {
  return (params: unknown): HTMLElement => {
    const points = Array.isArray(params) ? params : [params]
    const lines: string[] = []
    for (const point of points) {
      if (!point || typeof point !== 'object' || !('data' in point)) continue
      const data = point.data
      const scalar = data === null || typeof data !== 'object'
      const row = data as Row
      const category = chartLabel(scalar && 'name' in point ? point.name : row?.[columns.category], 'category')
      const series = columns.series ? [chartLabel(scalar && 'seriesName' in point ? point.seriesName : row?.[columns.series], 'series')] : []
      const value = chartLabel(scalar ? data : row[columns.valueText ?? columns.value], 'observation')
      lines.push([category, ...series, value, units].join(' '))
    }
    return tooltipSurface(lines)
  }
}
