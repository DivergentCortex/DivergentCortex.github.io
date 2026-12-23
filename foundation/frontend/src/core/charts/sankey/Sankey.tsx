import { useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { SankeyChart } from 'echarts/charts'
import { tooltipSurface } from '../../components/Tooltip'
import { ChartCanvas, type CanvasOption } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { ChartColumns, ChartFace, Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { ChartObservations } from '../shared/ChartObservations'
import { chartLabel, observationReading, servedName } from '../shared/chartLabels'
import { ObservationTable } from '../shared/ObservationTable'
import { chartTooltip } from '../shared/tooltip'
import { requireNamed } from '../shared/valueSiblings'

echarts.use([SankeyChart])

/** Pixels reserved beside the plot for the names of the first and of the last nodes, on a wide and on a narrow plot. */
const FIRST_NAMES = 124
const FIRST_NAMES_NARROW = 84
const LAST_NAMES = 192
const LAST_NAMES_NARROW = 124
/** Pixels between a name's box and the edge of its column. */
const NAME_CLEARANCE = 12
/** Pixels between neighbouring nodes, enough that the two-line names of two thin nodes stay apart. */
const NODE_GAP = 30
/** Height the plot takes per node: the gap above it and a share for the flows themselves. */
const NODE_ROOM = 36
/** The same gap and room on a dense plot, where every name keeps to one line. */
const NODE_GAP_DENSE = 11
const NODE_ROOM_DENSE = 16
/** Pixels above the first node and below the last, so a name of two or three lines there is never cut. */
const PLOT_EDGE = 20
/** How strongly a link wears its provider's colour, so crossing links stay readable through each other. */
const LINK_OPACITY = 0.35

export interface FlowNode { name: string; value: number }
export interface FlowLink { source: string; target: string; value: number }

export interface SankeyColumns<Node, Link> {
  node: Extract<keyof Node, string>
  /** The link columns naming where a flow starts, where it ends, and how much flows. */
  category: Extract<keyof Link, string>
  series: Extract<keyof Link, string>
  value: Extract<keyof Link, string>
  /**
   * The link column naming a provider. Links wear their provider's colour, and so does a node whose links
   * all share one provider; a node that serves several stays neutral.
   */
  provider?: Extract<keyof Link, string>
  /** The served names in the `category` column are identifiers; their underscores read as spaces. */
  words?: boolean
}

/** Flows between served nodes. A page passes its node rows, its link rows and their column names. */
export function Sankey<Node extends object, Link extends object, Row extends object>({ rows, links, columns, label, units = 'tokens', face, onSelect, drill, observations = face === undefined, dense = false, nodeColor, linkColor }: {
  rows: Node[]
  links: Link[]
  columns?: SankeyColumns<Node, Link>
  label: string
  units?: string
  /** Set on a card or in a dialog, whose own surface already names the chart. */
  face?: ChartFace
  onSelect?: (row: Node, origin: HTMLElement) => void
  drill?: StaticDrillConfig<Node, Row>
  /** Offer the nodes and the flow connections as tables under the chart. */
  observations?: boolean
  /** Draw the nodes close together with one-line names, so the chart fits a card beside others. */
  dense?: boolean
  /** Identity colour of a node or a link, when no `columns.provider` column is given. */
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
  const option = useMemo<CanvasOption>(() => ink => {
    requireNamed(rows, [keys.node])
    requireNamed(links, [keys.category, keys.series, keys.value, keys.provider])
    const starts = new Set<unknown>(links.map(link => link[keys.category]))
    const nodeName = (served: unknown) => servedName(served, 'category', Boolean(keys.words && starts.has(served)))
    const providers = new Map<unknown, Set<unknown>>()
    if (keys.provider) for (const link of links) for (const end of [link[keys.category], link[keys.series]]) {
      providers.set(end, (providers.get(end) ?? new Set()).add(link[keys.provider]))
    }
    const providerInk = (served: unknown) => typeof served === 'string' ? ink.provider(served) : undefined
    const nodeInk = (row: Node) => {
      if (keys.provider) {
        const [first, ...others] = providers.get(row[keys.node]) ?? []
        return (others.length === 0 && providerInk(first)) || ink.neutral
      }
      return nodeColor?.(row)
    }
    const linkInk = (link: Link) => (keys.provider ? (providerInk(link[keys.provider]) ?? ink.neutral) : undefined) ?? linkColor?.(link)
    const linkTooltip = chartTooltip({ category: 'source', series: 'target', value: 'value' }, units)
    const nodeTooltip = chartTooltip({ category: 'name', value: 'value' }, units)
    return {
      tooltip: { trigger: 'item', formatter: params => {
        if (Array.isArray(params)) return tooltipSurface('', [])
        if (params.dataType === 'edge') return linkTooltip(params)
        // A served node carries a name alone; its size is the sum ECharts lays out, which the page never served.
        return columns ? tooltipSurface(params.name, []) : nodeTooltip(params)
      } },
      series: [{ type: 'sankey',
        data: rows.map((row, chart_row) => {
          const color = nodeInk(row)
          return { ...row, name: nodeName(row[keys.node]), chart_row, ...(color && { itemStyle: { color } }) }
        }),
        links: links.map(link => {
          const color = linkInk(link)
          return { source: nodeName(link[keys.category]), target: nodeName(link[keys.series]), value: link[keys.value] as number,
            ...(color && { lineStyle: { color, opacity: LINK_OPACITY } }) }
        }),
        // Fixed label columns on both sides of the plot: the first nodes print their names to their left and the
        // last to their right, each wrapped to its column. No link runs behind a name, so it needs no box of its own.
        left: narrow ? FIRST_NAMES_NARROW : FIRST_NAMES, right: narrow ? LAST_NAMES_NARROW : LAST_NAMES, top: PLOT_EDGE, bottom: PLOT_EDGE, nodeGap: dense ? NODE_GAP_DENSE : NODE_GAP,
        label: { backgroundColor: 'transparent', width: (narrow ? LAST_NAMES_NARROW : LAST_NAMES) - NAME_CLEARANCE, overflow: dense ? 'truncate' : 'break', ...((narrow || dense) && { fontSize: 10 }) },
        levels: [{ depth: 0, label: { position: 'left', width: (narrow ? FIRST_NAMES_NARROW : FIRST_NAMES) - NAME_CLEARANCE } }],
        // Names of neighbouring thin nodes that would touch are moved apart vertically instead of stacking.
        labelLayout: { moveOverlap: 'shiftY' },
        draggable: false, nodeAlign: 'justify', layoutIterations: 0,
        emphasis: { focus: 'adjacency' } }],
    }
  }, [rows, links, keys, columns, units, narrow, dense, nodeColor, linkColor])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) => <>
    <ChartCanvas option={option} rows={rows} columns={nodeColumns} label={label} units={units} sizing="flow" minHeight={rows.length * (dense ? NODE_ROOM_DENSE : NODE_ROOM)} observationsInDrill={!observations}
      onSelect={select || onSelect ? (picked, origin) => {
        // A click on the plot hands back the drawn copy of a node; a click in the table, the served row itself.
        const node = 'chart_row' in picked ? rows[picked.chart_row as number] : picked
        if (!(keys.node in node)) return
        if (drill) select?.(selectCoordinates(node, drill.selectionKeys), origin)
        onSelect?.(node, origin)
      } : undefined} />
    {observations && <ChartObservations title="Flow connections" caption="Flow connections">
      <ObservationTable label="Flow connections" headings={['from', 'to', units]} rows={links.map(link => ({
        key: JSON.stringify([link[keys.category], link[keys.series]]),
        cells: [{ text: servedName(link[keys.category], 'category', Boolean(keys.words)) }, { text: chartLabel(link[keys.series], 'category') },
          { text: observationReading(link[keys.value], units) }],
      }))} />
    </ChartObservations>}
  </>
  return <div ref={frame}>{drill ? <ChartDrill units={units} levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()}</div>
}
