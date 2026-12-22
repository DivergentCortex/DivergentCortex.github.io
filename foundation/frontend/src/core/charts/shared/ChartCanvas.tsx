import { useEffect, useRef, useState, type CSSProperties } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import { DatasetComponent, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, MarkPointComponent, TitleComponent, TooltipComponent, TransformComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { logError } from '@modules/tslogger/browser'
import { ContentState } from '../../components/ContentState'
import { chartDepth, chartInk, chartTheme, type ChartInk } from './chartTheme'
import { chartPresentation, type ChartPaint } from './chartPresentation'
import { tooltipBox } from './tooltip'
import { chartLabel, observationReading } from './chartLabels'
import { ChartObservations } from './ChartObservations'
import { ObservationTable } from './ObservationTable'
import type { ChartCeiling, ChartColumns, ChartSizing, SeriesSlot } from './chartTypes'
import './ChartCanvas.css'

echarts.use([BarChart, GaugeChart, LineChart, PieChart, DatasetComponent, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, MarkPointComponent, TitleComponent, TooltipComponent, TransformComponent, CanvasRenderer])

const headingFor = (key: string, heading?: string) => heading ?? key.replaceAll('_', ' ')

/** A category or series cell; a provider or lane column, by key or heading, carries the provider's mark and colour. */
function nameCell<Row>(row: Row, column: Extract<keyof Row, string>, kind: 'category' | 'series', heading?: string) {
  const text = chartLabel(row[column], kind)
  const names = heading ?? column
  return { text, provider: names === 'provider' || names === 'lane' || names === 'usage_lane' ? text : null }
}

/** Reopens the tooltip under a held viewport point, read against where the chart sits now. */
function showHeldTip(chart: echarts.EChartsType | null, element: HTMLElement | null, point: { x: number; y: number } | null) {
  if (!chart || !element || !point) return
  const box = element.getBoundingClientRect()
  if (point.x < box.left || point.x > box.right || point.y < box.top || point.y > box.bottom) return
  chart.dispatchAction({ type: 'showTip', x: point.x - box.left, y: point.y - box.top })
}

/** A line as ECharts drew it: its samples' pixel points, x then y for each sample, stacked where the line is stacked. */
interface DrawnLineData {
  getLayout(key: 'points'): ArrayLike<number> | undefined
}

/**
 * The drawn line sample nearest a click that hit no mark: the sample at the clicked category, on the line drawn
 * closest to the pointer. A line draws a symbol only at its ends or alarms, so most samples have nothing to click.
 * Bars, slices and dials answer only through their own marks.
 */
function nearestLineSample(chart: echarts.EChartsType, point: [number, number]) {
  const drawn = chart.getOption().series
  const series = Array.isArray(drawn) ? drawn : []
  // ECharts serves no public read of a stacked sample's drawn point; its series data holds the layout it drew.
  const model = (chart as unknown as { getModel(): { getSeriesByIndex(index: number): { getData(): DrawnLineData } | undefined } }).getModel()
  let nearest: { data: unknown; meta: ChartClickMeta; distance: number } | undefined
  series.forEach((entry, seriesIndex) => {
    if (entry?.type !== 'line' || !chart.containPixel({ seriesIndex }, point)) return
    const [dataIndex] = chart.convertFromPixel({ seriesIndex }, point) as number[]
    const drawnY = model.getSeriesByIndex(seriesIndex)?.getData().getLayout('points')?.[dataIndex * 2 + 1]
    const values = Array.isArray(entry.data) ? entry.data : []
    if (typeof drawnY !== 'number' || !Number.isFinite(drawnY) || values[dataIndex] == null) return
    const distance = Math.abs(drawnY - point[1])
    if (!nearest || distance < nearest.distance) {
      nearest = { data: values[dataIndex], distance, meta: { seriesName: typeof entry.name === 'string' ? entry.name : undefined, seriesIndex, dataIndex } }
    }
  })
  return nearest
}

/** What ECharts' own click event carries beyond the clicked datapoint: which series and index, for a caller whose data is not itself a full row (a raw scalar or tuple in series.data). */
export interface ChartClickMeta {
  name?: string
  seriesName?: string
  seriesIndex?: number
  dataIndex?: number
}

/** A chart's option, or a builder that takes the Foundation colours and the plot's width in pixels when the canvas draws. */
export type CanvasOption = EChartsOption | ((ink: ChartInk, width: number) => EChartsOption)

/**
 * The whole option as drawn: the builder's marks, the theme's presentation, and the one shared tooltip box.
 * A polled chart redraws `still`, or the names at its line ends would fade in again at every poll.
 */
function drawnOption(element: HTMLElement, option: CanvasOption, paint: ChartPaint, still = false): EChartsOption {
  const presented = chartPresentation(typeof option === 'function' ? option(chartInk(element), element.clientWidth) : option, chartTheme(element), paint, chartDepth(element))
  return { ...presented, ...(presented.tooltip && { tooltip: { ...presented.tooltip, ...tooltipBox(element) } }),
    animation: !still && !matchMedia('(prefers-reduced-motion: reduce)').matches }
}

/** What the reader sees when a chart cannot be drawn: the builder's own reason, such as a missing configuration. */
const failureDetail = (error: unknown) => 'Chart rendering failed: ' + (error instanceof Error ? error.message : String(error))

/** The pixel box the plot draws in. */
export interface PlotSize {
  width: number
  height: number
}

export function ChartCanvas<Row extends object>({ option, rows, columns, label, units, sizing = 'trend', observationsInDrill = false, seriesSlot, areaPaint, ceiling, holdTooltip = false, minHeight, framed = false, rowHeight, onPlotSize, onSelect }: {
  option: CanvasOption
  rows: Row[]
  columns: ChartColumns<Row>
  label: string
  units?: string
  sizing?: ChartSizing
  observationsInDrill?: boolean
  seriesSlot?: SeriesSlot
  areaPaint?: 'series'
  ceiling?: ChartCeiling
  /** For a polled chart: new data redraws it without animation and reopens the tooltip under a resting pointer. */
  holdTooltip?: boolean
  /** Pixels the chart's content needs when that passes the height of its sizing, such as one row per series. */
  minHeight?: number
  /** Keep the card at its sizing height and scroll a taller chart inside it. */
  framed?: boolean
  /** Pixels one row takes, so a framed chart ends on a whole row. */
  rowHeight?: number
  /** Told the plot's pixel box whenever it changes, for a chart whose layout depends on its room. */
  onPlotSize?: (size: PlotSize) => void
  onSelect?: (row: Row, origin: HTMLElement, meta: ChartClickMeta) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const instance = useRef<echarts.EChartsType | null>(null)
  const latest = useRef({ option, onSelect, onPlotSize, paint: { seriesSlot, areaPaint, ceiling } })
  latest.current = { option, onSelect, onPlotSize, paint: { seriesSlot, areaPaint, ceiling } }
  const [failure, setFailure] = useState<string>()
  useEffect(() => {
    const element = host.current!
    const controller = new AbortController()
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const contrast = matchMedia('(prefers-contrast: more)')
    const forced = matchMedia('(forced-colors: active)')
    let scheduled = 0
    let disposed = false
    const draw = () => {
      scheduled = 0
      if (disposed || !element.isConnected || !element.clientWidth || !element.clientHeight) return
      latest.current.onPlotSize?.({ width: element.clientWidth, height: element.clientHeight })
      try {
        if (!instance.current) {
          instance.current = echarts.init(element, chartTheme(element))
          // ECharts answers a click on a data mark first; a click it did not answer takes the nearest line sample.
          let answered = false
          instance.current.on('click', (event: unknown) => {
            if (event && typeof event === 'object' && 'data' in event) {
              answered = true
              const { name, seriesName, seriesIndex, dataIndex } = event as ChartClickMeta
              latest.current.onSelect?.(event.data as Row, element, { name, seriesName, seriesIndex, dataIndex })
            }
          })
          instance.current.getZr().on('click', event => {
            const handled = answered
            answered = false
            if (handled || !instance.current || !latest.current.onSelect) return
            const sample = nearestLineSample(instance.current, [event.offsetX, event.offsetY])
            if (sample) latest.current.onSelect(sample.data as Row, element, sample.meta)
          })
        }
        instance.current.setOption(drawnOption(element, latest.current.option, latest.current.paint), { notMerge: true })
        instance.current.resize()
        showHeldTip(instance.current, element, pointer.current)
      } catch (error) {
        logError(error instanceof Error ? error : new Error(String(error)), { source: 'chart draw' })
        setFailure(failureDetail(error))
      }
    }
    const schedule = () => { cancelAnimationFrame(scheduled); scheduled = requestAnimationFrame(draw) }
    const observer = new ResizeObserver(schedule)
    observer.observe(element)
    const refreshTheme = () => {
      try {
        instance.current?.setTheme(chartTheme(element))
        schedule()
      } catch (error) {
        logError(error instanceof Error ? error : new Error(String(error)), { source: 'chart theme update' })
        setFailure('Chart appearance could not update.')
      }
    }
    motion.addEventListener('change', schedule, { signal: controller.signal })
    contrast.addEventListener('change', refreshTheme, { signal: controller.signal })
    forced.addEventListener('change', refreshTheme, { signal: controller.signal })
    schedule()
    return () => {
      disposed = true
      controller.abort()
      cancelAnimationFrame(scheduled)
      observer.disconnect()
      instance.current?.dispose()
      instance.current = null
    }
  }, [])
  useEffect(() => {
    try {
      if (host.current) instance.current?.setOption(drawnOption(host.current, option, { seriesSlot, areaPaint, ceiling }, holdTooltip), { notMerge: true })
      showHeldTip(instance.current, host.current, pointer.current)
    } catch (error) {
      logError(error instanceof Error ? error : new Error(String(error)), { source: 'chart option update' })
      setFailure(failureDetail(error))
    }
  }, [option, seriesSlot, areaPaint, ceiling?.value, ceiling?.label, holdTooltip])
  return <div className="cortex-chart-region" data-sizing={sizing} data-framed={framed || undefined}
    style={framed && rowHeight ? { '--cortex-chart-row': `${rowHeight}px` } as CSSProperties : undefined}>
    {failure && <ContentState status="error" detail={failure} />}
    <div ref={host} className="cortex-chart" role="img" tabIndex={0} aria-label={label} style={{ minHeight }}
      onPointerMove={holdTooltip ? event => { pointer.current = { x: event.clientX, y: event.clientY } } : undefined}
      onPointerLeave={() => { pointer.current = null }} />
    {/* A table of names alone, with nothing to open, tells the reader nothing the chart does not. */}
    {!observationsInDrill && (onSelect || columns.measures || columns.value !== columns.category) && <ChartObservations title={`Chart data for ${label}`} selectable={Boolean(onSelect)}>
      <ObservationTable label={`Chart data for ${label}`}
        headings={[headingFor(columns.category, columns.headings?.category),
          ...(columns.series ? [headingFor(columns.series, columns.headings?.series)] : []),
          ...(columns.measures ? columns.measures.map(measure => measure.label)
            : columns.value === columns.category ? [] : [columns.headings?.value ?? units ?? headingFor(columns.value)])]}
        rows={rows.map(row => ({
          key: JSON.stringify([row[columns.category], columns.series && row[columns.series]]),
          cells: [nameCell(row, columns.category, 'category', columns.headings?.category),
            ...(columns.series ? [nameCell(row, columns.series, 'series', columns.headings?.series)] : []),
            ...(columns.measures
              ? columns.measures.map(measure => ({ text: observationReading(row[measure.column], units) }))
              : columns.value === columns.category ? []
                : [{ text: observationReading(row[columns.valueText ?? columns.value], units) }])],
          onSelect: onSelect ? (origin: HTMLElement) => onSelect(row, origin,
            { name: String(row[columns.category]), seriesName: columns.series ? String(row[columns.series]) : undefined }) : undefined,
        }))} />
    </ChartObservations>}
  </div>
}
