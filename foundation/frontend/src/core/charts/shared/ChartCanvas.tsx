import { useEffect, useRef, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, GaugeChart, LineChart, PieChart } from 'echarts/charts'
import { DatasetComponent, GridComponent, LegendComponent, TitleComponent, TooltipComponent, TransformComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'
import { Button } from '../../components/Button'
import { ContentState } from '../../components/ContentState'
import { RecessedWell } from '../../components/RecessedWell'
import { chartTheme } from './chartTheme'
import { chartPresentation } from './chartPresentation'
import { chartLabel } from './chartLabels'
import { ChartObservations } from './ChartObservations'
import type { ChartColumns, ChartSizing } from './chartTypes'
import './ChartCanvas.css'

echarts.use([BarChart, GaugeChart, LineChart, PieChart, DatasetComponent, GridComponent, LegendComponent, TitleComponent, TooltipComponent, TransformComponent, CanvasRenderer])

const observationNumber = new Intl.NumberFormat(undefined, { maximumSignificantDigits: 6, useGrouping: false })

/** What ECharts' own click event carries beyond the clicked datapoint: which named series and index, for a caller whose data is not itself a full row (a raw scalar or tuple in series.data). */
export interface ChartClickMeta {
  name?: string
  seriesName?: string
  dataIndex?: number
}

export function ChartCanvas<Row extends object>({ option, rows, columns, label, units, sizing = 'trend', observationsInDrill = false, observationWells = false, onSelect }: {
  option: EChartsOption
  rows: Row[]
  columns: ChartColumns<Row>
  label: string
  units?: string
  sizing?: ChartSizing
  observationsInDrill?: boolean
  observationWells?: boolean
  onSelect?: (row: Row, origin: HTMLElement, meta: ChartClickMeta) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const instance = useRef<echarts.EChartsType | null>(null)
  const latest = useRef({ option, onSelect })
  latest.current = { option, onSelect }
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
        instance.current.setOption({ ...chartPresentation(latest.current.option, chartTheme(element)), animation: !motion.matches }, { notMerge: true })
        instance.current.resize()
      } catch {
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
      } catch {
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
      if (host.current) instance.current?.setOption({ ...chartPresentation(option, chartTheme(host.current)), animation: !matchMedia('(prefers-reduced-motion: reduce)').matches }, { notMerge: true })
    } catch {
      setFailure('Chart rendering failed.')
    }
  }, [option])
  return <div className="cortex-chart-region" data-sizing={sizing}>
    {failure && <ContentState status="error" detail={failure} />}
    <div ref={host} className="cortex-chart" role="img" tabIndex={0} aria-label={label} />
    {!observationsInDrill && <ChartObservations title={`Chart data for ${label}`} selectable={Boolean(onSelect)}>
      {rows.map(row => {
        const identity = JSON.stringify([row[columns.category], columns.series && row[columns.series]])
        const value = row[columns.valueText ?? columns.value]
        const displayValue = typeof value === 'number' && Number.isFinite(value) && !Number.isInteger(value)
          ? observationNumber.format(value) : chartLabel(value, 'observation')
        const text = [chartLabel(row[columns.category], 'category'),
          ...(columns.series ? [chartLabel(row[columns.series], 'series')] : []),
          displayValue, ...(units ? [units] : [])].join(' ')
        return <li key={identity}>{onSelect ?
          <Button compact variant="quiet" onClick={event => onSelect(row, event.currentTarget,
            { name: String(row[columns.category]), seriesName: columns.series ? String(row[columns.series]) : undefined })}>{text}</Button> :
          observationWells ? <RecessedWell tone="frost" utilityIcon="evidence">{text}</RecessedWell> : <span>{text}</span>}</li>
      })}
    </ChartObservations>}
  </div>
}
