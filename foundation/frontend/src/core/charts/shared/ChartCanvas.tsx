import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import { DatasetComponent, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TitleComponent, TooltipComponent, TransformComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { logError } from '@modules/tslogger/browser'
import { ContentState } from '../../components/ContentState'
import { chartTheme } from './chartTheme'
import { chartPresentation } from './chartPresentation'
import { chartLabel, observationReading } from './chartLabels'
import { ChartObservations } from './ChartObservations'
import { ObservationTable } from './ObservationTable'
import type { ChartCeiling, ChartColumns, ChartSizing, SeriesSlot } from './chartTypes'
import './ChartCanvas.css'

echarts.use([BarChart, GaugeChart, LineChart, PieChart, DatasetComponent, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TitleComponent, TooltipComponent, TransformComponent, CanvasRenderer])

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

/** What ECharts' own click event carries beyond the clicked datapoint: which named series and index, for a caller whose data is not itself a full row (a raw scalar or tuple in series.data). */
export interface ChartClickMeta {
  name?: string
  seriesName?: string
  dataIndex?: number
}

export function ChartCanvas<Row extends object>({ option, rows, columns, label, units, sizing = 'trend', observationsInDrill = false, seriesSlot, areaPaint, ceiling, holdTooltip = false, minHeight, framed = false, onSelect }: {
  option: EChartsOption
  rows: Row[]
  columns: ChartColumns<Row>
  label: string
  units?: string
  sizing?: ChartSizing
  observationsInDrill?: boolean
  seriesSlot?: SeriesSlot
  areaPaint?: 'series'
  ceiling?: ChartCeiling
  /** Reopen the tooltip under a resting pointer after new data redraws the chart, for a polled chart. */
  holdTooltip?: boolean
  /** Pixels the chart's content needs when that passes the height of its sizing, such as one row per series. */
  minHeight?: number
  /** Keep the card at its sizing height and scroll a taller chart inside it. */
  framed?: boolean
  onSelect?: (row: Row, origin: HTMLElement, meta: ChartClickMeta) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const instance = useRef<echarts.EChartsType | null>(null)
  const latest = useRef({ option, onSelect, paint: { seriesSlot, areaPaint, ceiling } })
  latest.current = { option, onSelect, paint: { seriesSlot, areaPaint, ceiling } }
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
      try {
        if (!instance.current) {
          instance.current = echarts.init(element, chartTheme(element))
          instance.current.on('click', (event: unknown) => {
            if (event && typeof event === 'object' && 'data' in event) {
              const click = event as { name?: string; seriesName?: string; dataIndex?: number }
              latest.current.onSelect?.(event.data as Row, element, { name: click.name, seriesName: click.seriesName, dataIndex: click.dataIndex })
            }
          })
        }
        instance.current.setOption({ ...chartPresentation(latest.current.option, chartTheme(element), latest.current.paint), animation: !motion.matches }, { notMerge: true })
        instance.current.resize()
        showHeldTip(instance.current, element, pointer.current)
      } catch (error) {
        logError(error instanceof Error ? error : new Error(String(error)), { source: 'chart draw' })
        setFailure('Chart rendering failed.')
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
      if (host.current) instance.current?.setOption({ ...chartPresentation(option, chartTheme(host.current), { seriesSlot, areaPaint, ceiling }), animation: !matchMedia('(prefers-reduced-motion: reduce)').matches }, { notMerge: true })
      showHeldTip(instance.current, host.current, pointer.current)
    } catch (error) {
      logError(error instanceof Error ? error : new Error(String(error)), { source: 'chart option update' })
      setFailure('Chart rendering failed.')
    }
  }, [option, seriesSlot, areaPaint, ceiling?.value, ceiling?.label])
  return <div className="cortex-chart-region" data-sizing={sizing} data-framed={framed || undefined}>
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
