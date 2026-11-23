import { useMemo } from 'react'
import * as echarts from 'echarts/core'
import { SankeyChart } from 'echarts/charts'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { ChartObservations } from '../shared/ChartObservations'
import { chartTooltip } from '../shared/tooltip'

echarts.use([SankeyChart])

export interface FlowNode { name: string; value: number }
export interface FlowLink { source: string; target: string; value: number }
const columns = { category: 'name', value: 'value' } as const
const linkColumns = { category: 'source', series: 'target', value: 'value' } as const
const nodeTooltip = chartTooltip<FlowNode>(columns, 'tokens')
const linkTooltip = chartTooltip<FlowLink>(linkColumns, 'tokens')

export function Sankey<Row extends object>({ rows, links, label, onSelect, drill }: {
  rows: FlowNode[]
  links: FlowLink[]
  label: string
  onSelect?: (row: FlowNode, origin: HTMLElement) => void
  drill?: StaticDrillConfig<FlowNode, Row>
}) {
  const option = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: params =>
        !Array.isArray(params) && params.dataType === 'edge' ? linkTooltip(params) : nodeTooltip(params) },
    series: [{ type: 'sankey', data: rows, links, left: '4%', right: '26%', top: '8%', bottom: '8%',
      draggable: false, nodeAlign: 'justify', layoutIterations: 0,
      emphasis: { focus: 'adjacency' } }],
  }), [rows, links])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) => <>
    <ChartCanvas option={option} rows={rows} columns={columns} label={label} sizing="flow"
      onSelect={select || onSelect ? (row, origin) => {
        if (!('name' in row)) return
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
    <ChartObservations title="Flow connections">
      {links.map(link => <li key={JSON.stringify([link.source, link.target])}>
        {link.source} to {link.target}: {link.value} tokens
      </li>)}
    </ChartObservations>
  </>
  return drill ? <ChartDrill units="tokens" levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()
}
