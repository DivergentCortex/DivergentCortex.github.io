import { useMemo } from 'react'
import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import { CalendarComponent, VisualMapComponent } from 'echarts/components'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { chartTooltip } from '../shared/tooltip'

echarts.use([HeatmapChart, CalendarComponent, VisualMapComponent])

/** Supplied tuples: local_date and total_tokens. Omitted days stay missing. */
export type CalendarPoint = [string, number]
const columns = { category: '0', value: '1' } as const

export function CalendarHeatmap<Row extends object>({ rows, range, maximum, label, onSelect, drill }: {
  rows: CalendarPoint[]
  range: [string, string]
  maximum: number
  label: string
  onSelect?: (row: CalendarPoint, origin: HTMLElement) => void
  drill?: StaticDrillConfig<CalendarPoint, Row>
}) {
  const option = useMemo<EChartsOption>(() => ({
    calendar: { range, top: '18%', left: '12%', yearLabel: { show: false } },
    visualMap: { min: 0, max: maximum, orient: 'horizontal', left: 'center', bottom: 0,
      calculable: false, text: ['More tokens', 'Zero'] },
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip<CalendarPoint>(columns, 'tokens') },
    series: [{ type: 'heatmap', coordinateSystem: 'calendar', data: rows,
      selectedMode: 'single', emphasis: { focus: 'self' } }],
  }), [rows, range, maximum])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) =>
    <ChartCanvas option={option} rows={rows} columns={columns} label={label} sizing="calendar"
      onSelect={select || onSelect ? (row, origin) => {
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
  return drill ? <ChartDrill units="tokens" levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()
}
