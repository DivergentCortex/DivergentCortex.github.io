import type { EChartsOption } from 'echarts'
import * as echarts from 'echarts/core'
import { LabelLayout } from 'echarts/features'
import { chartTooltip } from '../tooltip'
import { chartLabel } from '../chartLabels'
import type { PlotInput } from '../chartTypes'

// Only a series that asks for a labelLayout uses the feature.
echarts.use([LabelLayout])

/** Categories a compact plot shows before it scrolls, with one bar and with grouped bars per category. */
const COMPACT_ROWS = 5
const COMPACT_GROUPED_ROWS = 3
/** The height a compact grouped plot keeps above its grid for the legend, in pixels. */
const COMPACT_LEGEND_HEIGHT = 24

/** `hideOverlappingValues` drops bar values that would collide, for a plot drawn in a narrow card. */
export function bars<Row extends object>({ rows, columns, units, sizing, colorByCategory, hideOverlappingValues = false }: PlotInput<Row> & { hideOverlappingValues?: boolean }): EChartsOption {
  const compact = sizing === 'compact'
  const { measures } = columns
  const shown = measures ? COMPACT_GROUPED_ROWS : COMPACT_ROWS
  const scrollable = compact && rows.length > shown
  const top = compact ? (measures ? COMPACT_LEGEND_HEIGHT : 4) : (measures ? '12%' : '6%')
  const bar = (column: string, text: string, name?: string) => ({
    type: 'bar' as const, ...(name && { name }), encode: { x: column, y: columns.category, itemName: columns.category },
    ...(compact && { barCategoryGap: '28%' }),
    ...(colorByCategory && { colorBy: 'data' as const }),
    label: { show: true, position: 'right' as const, formatter: '{@' + text + '}' },
    ...(hideOverlappingValues && { labelLayout: { hideOverlap: true } }),
    emphasis: { focus: 'series' as const },
  })
  return {
    ...(measures && { legend: { top: 0, left: 0 } }),
    grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '2%', right: scrollable ? '18%' : '14%', top, bottom: compact ? 4 : '6%' },
    dataset: { source: rows as Record<string, unknown>[] },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(columns, units) },
    xAxis: { type: 'value', splitNumber: compact ? 2 : 3, axisLabel: { hideOverlap: true } },
    yAxis: { type: 'category', inverse: true,
      axisLabel: { ...(compact && { interval: 0 }), formatter: (value: string) => chartLabel(value, 'category') } },
    ...(scrollable && {
      dataZoom: [
        { type: 'inside', yAxisIndex: 0, startValue: 0, endValue: shown - 1, zoomOnMouseWheel: false, moveOnMouseWheel: true },
        { type: 'slider', yAxisIndex: 0, startValue: 0, endValue: shown - 1, width: 8, right: 2, top, bottom: 18,
          brushSelect: false, showDetail: false, showDataShadow: false, handleSize: 0 },
      ],
    }),
    series: measures ? measures.map(measure => bar(measure.column, measure.column, measure.label)) :
      [bar(columns.value, columns.valueText ?? columns.value)],
  }
}
