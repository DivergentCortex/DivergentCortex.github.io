import { useEffect, useRef, type CSSProperties } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, HeatmapChart, LineChart, PieChart, SankeyChart } from 'echarts/charts'
import { CalendarComponent, GridComponent, LegendComponent, TooltipComponent, VisualMapComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { buildChartOption, CHART_KINDS, CORTEX_CHART_THEME } from './specChartOptions'
import type { ChartPoint, ChartSpec } from './specTypes'
import './SpecChart.css'

echarts.use([BarChart, HeatmapChart, LineChart, PieChart, SankeyChart, CalendarComponent, GridComponent, LegendComponent, TooltipComponent, VisualMapComponent, CanvasRenderer])
echarts.registerTheme('cortex-spec', CORTEX_CHART_THEME)

/** True when the spec has served values the chart can draw. */
function drawable(spec: ChartSpec): boolean {
  if (!CHART_KINDS.has(spec.kind)) return false
  if (spec.kind === 'calendar') return Boolean(spec.points && spec.points.length > 0)
  if (spec.kind === 'sankey') return Boolean(spec.links && spec.links.length > 0)
  if (spec.kind === 'area' || spec.kind === 'hstack') return Boolean(spec.series?.length || spec.usageLaneRows?.length)
  if (spec.kind === 'hbars') return Boolean(spec.cats && spec.cats.length > 0)
  if (spec.kind === 'rose') return Boolean(spec.items && spec.items.length > 0)
  return true
}

interface SpecChartProps {
  spec: ChartSpec | null
  /** The card-sized drawing: no axes, legend or labels. */
  mini?: boolean
  /** `fill` takes its parent's size (a card's chart well); `hero` and `modal` take the Foundation chart heights. */
  size?: 'fill' | 'hero' | 'modal'
  /** A served height for this one chart, overriding the size's height. */
  height?: string
  label?: string
  onPointClick?: (point: ChartPoint) => void
}

/**
 * A served chart spec drawn with ECharts. It draws once its box has a size and redraws whenever the box
 * changes size, so it always fills the well it sits in.
 */
export function SpecChart({ spec, mini = false, size = 'fill', height, label, onPointClick }: SpecChartProps) {
  const host = useRef<HTMLDivElement | null>(null)
  const chart = useRef<echarts.EChartsType | null>(null)
  const click = useRef(onPointClick)
  click.current = onPointClick

  useEffect(() => {
    const element = host.current
    if (!element || !spec || !drawable(spec)) return
    let frame = 0
    const draw = () => {
      frame = 0
      if (!element.isConnected || !element.clientWidth || !element.clientHeight) return
      if (!chart.current || chart.current.isDisposed()) {
        chart.current = echarts.init(element, 'cortex-spec')
        chart.current.on('click', params => {
          const p = params as { name?: string; seriesName?: string; data?: unknown; dataIndex?: number }
          click.current?.({ name: p.name, series: p.seriesName, data: p.data, dataIndex: p.dataIndex })
        })
        chart.current.setOption(buildChartOption(spec, mini), true)
      }
      chart.current.resize()
    }
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw) }
    const observer = new ResizeObserver(schedule)
    observer.observe(element)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [spec, mini])

  return <div ref={host} className="cortex-spec-chart" data-size={size} role={label ? 'img' : undefined} aria-label={label}
    style={height ? { '--cortex-spec-chart-height': height } as CSSProperties : undefined} />
}
