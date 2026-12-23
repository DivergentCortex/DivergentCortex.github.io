import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartCanvas, type ChartClickMeta } from '@/core/charts/shared/ChartCanvas'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { ContentState } from '@/core/components/ContentState'
import { chartTokens, fade, laneColor } from '../charts/chartTokens'
import { NOT_REPORTED } from '../format/format'
import type { CostProviderChartData, CostProviderPoint } from '../data/types'

interface LongRow {
  category: string
  value: number | null
  series: string
}

const longColumns = { category: 'category', value: 'value', series: 'series', headings: { category: 'date', series: 'provider' } } as const

/**
 * Cost by provider: one line per provider, over the shared served dates. Drawn with the same
 * static ChartCanvas primitive as every other Palimpsest chart (its own data shape, not a
 * ChartOrModalSpec, so it builds its own option rather than going through SpecChart).
 */
export function CostProviderChart({ title, units, data, mini = false, onSelect }: {
  title: string
  units: string
  data?: CostProviderChartData
  mini?: boolean
  onSelect?: (point: CostProviderPoint) => void
}) {
  const tokens = useMemo(() => chartTokens(), [])
  const cats = data?.rows[0]?.local_dates ?? []
  const rows = useMemo<LongRow[]>(() => {
    if (!data) return []
    return data.rows.flatMap(r => cats.map((cat, i) => ({ category: cat, series: r.provider ?? NOT_REPORTED, value: r.cost_usd_series[i] ?? null })))
  }, [data, cats])
  const option = useMemo<EChartsOption>(() => ({
    grid: mini ? { left: 0, right: 0, top: 4, bottom: 0 } : { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '1%', right: '3%', top: 24, bottom: 36 },
    legend: mini ? { show: false } : { type: 'scroll', bottom: 0, left: 0 },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(longColumns, units) },
    xAxis: { type: 'category', boundaryGap: false, data: cats, show: !mini },
    yAxis: { type: 'value', show: !mini, name: units },
    series: (data?.rows ?? []).map((r, i) => {
      const color = laneColor(tokens, r.provider ?? NOT_REPORTED, i)
      return {
        type: 'line' as const, name: r.provider ?? NOT_REPORTED, smooth: 0.35, smoothMonotone: 'x' as const,
        showSymbol: !mini && cats.length <= 31, connectNulls: false, data: r.cost_usd_series,
        itemStyle: { color }, lineStyle: { color, width: mini ? 1.5 : 2 },
        areaStyle: { color: fade(color, 0.16) },
        emphasis: { focus: 'series' as const },
      }
    }),
  }), [mini, cats, data, tokens, units])

  if (!data) return <ContentState status="unavailable" detail="Cost by provider has no served series yet." />

  const handleSelect = onSelect
    ? (_row: LongRow, _origin: HTMLElement, meta: ChartClickMeta) => {
        const index = meta.dataIndex ?? (meta.name ? cats.indexOf(meta.name) : -1)
        const row = data.rows.find(r => r.provider === meta.seriesName)
        if (!row || index < 0) return
        onSelect({ row, index, category: cats[index] ?? NOT_REPORTED, value: row.cost_usd_series[index] ?? null })
      }
    : undefined

  return <ChartCanvas option={option} rows={rows} columns={longColumns} label={title} sizing="trend" units={units} observationsInDrill onSelect={handleSelect} />
}
