import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import { chartLabel } from '../chartLabels'
import type { PlotInput } from '../chartTypes'

export function bars<Row extends object>({ rows, columns, units }: PlotInput<Row>): EChartsOption {
  return {
    grid: { containLabel: true, left: '2%', right: '10%', top: '8%', bottom: '8%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    xAxis: { type: 'value' },
    yAxis: { type: 'category', inverse: true,
      axisLabel: { formatter: (_value: string, index: number) => chartLabel(rows[index]?.[columns.category], 'category') } }, 
    series: [{
      type: 'bar', encode: { x: columns.value, y: columns.category, itemName: columns.category },
      label: { show: true, position: 'right', formatter: '{@' + (columns.valueText ?? columns.value) + '}' },
      emphasis: { focus: 'series' },
    }],
  }
}
