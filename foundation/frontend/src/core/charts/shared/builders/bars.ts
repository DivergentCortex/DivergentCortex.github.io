import type { EChartsOption } from 'echarts'
import { chartTooltip } from '../tooltip'
import { chartLabel } from '../chartLabels'
import type { PlotInput } from '../chartTypes'

const PERCENT_CEILING = 100
const PERCENT_STEP = 25

export function bars<Row extends object>({ rows, columns, units, display }: PlotInput<Row>): EChartsOption {
  // A card thumbnail draws marks alone: no value axis and no value text. The pointer tooltip still names each value.
  const thumbnail = display?.density === 'thumbnail'
  const upright = display?.orientation === 'columns'
  // Upright columns stand side by side with no room for value text, so their unit sits once at the axis top.
  const valueAxis = { type: 'value' as const, show: !thumbnail, ...(upright ? { name: units } : {}),
    ...(display?.valueMax !== undefined ? { min: 0, max: display.valueMax } : {}),
    ...(display?.valueMax === PERCENT_CEILING && units === '%' ? { interval: PERCENT_STEP } : {}) }
  const categoryAxis = { type: 'category' as const, inverse: !upright, show: !(thumbnail && upright),
    ...(thumbnail ? { axisLine: { show: false }, axisTick: { show: false } } : {}),
    axisLabel: { formatter: (_value: string, index: number) => chartLabel(rows[index]?.[columns.category], 'category') } }
  return {
    grid: thumbnail ? { containLabel: true, left: 0, right: 0, top: 0, bottom: 0 }
      : { containLabel: true, left: '2%', right: '10%', top: '8%', bottom: '8%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    xAxis: upright ? categoryAxis : valueAxis,
    yAxis: upright ? valueAxis : categoryAxis,
    series: [{
      type: 'bar', encode: upright ? { x: columns.category, y: columns.value, itemName: columns.category }
        : { x: columns.value, y: columns.category, itemName: columns.category },
      label: { show: !thumbnail && !upright, position: 'right', formatter: '{@' + (columns.valueText ?? columns.value) + '}' },
      emphasis: { focus: 'series' },
      ...(columns.state ? { cortexStateColumn: columns.state } : {}),
    }],
  }
}
