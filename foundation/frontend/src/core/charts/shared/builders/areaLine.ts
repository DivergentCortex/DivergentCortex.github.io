import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

export function areaLine<Row extends object>({ rows, columns, units, sizing }: PlotInput<Row>, filled = true): EChartsOption {
  const compact = sizing === 'compact'
  return {
    grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '2%', right: '6%', top: compact ? 18 : '24%', bottom: compact ? 4 : '8%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    xAxis: { type: 'category', boundaryGap: false, axisLabel: { hideOverlap: true } },
    yAxis: { type: 'value', name: units, nameGap: compact ? 5 : 8, nameTextStyle: { align: 'left' }, splitNumber: compact ? 2 : 3, axisLabel: { hideOverlap: true } },
    series: [{
      type: 'line', smooth: true, showSymbol: true, connectNulls: false,
      areaStyle: filled ? {} : { opacity: 0 },
      encode: { x: columns.category, y: columns.value, itemName: columns.category },
      emphasis: { focus: 'series' },
    }],
  }
}
