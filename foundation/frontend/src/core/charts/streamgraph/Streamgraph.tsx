import { useMemo } from 'react'
import * as echarts from 'echarts/core'
import { ThemeRiverChart } from 'echarts/charts'
import { SingleAxisComponent } from 'echarts/components'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { chartTooltip } from '../shared/tooltip'

echarts.use([ThemeRiverChart, SingleAxisComponent])

/** Supplied, aligned tuples: local_date, total_tokens, exact_model. No gap filling. */
export type StreamPoint = [string, number, string]
const columns = { category: '0', value: '1', series: '2' } as const

export function Streamgraph<Row extends object>({ rows, label, onSelect, drill }: {
  rows: StreamPoint[]
  label: string
  onSelect?: (row: StreamPoint, origin: HTMLElement) => void
  drill?: StaticDrillConfig<StreamPoint, Row>
}) {
  const option = useMemo<EChartsOption>(() => ({
    singleAxis: { type: 'time', top: '12%', bottom: '20%', left: '4%', right: '4%' },
    legend: { bottom: 0 },
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip<StreamPoint>(columns, 'tokens') },
    series: [{ type: 'themeRiver', data: rows, label: { show: true },
      emphasis: { focus: 'self' }, selectedMode: 'single' }],
  }), [rows])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) =>
    <ChartCanvas option={option} rows={rows} columns={columns} label={label} sizing="trend"
      onSelect={select || onSelect ? (row, origin) => {
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
  return drill ? <ChartDrill units="tokens" levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()
}
