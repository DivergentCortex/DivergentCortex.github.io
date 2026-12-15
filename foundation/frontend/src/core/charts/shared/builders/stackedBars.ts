import type { EChartsOption, DatasetComponentOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

/** `hideOverlappingValues` drops value-axis labels that would collide, for a plot drawn in a narrow card. */
export function stackedBars<Row extends object>({ rows, columns, series = [], units, hideOverlappingValues = false }: PlotInput<Row> & { hideOverlappingValues?: boolean }): EChartsOption {
  const labels = new Map(series.map(entry => [entry.id, entry.label]))
  const identifiers = [...new Set(rows.map(row => String(row[columns.series!]))) ]
  const dataset: DatasetComponentOption[] = [{ id: 'observations', source: rows as Record<string, unknown>[] }]
  for (const id of identifiers) {
    dataset.push({
      id: 'series:' + id, fromDatasetId: 'observations',
      transform: { type: 'filter', config: { dimension: columns.series, '=': id } },
    })
  }
  return {
    grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '2%', right: '6%', top: '8%', bottom: '20%' },
    legend: { type: 'scroll', bottom: 0, left: 0, formatter: (id: string) => labels.get(id) ?? id },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    dataset,
    xAxis: { type: 'value', ...(hideOverlappingValues ? { axisLabel: { hideOverlap: true } } : {}) },
    yAxis: { type: 'category', data: [...new Set(rows.map(row => String(row[columns.category])))] },
    series: identifiers.map(id => ({
      type: 'bar', id, name: id, datasetId: 'series:' + id, stack: 'observations',
      encode: { x: columns.value, y: columns.category, itemName: columns.category },
      label: { show: identifiers.length > 4, formatter: '{@' + columns.series + '}' },
      // A name wider than its segment would cover its neighbours, so it is drawn off the canvas; the legend still names the series.
      labelLayout: ({ rect, labelRect }) => labelRect.width > rect.width - 4 ? { x: -9999, y: -9999 } : {},
      emphasis: { focus: 'series' },
    })),
  }
}
