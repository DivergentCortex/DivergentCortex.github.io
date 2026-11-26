import { useEffect, useRef, type CSSProperties } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { buildChartOption, CHART_KINDS, CORTEX_CHART_THEME } from './chartOptions'
import type { ChartOrModalSpec } from '../data/types'

interface EChartsInstance {
  setOption: (option: Record<string, unknown>, notMerge?: boolean) => void
  resize: () => void
  dispose: () => void
  isDisposed: () => boolean
  off: (event: string) => void
  on: (event: string, handler: (params: { name?: string; seriesName?: string; data?: unknown; dataIndex?: number }) => void) => void
}

interface EChartsGlobal {
  registerTheme: (name: string, theme: Record<string, unknown>) => void
  init: (el: HTMLElement, theme?: string) => EChartsInstance
}

declare global {
  interface Window {
    echarts?: EChartsGlobal
    __palTheme?: boolean
  }
}

interface ChartCanvasProps {
  spec: ChartOrModalSpec | null
  mini?: boolean
  style?: CSSProperties
  onPointClick?: (point: { name?: string; series?: string; data?: unknown; dataIndex?: number }) => void
}

export function ChartCanvas({ spec, mini = false, style, onPointClick }: ChartCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<EChartsInstance | null>(null)
  const clickRef = useRef(onPointClick)

  useEffect(() => {
    clickRef.current = onPointClick
  }, [onPointClick])

  useEffect(() => {
    const el = containerRef.current
    if (!el || !spec || !CHART_KINDS.has(spec.kind)) return
    if (spec.kind === 'calendar' && !(spec.points && spec.points.length > 0)) return
    if (spec.kind === 'sankey' && !(spec.links && spec.links.length > 0)) return
    if ((spec.kind === 'area' || spec.kind === 'hstack') && !(spec.series?.length || spec.usageLaneRows?.length)) return
    if (spec.kind === 'hbars' && !(spec.cats && spec.cats.length > 0)) return
    if (spec.kind === 'rose' && !(spec.items && spec.items.length > 0)) return

    let disposed = false
    let waitTimer: number | null = null
    let observer: ResizeObserver | null = null

    const mountChart = () => {
      if (disposed) return
      const echarts = window.echarts
      if (!echarts) {
        waitTimer = window.setTimeout(mountChart, 80)
        return
      }
      if (!window.__palTheme) {
        echarts.registerTheme('cortex', CORTEX_CHART_THEME)
        window.__palTheme = true
      }
      let chart = chartRef.current
      if (!chart || chart.isDisposed()) {
        chart = echarts.init(el, 'cortex')
        chartRef.current = chart
      }
      chart.setOption(buildChartOption(spec, mini), true)
      chart.off('click')
      chart.on('click', params => {
        clickRef.current?.({ name: params.name, series: params.seriesName, data: params.data, dataIndex: params.dataIndex })
      })
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => {
          if (chart && !chart.isDisposed()) chart.resize()
        })
        observer.observe(el)
      }
    }

    mountChart()

    const handleResize = () => {
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.resize()
      }
    }
    window.addEventListener('resize', handleResize)

    return () => {
      disposed = true
      if (waitTimer !== null) window.clearTimeout(waitTimer)
      window.removeEventListener('resize', handleResize)
      if (observer) observer.disconnect()
      if (chartRef.current && !chartRef.current.isDisposed()) {
        chartRef.current.dispose()
      }
      chartRef.current = null
    }
  }, [spec, mini])

  return (
    <>
      <div ref={containerRef} style={style} />
      {spec?.kind === 'rose' && spec.items?.map(item => (item.value == null || item.value === 0) && (
        <RecessedWell tooltip={`${item.name}: ${item.value ?? 'not reported'}`} key={item.name}>
          {item.name}: {item.value ?? 'not reported'}
        </RecessedWell>
      ))}
    </>
  )
}
