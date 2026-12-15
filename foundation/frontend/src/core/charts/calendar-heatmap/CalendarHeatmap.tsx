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

/** The second tuple field controls intensity; an optional third field carries the observation. */
export type CalendarPoint = [string, number, number?]

export function CalendarHeatmap<Row extends object>({ rows, range, maximum, label, observationDimension = '1', legend = true, onSelect, drill }: {
  rows: CalendarPoint[]
  range: [string, string]
  maximum: number
  label: string
  observationDimension?: '1' | '2'
  /** Draw the shade scale under the calendar; a card face omits it. */
  legend?: boolean
  onSelect?: (row: CalendarPoint, origin: HTMLElement) => void
  drill?: StaticDrillConfig<CalendarPoint, Row>
}) {
  const columns = { category: '0', value: observationDimension } as const
  const option = useMemo<EChartsOption>(() => ({
    calendar: { range, top: '18%', left: '12%', right: '12%', bottom: legend ? '24%' : '6%', cellSize: ['auto', 'auto'], yearLabel: { show: false }, monthLabel: { align: 'left' } },
    visualMap: { show: legend, min: 0, max: maximum, dimension: 1, orient: 'horizontal', left: 'center', bottom: 0,
      itemWidth: 10, itemHeight: 60, textGap: 4, calculable: false, text: ['More tokens', 'Zero'] },
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip<CalendarPoint>(columns, 'tokens') },
    series: [{ type: 'heatmap', coordinateSystem: 'calendar', data: rows,
      selectedMode: 'single', emphasis: { focus: 'self' } }],
  }), [rows, range, maximum, observationDimension, legend])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) =>
    <ChartCanvas option={option} rows={rows} columns={columns} label={label} units="tokens" sizing="calendar"
      onSelect={select || onSelect ? (row, origin) => {
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
  return drill ? <ChartDrill units="tokens" levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()
}
