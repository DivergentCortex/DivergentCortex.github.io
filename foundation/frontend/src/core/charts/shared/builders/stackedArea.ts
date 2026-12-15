import type { EChartsOption, DatasetComponentOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

export function stackedArea<Row extends object>({ rows, columns, series = [], units }: PlotInput<Row>): EChartsOption {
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
    xAxis: { type: 'category', boundaryGap: false, data: [...new Set(rows.map(row => String(row[columns.category])))] },
    yAxis: { type: 'value', name: units },
    series: identifiers.map(id => ({
      type: 'line', id, name: id, datasetId: 'series:' + id, stack: 'observations',
      smooth: 0.4, showSymbol: false, connectNulls: false, areaStyle: {},
      encode: { x: columns.category, y: columns.value, itemName: columns.category },
      emphasis: { focus: 'series' },
    })),
  }
}
