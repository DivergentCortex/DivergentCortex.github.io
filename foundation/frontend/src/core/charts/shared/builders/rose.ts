import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { PlotInput } from '../chartTypes'

export function rose<Row extends object>({ rows, columns, units }: PlotInput<Row>, variant: 'rose' | 'pie' | 'donut' = 'rose'): EChartsOption {
  return {
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    series: [{ type: 'pie', ...(variant === 'rose' ? { roseType: 'area' as const } : {}),
      radius: [variant === 'pie' ? '0%' : '26%', '80%'], center: ['50%', '50%'],
      encode: { value: columns.value, itemName: columns.category },
      label: { show: false }, labelLine: { show: false },
      stillShowZeroSum: false, emphasis: { focus: 'self', scale: false },
    }],
  }
}
