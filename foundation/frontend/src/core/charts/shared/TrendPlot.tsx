import { useMemo } from 'react'
import { ContentState } from '../../components/ContentState'
import { useElementWidth } from '../../runtime/useElementWidth'
import { ChartCanvas, type CanvasOption } from './ChartCanvas'
import { trend, trendHeight, trendNaming } from './builders/trend'
import { observationReading } from './chartLabels'
import { chartLines, fromFirstReading } from './chartLines'
import type { ChartColumns, ChartFace, ChartSizing, PreparedPoint, SeriesConfig, TrendParts } from './chartTypes'
import { servedThresholds, sharedLimit } from './valueSiblings'

/** One drawn reading, as the data table lists it. */
interface DrawnReading<Row extends object> {
  category: string
  series: string
  value: unknown
  point?: PreparedPoint<Row>
}

export interface TrendPlotProps<Row extends object> {
  title: string
  rows: Row[]
  columns: ChartColumns<Row>
  series?: readonly SeriesConfig[]
  units: string
  parts: TrendParts
  face?: ChartFace
  sizing?: ChartSizing
  onSelect?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
}

/** Served rows as lines, a stack or small multiples, with every optional part a trend can have. */
export function TrendPlot<Row extends object>({ title, rows, columns, series, units, parts, face, sizing, onSelect }: TrendPlotProps<Row>) {
  const [frame, width] = useElementWidth()
  const { newestFirst, startAtFirstReading, identity } = parts
  const data = useMemo(() => {
    const served = chartLines(rows, columns, series, newestFirst)
    const drawn = startAtFirstReading ? fromFirstReading(served) : served
    // A lone series the page had to label is served under a column name, so the chart's title names it better.
    const titled = drawn.lines.length === 1 && identity !== 'provider' && series?.some(entry => entry.id === drawn.lines[0].identity)
    return titled ? { ...drawn, lines: [{ ...drawn.lines[0], name: '' }] } : drawn
  }, [rows, columns, series, newestFirst, startAtFirstReading, identity])
  const naming = trendNaming(data.lines.length, parts)
  const names = useMemo(() => data.lines.map(line => line.name || title), [data, title])
  const height = useMemo(() => trendHeight(naming, names, width), [naming, names, width])
  const ceiling = columns.ceiling && sharedLimit(rows, columns.ceiling)
  const option = useMemo<CanvasOption>(() => ink => trend({ data, units, title, naming, parts, compact: face === 'card' || face === 'short',
    thresholds: servedThresholds(rows, columns), ceiling: typeof ceiling === 'number' ? ceiling : undefined, operands: columns.operands, width }, ink),
  [data, units, title, naming, parts, face, rows, columns, ceiling, width])
  const readings = useMemo<DrawnReading<Row>[]>(() => data.lines.flatMap((line, index) => data.categories.map((category, at) =>
    ({ category, series: names[index], value: line.points[at]?.value ?? null, point: line.points[at] }))), [data, names])
  const readingColumns = useMemo<ChartColumns<DrawnReading<Row>>>(() => ({ category: 'category', value: 'value',
    ...(data.lines.length > 1 && { series: 'series' }), headings: { category: columns.headings?.category ?? String(columns.category).replaceAll('_', ' '),
      series: columns.headings?.series ?? 'series', value: columns.headings?.value } }), [columns, data])

  if (!data.lines.some(line => line.values.some(value => value !== null))) {
    return <ContentState status="empty" detail={`${title} has no readings.`} />
  }
  return <div ref={frame}>
    <ChartCanvas<DrawnReading<Row>> option={option} rows={readings} columns={readingColumns} label={title} units={units} holdTooltip
      areaPaint="series" observationsInDrill={face !== undefined} minHeight={height}
      sizing={parts.panels || naming === 'columns' ? 'flow' : sizing ?? (face === 'short' ? 'compactTrend' : 'trend')}
      ceiling={naming !== 'panels' && typeof ceiling === 'number' ? { value: ceiling, label: `usable ${observationReading(ceiling)} ${units}` } : undefined}
      onSelect={onSelect && ((reading, origin, { seriesIndex, dataIndex }) => {
        // The table hands over its own reading; a mark on the plot says which line and sample it is.
        const point = reading && typeof reading === 'object' && 'point' in reading ? reading.point
          : data.lines[seriesIndex ?? -1]?.points[dataIndex ?? -1]
        if (point) onSelect(point, origin)
      })} />
  </div>
}
