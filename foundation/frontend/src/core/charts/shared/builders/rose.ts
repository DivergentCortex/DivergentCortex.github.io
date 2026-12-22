import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import type { ChartInk } from '../chartTheme'
import type { PlotInput } from '../chartTypes'

/** How solid a slice is filled, and how solid once every colour has been used and the colours repeat. */
const SLICE_FILL = 0.5
const REPEATED_FILL = 0.2

/** One slice per served row. A card face is the slices alone; an opened chart names them in a legend beside it. */
export function rose<Row extends object>({ rows, columns, units, face }: PlotInput<Row>, variant: 'rose' | 'pie' | 'donut' = 'rose', ink?: ChartInk): EChartsOption {
  const card = face === 'card' || face === 'short'
  const open = face === 'open'
  const slice = (index: number) => ink!.stack[index % ink!.stack.length]
  return {
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'item', formatter: chartTooltip(columns, units) },
    ...(open && { legend: { type: 'scroll', orient: 'vertical', right: 0, top: 'middle' } }),
    series: [{ type: 'pie', ...(variant === 'rose' ? { roseType: 'area' as const } : {}),
      radius: [variant === 'pie' ? '0%' : card ? '10%' : '26%', card ? '96%' : '80%'], center: [open ? '40%' : '50%', '50%'],
      encode: { value: columns.value, itemName: columns.category },
      ...(ink && rows.length > ink.series.length && { itemStyle: { color: ({ dataIndex }: { dataIndex: number }) =>
        ink.fade(slice(dataIndex), dataIndex < ink.stack.length ? SLICE_FILL : REPEATED_FILL) } }),
      label: { show: false }, labelLine: { show: false },
      stillShowZeroSum: false, emphasis: { focus: 'self', scale: false },
    }],
  }
}
