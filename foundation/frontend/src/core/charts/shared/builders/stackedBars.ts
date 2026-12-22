import type { EChartsOption, DatasetComponentOption } from 'echarts'
import * as echarts from 'echarts/core'
import { LabelLayout } from 'echarts/features'
import { chartTooltip } from '../tooltip'
import type { ChartInk } from '../chartTheme'
import type { PlotInput } from '../chartTypes'

// Names wider than their segment are moved away through the label layout.
echarts.use([LabelLayout])

/** A card face draws the bars and their categories; the legend and the names in the bars belong to a larger chart. */
export function stackedBars<Row extends object>({ rows, columns, series = [], units, face, identity, hideOverlappingValues = false }: PlotInput<Row>, ink?: ChartInk): EChartsOption {
  const card = face === 'card' || face === 'short'
  const labels = new Map(series.map(entry => [entry.id, entry.label]))
  const identifiers = [...new Set(rows.map(row => String(row[columns.series!]))) ]
  const dataset: DatasetComponentOption[] = [{ id: 'observations', source: rows as Record<string, unknown>[] }]
  for (const id of identifiers) {
    dataset.push({
      id: 'series:' + id, fromDatasetId: 'observations',
      transform: { type: 'filter', config: { dimension: columns.series, '=': id } },
    })
  }
  const color = (id: string, index: number) => ink &&
    ((identity === 'provider' ? ink.provider(id) : undefined) ?? ink.stack[index % ink.stack.length])
  return {
    grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel',
      ...(card ? { left: 0, right: 8, top: 4, bottom: 0 } : { left: '2%', right: '6%', top: '8%', bottom: '20%' }) },
    legend: card ? undefined : { type: 'scroll', bottom: 0, left: 0, formatter: (id: string) => labels.get(id) ?? id },
    tooltip: { trigger: 'axis', formatter: chartTooltip(columns, units) },
    dataset,
    xAxis: { type: 'value', ...((face || hideOverlappingValues) && { axisLabel: { hideOverlap: true } }) },
    yAxis: { type: 'category', data: [...new Set(rows.map(row => String(row[columns.category])))] },
    series: identifiers.map((id, index) => ({
      type: 'bar', id, name: id, datasetId: 'series:' + id, stack: 'observations',
      encode: { x: columns.value, y: columns.category, itemName: columns.category },
      ...(ink && { itemStyle: { color: color(id, index) } }),
      label: { show: !card && identifiers.length > 4, formatter: '{@' + columns.series + '}' },
      // A name wider than its segment would cover its neighbours, so it is drawn off the canvas; the legend still names the series.
      labelLayout: ({ rect, labelRect }) => labelRect.width > rect.width - 4 ? { x: -9999, y: -9999 } : {},
      emphasis: { focus: 'series' },
    })),
  }
}
