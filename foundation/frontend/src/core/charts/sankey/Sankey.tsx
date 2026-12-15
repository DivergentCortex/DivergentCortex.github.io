import { useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { SankeyChart } from 'echarts/charts'
import type { EChartsOption } from 'echarts'
import { tooltipSurface } from '../../components/Tooltip'
import { ChartCanvas } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { ChartColumns, Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { ChartObservations } from '../shared/ChartObservations'
import { chartLabel, observationReading } from '../shared/chartLabels'
import { ObservationTable } from '../shared/ObservationTable'
import { chartTooltip } from '../shared/tooltip'

echarts.use([SankeyChart])

export interface FlowNode { name: string; value: number }
export interface FlowLink { source: string; target: string; value: number }

export interface SankeyColumns<Node, Link> {
  node: Extract<keyof Node, string>
  category: Extract<keyof Link, string>
  series: Extract<keyof Link, string>
  value: Extract<keyof Link, string>
}

export function Sankey<Node extends object, Link extends object, Row extends object>({ rows, links, columns, label, onSelect, drill, nodeColor, linkColor }: {
  rows: Node[]
  links: Link[]
  columns?: SankeyColumns<Node, Link>
  label: string
  onSelect?: (row: Node, origin: HTMLElement) => void
  drill?: StaticDrillConfig<Node, Row>
  /** Identity colour of a node or a link, such as its provider's; the palette colours the rest. */
  nodeColor?: (node: Node) => string | undefined
  linkColor?: (link: Link) => string | undefined
}) {
  const keys = useMemo<SankeyColumns<Node, Link>>(() => columns ?? {
    node: 'name' as Extract<keyof Node, string>,
    category: 'source' as Extract<keyof Link, string>,
    series: 'target' as Extract<keyof Link, string>,
    value: 'value' as Extract<keyof Link, string>,
  }, [columns])
  const nodeColumns: ChartColumns<Node> = {
    category: keys.node,
    value: columns ? keys.node : 'value' as Extract<keyof Node, string>,
  }
  // A narrow plot keeps less room for the last nodes' names and wraps them in smaller type.
  const frame = useRef<HTMLDivElement>(null)
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setNarrow(entry.contentRect.width < 420))
    if (frame.current) observer.observe(frame.current)
    return () => observer.disconnect()
  }, [])
  const option = useMemo<EChartsOption>(() => {
    const linkColumns: ChartColumns<Link> = { category: keys.category, series: keys.series, value: keys.value }
    const linkTooltip = chartTooltip(linkColumns, 'tokens')
    const nodeTooltip = chartTooltip<Node>({ category: keys.node, value: 'value' as Extract<keyof Node, string> }, 'tokens')
    return {
      tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
        extraCssText: 'box-shadow:none', formatter: params => {
          if (!Array.isArray(params) && params.dataType === 'edge') return linkTooltip(params)
          if (!columns) return nodeTooltip(params)
          if (!Array.isArray(params) && params.data && typeof params.data === 'object') {
            return tooltipSurface([chartLabel((params.data as Node)[keys.node], 'category')])
          }
          return tooltipSurface([])
        } },
      series: [{ type: 'sankey',
        data: rows.map(row => {
          const color = nodeColor?.(row)
          return { ...row, name: chartLabel(row[keys.node], 'category'), ...(color && { itemStyle: { color } }) }
        }),
        links: links.map(link => ({
          ...link,
          ...(linkColor?.(link) && { lineStyle: { color: linkColor(link), opacity: 0.35 } }),
          source: chartLabel(link[keys.category], 'category'),
          target: chartLabel(link[keys.series], 'category'),
          value: link[keys.value] as number,
        })),
        // A fixed label column: the last nodes print their names beyond the plot, wrapped to fit it.
        left: 8, right: narrow ? 124 : 192, top: 8, bottom: 8, nodeGap: 14,
        label: { width: narrow ? 112 : 180, overflow: 'break', ...(narrow && { fontSize: 10 }) },
        draggable: false, nodeAlign: 'justify', layoutIterations: 0,
        emphasis: { focus: 'adjacency' } }],
    }
  }, [rows, links, keys, columns, narrow, nodeColor, linkColor])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) => <>
    <ChartCanvas option={option} rows={rows} columns={nodeColumns} label={label} sizing="flow"
      onSelect={select || onSelect ? (row, origin) => {
        if (!(keys.node in row)) return
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
    <ChartObservations title="Flow connections" caption="Flow connections">
      <ObservationTable label="Flow connections" headings={['from', 'to', 'tokens']} rows={links.map(link => ({
        key: JSON.stringify([link[keys.category], link[keys.series]]),
        cells: [{ text: chartLabel(link[keys.category], 'category') }, { text: chartLabel(link[keys.series], 'category') },
          { text: observationReading(link[keys.value]) }],
      }))} />
    </ChartObservations>
  </>
  return <div ref={frame}>{drill ? <ChartDrill units="tokens" levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()}</div>
}
