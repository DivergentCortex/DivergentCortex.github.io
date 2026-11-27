import { useEffect, useId, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import { DatasetComponent, GridComponent, LegendComponent, TitleComponent, TooltipComponent, TransformComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { log, logError } from '@modules/tslogger/browser'
import { Button } from '../../components/Button'
import { ContentState } from '../../components/ContentState'
import { chartTheme } from './chartTheme'
import { chartPresentation } from './chartPresentation'
import { chartLabel } from './chartLabels'
import { ChartObservations } from './ChartObservations'
import type { ChartClick, ChartColumns, ChartSizing, PreparedPlot, PreparedPoint } from './chartTypes'
import './ChartCanvas.css'

echarts.use([BarChart, GaugeChart, LineChart, PieChart, DatasetComponent, GridComponent, LegendComponent, TitleComponent, TooltipComponent, TransformComponent, CanvasRenderer])

/** The keyboard list of a served-series plot: every drawn point, in served order. */
function PreparedObservations<Row extends object>({ prepared, onSelectPoint, missingText }: {
  prepared: PreparedPlot<Row>
  onSelectPoint?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
  missingText?: string
}) {
  const categories = prepared.rows.length > 0 && Array.isArray(prepared.rows[0][prepared.category])
    ? prepared.rows[0][prepared.category] as unknown[]
    : []
  return <>{prepared.rows.flatMap(row => {
    const values = Array.isArray(row[prepared.values]) ? row[prepared.values] as unknown[] : []
    return categories.map((category, index) => {
      const text = [chartLabel(category, 'category', missingText), chartLabel(row[prepared.id], 'series', missingText),
        chartLabel(values[index], 'observation', missingText)].join(' ')
      const point = { row, index, category: String(category), value: values[index] }
      return <li key={JSON.stringify([category, String(row[prepared.id])])}>{onSelectPoint ?
        <Button compact variant="quiet" onClick={event => onSelectPoint(point, event.currentTarget)}>{text}</Button> :
        <span>{text}</span>}</li>
    })
  })}</>
}

export function ChartCanvas<Row extends object>({ option, rows, columns, label, sizing = 'trend', height, observations = true, observationMode = 'inline', onSelect, onSelectPoint, prepared, missingText }: {
  option: EChartsOption
  rows: Row[]
  columns: ChartColumns<Row>
  label: string
  sizing?: ChartSizing
  /** Drawn height of the plot; the sizing token applies when omitted. */
  height?: string
  /** Renders the keyboard observation list and links it to the canvas. */
  observations?: boolean
  /** `focus` keeps the list visually hidden until it receives keyboard focus. */
  observationMode?: 'inline' | 'focus'
  onSelect?: (row: Row, origin: HTMLElement) => void
  /** Reports a clicked point of a served-series plot with its served row and aligned index. */
  onSelectPoint?: (point: PreparedPoint<Row>, origin: HTMLElement) => void
  /** Served categories and series; when present the plot and its keyboard list render these. */
  prepared?: PreparedPlot<Row>
  /** Display text for a null or undefined observation in the keyboard list. */
  missingText?: string
}) {
  const observationsId = useId()
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<echarts.EChartsType | null>(null)
  const latest = useRef({ option, onSelect, onSelectPoint, prepared, label })
  latest.current = { option, onSelect, onSelectPoint, prepared, label }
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
            if (!event || typeof event !== 'object') return
            const click = event as ChartClick
            const report = latest.current.onSelectPoint
            if (report) {
              const prepared = latest.current.prepared
              const seriesIndex = typeof click.seriesIndex === 'number' ? click.seriesIndex : -1
              const entry = prepared && seriesIndex >= 0 ? prepared.rows[seriesIndex] : undefined
              const served = prepared?.rows[0]?.[prepared.category]
              let index = -1
              if (entry && Array.isArray(served)) {
                if (typeof click.dataIndex === 'number' && click.dataIndex >= 0 && click.dataIndex < served.length) index = click.dataIndex
                if (index < 0) index = served.indexOf(click.name)
                if (index < 0 && click.event && typeof click.event.offsetX === 'number' && typeof click.event.offsetY === 'number') {
                  const nearest = instance.current?.convertFromPixel({ seriesIndex }, [click.event.offsetX, click.event.offsetY])
                  if (Array.isArray(nearest) && typeof nearest[0] === 'number' && nearest[0] >= 0 && nearest[0] < served.length) index = Math.round(nearest[0])
                }
              }
              if (entry && index >= 0) report({ row: entry, index, category: String((served as unknown[])[index]), value: click.data }, element)
              else log('Chart point click did not resolve a served category', 'warning', { data: { chart: latest.current.label, seriesIndex, dataIndex: click.dataIndex, name: click.name } })
              return
            }
            if ('data' in click) latest.current.onSelect?.(click.data as Row, element)
          })
        }
        instance.current.setOption({ ...chartPresentation(latest.current.option, chartTheme(element)), animation: !motion.matches }, { notMerge: true })
        instance.current.resize()
      } catch (error) {
        logError(error, { source: 'foundation.chart.canvas.draw', data: { chart: latest.current.label } })
        setFailure('Chart rendering failed. The observations remain available below.')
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
        logError(error, { source: 'foundation.chart.canvas.appearance', data: { chart: latest.current.label } })
        setFailure('Chart appearance could not update. The observations remain available below.')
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
      if (host.current) instance.current?.setOption({ ...chartPresentation(option, chartTheme(host.current)), animation: !matchMedia('(prefers-reduced-motion: reduce)').matches }, { notMerge: true })
    } catch (error) {
      logError(error, { source: 'foundation.chart.canvas.option', data: { chart: latest.current.label } })
      setFailure('Chart rendering failed. The observations remain available below.')
    }
  }, [option])
  return <div className="cortex-chart-region" data-sizing={sizing} data-observations={observationMode === 'focus' ? 'focus' : undefined}>
    {failure && <ContentState status="error" detail={failure} />}
    <div ref={host} className="cortex-chart" role="img" tabIndex={observations ? 0 : undefined}
      aria-label={label} aria-describedby={observations ? observationsId : undefined}
      style={height ? { height } : undefined} />
    {observations && <ChartObservations title="Observations and keyboard selection" id={observationsId}>
      {prepared ? <PreparedObservations prepared={prepared} onSelectPoint={onSelectPoint} missingText={missingText} /> : rows.map(row => {
        const identity = JSON.stringify([row[columns.category], columns.series && row[columns.series]])
        const text = [chartLabel(row[columns.category], 'category', missingText),
          ...(columns.series ? [chartLabel(row[columns.series], 'series', missingText)] : []),
          chartLabel(row[columns.valueText ?? columns.value], 'observation', missingText)].join(' ')
        return <li key={identity}>{onSelect ?
          <Button compact variant="quiet" onClick={event => onSelect(row, event.currentTarget)}>{text}</Button> :
          <span>{text}</span>}</li>
      })}
    </ChartObservations>}
  </div>
}
