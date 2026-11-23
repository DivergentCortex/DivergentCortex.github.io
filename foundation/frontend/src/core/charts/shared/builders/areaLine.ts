import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

export function areaLine<Row extends object>({ rows, columns, units }: PlotInput<Row>, filled = true): EChartsOption {
  return {
    grid: { containLabel: true, left: '2%', right: '6%', top: '8%', bottom: '10%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    xAxis: { type: 'category', boundaryGap: false },
    yAxis: { type: 'value', name: units },
    series: [{
      type: 'line', smooth: true, showSymbol: true, connectNulls: false,
      areaStyle: filled ? {} : { opacity: 0 },
      encode: { x: columns.category, y: columns.value, itemName: columns.category },
      emphasis: { focus: 'series' },
    }],
  }
}
