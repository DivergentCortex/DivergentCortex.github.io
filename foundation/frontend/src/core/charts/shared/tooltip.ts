import { tooltipSurface } from '../../components/Tooltip'
import type { ChartColumns, ChartMeasure } from './chartTypes'
import { chartLabel, observationReading } from './chartLabels'

/** A grouped plot's reading for one row: each measure's name beside its served value. */
export function measureReading<Row>(measures: readonly ChartMeasure<Row>[], row: Row): string {
  return measures.map(measure => measure.label + ' ' + chartLabel(row[measure.column], 'observation')).join(', ')
}

/** `wrapColumns` lays a long list of series out in columns, so every row stays on screen. */
export function chartTooltip<Row>(columns: ChartColumns<Row>, units: string, { wrapColumns = false } = {}) {
  return (params: unknown): HTMLElement => {
    const points = Array.isArray(params) ? params : [params]
    const lines: string[] = []
    for (const point of points) {
      if (!point || typeof point !== 'object' || !('data' in point)) continue
      const data = point.data
      const scalar = data === null || typeof data !== 'object'
      const row = data as Row
      const category = chartLabel(scalar && 'name' in point ? point.name : row?.[columns.category], 'category')
      if (columns.measures && !scalar) {
        // Every grouped series hands over the same row, so one line reads all its measures.
        lines.push(category + ': ' + measureReading(columns.measures, row))
        break
      }
      const series = columns.series ? [chartLabel(scalar && 'seriesName' in point ? point.seriesName : row?.[columns.series], 'series')] : []
      const observed: unknown = scalar ? data : row[columns.valueText ?? columns.value]
      const value = observationReading(observed, units)
      // A currency reading carries its sign, and a missing one has no unit.
      const unit = observed === null || observed === undefined || units.toLowerCase() === 'usd' ? [] : [units]
      lines.push([category, ...series, value, ...unit].join(' '))
    }
    return tooltipSurface(lines, wrapColumns)
  }
}
