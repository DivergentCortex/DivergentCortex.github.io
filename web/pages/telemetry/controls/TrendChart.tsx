import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '@/core/charts/shared/ChartCanvas'
import { columnLegend, directLabels, panelsHeight, rowMultiples, rowsHeight, smallMultiples } from '@/core/charts/shared/seriesIdentity'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { useElementWidth } from '@/core/runtime/useElementWidth'
import { seriesFieldLabel } from '../format/labels'
import { ContentState } from '@/core/components/ContentState'
import { chartTokens, fade, paletteColor } from '../charts/chartTokens'
import { NOT_REPORTED } from '../data/served'
import type { Envelope, SeriesRow } from '../data/types'

interface LongRow {
  category: string
  value: number | null
  series: string
}

const longColumns = { category: 'category', value: 'value', series: 'series' } as const

/** Past this many series a colour alone no longer names a line, so each line carries its name. */
const COLOR_NAMED_SERIES = 4
/** Past this many overlaid series the lines are unreadable in one plot, so each takes its own panel. */
const SHARED_PLOT_SERIES = 12
const LINE_STYLES = ['solid', 'dashed', 'dotted'] as const
/** A third mark of identity: colour and line style together repeat every twelfth series. */
const SYMBOLS = ['circle', 'rect', 'triangle', 'diamond', 'emptyCircle', 'emptyRect'] as const

/**
 * Served time series (aligned sample clocks and values) with their value scale, time span and series
 * names. Overlaid lines each read their own band; process series stack under their capacity ceiling.
 */
export function TrendChart({ title, envelope, series, unit, compact = false, name, short = false, panels = false, processPanels = false }: {
  title: string
  /** Live samples and any failure from the chart's provider. */
  envelope?: Envelope
  /** The served column that names each series, such as metric or fan_label. */
  series: string
  unit: string
  /** Finer lines with no sample symbols, for a card face. */
  compact?: boolean
  short?: boolean
  /** One named panel per series, each on its own scale. */
  panels?: boolean
  /** Process series take named panels in place of the stack, for a face too narrow to name a stack. */
  processPanels?: boolean
  /** The reading name of a single series whose served identity is a column name, not a label. */
  name?: string
}) {
  const tokens = useMemo(() => chartTokens(), [])
  const rows = (envelope?.rows ?? []) as SeriesRow[]
  const processes = rows.length > 0 && rows.every(row => row.dimension_id)
  const single = Boolean(name) && rows.length === 1 && !processes
  const seriesLabel = (row: SeriesRow): string => {
    if (single) return name!
    const served = String(row[series] ?? NOT_REPORTED)
    return processes ? served : seriesFieldLabel(served)
  }
  const capacity = rows[0]?.capacity_mib
  const panelled = panels || (processes ? processPanels : rows.length > SHARED_PLOT_SERIES)
  // Names at the line ends collide into one smear past the shared-plot limit, so a larger stack takes
  // every name in columns under the plot.
  const labelled = !panelled && rows.length <= SHARED_PLOT_SERIES && (processes || rows.length > COLOR_NAMED_SERIES)
  const columned = !panelled && rows.length > SHARED_PLOT_SERIES
  const [frame, width] = useElementWidth()
  const columns = useMemo(() => columned && width > 0 ? columnLegend(rows.map(seriesLabel), width) : undefined,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, columned, width, series, single, name])
  // Process panels and rows grow with the number of consumers, so none is drawn over its neighbour.
  const minHeight = columns?.height ?? (processes && panelled ? (panels ? panelsHeight : rowsHeight)(rows.length) : undefined)
  const longRows = useMemo<LongRow[]>(() => rows.flatMap(row =>
    row.sample_clocks.map((clock, i) => ({ category: clock, series: seriesLabel(row), value: row.values[i] ?? null }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, series, single, name])
  const option = useMemo<EChartsOption>(() => {
    const cats = rows[0]?.sample_clocks ?? []
    const tooltip = { trigger: 'axis' as const, confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(longColumns, unit, { wrapColumns: rows.length > SHARED_PLOT_SERIES }) }
    // Each panel is named by its own title, so panels take no legend.
    if (panelled) {
      const multiples = processes && !panels ? rowMultiples : smallMultiples
      return { tooltip, ...multiples(rows.map(row => ({ name: seriesLabel(row), values: row.values })), cats, unit,
        typeof capacity === 'number' ? capacity : undefined, width || undefined) }
    }
    const names = labelled ? directLabels(rows.map(seriesLabel)) : undefined
    return {
      grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '1%', right: names?.inset ?? '4%',
        ...(columns?.grid ?? { top: 40, bottom: 4 }) },
      legend: columns?.legend ?? { type: 'scroll', top: 0, right: 0, left: 48 },
      tooltip,
      xAxis: { type: 'category', boundaryGap: false, data: cats,
        // The newest clock ends at the plot's edge, so the plot keeps no room for half a label past it.
        // A card face shows only the ends of its span, so a dated clock between them never hides one.
        axisLabel: { showMinLabel: true, showMaxLabel: true, hideOverlap: true, alignMaxLabel: 'right',
          ...(compact && { interval: Math.max(cats.length - 2, 0) }) } },
      yAxis: { type: 'value', name: unit },
      series: rows.map((row, i) => {
        const color = paletteColor(tokens, i)
        const everySymbol = !compact && !processes && cats.length <= 31
        return {
          type: 'line' as const, name: seriesLabel(row), smooth: processes ? false : 0.35, smoothMonotone: 'x' as const,
          showSymbol: everySymbol || columned, connectNulls: false, data: row.values,
          ...(columned && { symbol: SYMBOLS[((i - i % SHARED_PLOT_SERIES) / SHARED_PLOT_SERIES) % SYMBOLS.length], symbolSize: 7 }),
          stack: processes ? 'processes' : undefined,
          itemStyle: { color }, lineStyle: { color, width: compact ? 1.5 : 2, type: LINE_STYLES[i % LINE_STYLES.length] },
          areaStyle: { color: fade(color, processes ? 0.45 : 0.16) },
          emphasis: { focus: 'series' as const },
          ...names?.series(row.values, everySymbol),
        }
      }),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, compact, tokens, unit, series, single, name, processes, panelled, labelled, columns, width])

  if (!rows.some(row => row.values.some(value => value !== null))) {
    return <ContentState status="unavailable" detail={envelope?.error?.message ?? `${title} has no live samples.`} />
  }

  return <div ref={frame}>
    <ChartCanvas option={option} rows={longRows} columns={longColumns} label={title} units={unit} holdTooltip
      sizing={panels || columned ? 'flow' : short ? 'compactTrend' : 'trend'} observationsInDrill
      areaPaint={panelled || rows.length > tokens.palette.length ? 'series' : undefined}
      minHeight={minHeight} framed={processes && processPanels && !panels}
      ceiling={!panelled && typeof capacity === 'number' ? { value: capacity, label: `usable ${capacity} ${unit}` } : undefined} />
  </div>
}
