import { useMemo } from 'react'
import { ChartCanvas, type CanvasOption } from './ChartCanvas'
import { TrendPlot } from './TrendPlot'
import { rankedRowHeight } from './builders/bars'
import { servedName } from './chartLabels'
import { chartLines } from './chartLines'
import { chartOptions, chartSizing, type MarkPlotKind } from './chartOptions'
import type { BarParts, ChartColumns, ChartFace, ChartSizing, Plot, PreparedPoint, SeriesConfig, TrendParts } from './chartTypes'
import type { GaugeSlot } from './builders/ringGauge'

export interface ChartPlotProps<Row extends object> {
  title: string
  plot: Plot
  rows: Row[]
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  units: string
  /** The optional parts switched on; each kind of plot reads the ones it has. */
  parts?: TrendParts & BarParts
  face?: ChartFace
  sizing?: ChartSizing
  gaugeSlots?: readonly GaugeSlot[]
  onSelect?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
}

/** A row as drawn: its served columns, its category as the reader sees it, and the served row it came from. */
type DrawnRow = Record<string, unknown> & { chart_row: number }
const NO_PARTS: TrendParts & BarParts = {}

/** Every plot but a trend: one mark per served row. */
function MarkPlot<Row extends object>({ title, plot, rows, columns, series, units, parts = NO_PARTS, face, sizing = chartSizing[plot], gaugeSlots, onSelect }: ChartPlotProps<Row> & { plot: MarkPlotKind }) {
  // Stacked bars take the same two row shapes as a trend, so a series served as arrays needs no flattening by the page.
  const stacked = useMemo(() => plot === 'stackedBars' ? chartLines(rows, columns, series, parts.newestFirst) : undefined,
    [plot, rows, columns, series, parts.newestFirst])
  const points = useMemo<PreparedPoint<Row>[]>(() => stacked ? stacked.lines.flatMap(line => line.points.filter(point => point !== undefined))
    : rows.map((row, index) => ({ row, index, category: [columns.category, ...(columns.qualifiers ?? [])]
      .map(column => servedName(row[column], 'category', columns.words)).join(' · '), value: row[columns.value] })),
  [stacked, rows, columns])
  const drawn = useMemo<DrawnRow[]>(() => {
    if (!stacked) return points.map(({ row, category }, chart_row) => ({ ...row, [columns.category]: category, chart_row }))
    const names = stacked.lines.flatMap(line => line.points.filter(point => point !== undefined).map(() => line.name))
    return points.map(({ category, value }, chart_row) => ({ category, value, series: names[chart_row], chart_row }))
  }, [stacked, points, columns])
  const drawnColumns = useMemo(() => (stacked ? { category: 'category', value: 'value', series: 'series', headings: columns.headings }
    : columns) as ChartColumns<DrawnRow>, [stacked, columns])
  const option = useMemo<CanvasOption>(() => (ink, width) => chartOptions(plot, { ...parts, rows: drawn, columns: drawnColumns, units,
    series: stacked ? undefined : series, sizing, face, width, gaugeSlots }, ink),
  [plot, parts, drawn, drawnColumns, units, stacked, series, sizing, face, gaugeSlots])
  const ranked = plot === 'bars' && !parts.upright && sizing === 'ranked'
  const rowHeight = rankedRowHeight(face, columns.measures?.length)
  return <ChartCanvas<DrawnRow> option={option} rows={drawn} columns={drawnColumns} label={title} units={units} sizing={sizing} holdTooltip
    observationsInDrill={face !== undefined} seriesSlot={parts.seriesSlot}
    framed={ranked && (face === 'card' || face === 'short')} rowHeight={rowHeight} minHeight={ranked ? rows.length * rowHeight : undefined}
    onSelect={onSelect && ((row, origin) => onSelect(points[row.chart_row], origin))} />
}

/** Any plot, from its kind, its rows and the parts a page switched on. */
export function ChartPlot<Row extends object>(props: ChartPlotProps<Row>) {
  const { plot, parts = NO_PARTS } = props
  const stacking = plot === 'stackedArea'
  const trendParts = useMemo(() => stacking ? { ...parts, stack: true } : parts, [stacking, parts])
  return plot === 'trend' || plot === 'stackedArea' ? <TrendPlot {...props} parts={trendParts} /> : <MarkPlot {...props} plot={plot} />
}
