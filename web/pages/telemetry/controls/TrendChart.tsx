import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartCanvas } from '@/core/charts/shared/ChartCanvas'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { fieldLabel } from '../format/labels'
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

/**
 * One or more served time series (aligned sample clocks and values) drawn as overlaid lines, each
 * reading its own band rather than a share of a whole. Built on the same static ChartCanvas
 * primitive as every other Telemetry chart: Visage's AreaTrendDrillChart now fetches its own rows
 * live and has no entry point for a served envelope, so this is a local rewrite rather than a port.
 */
export function TrendChart({ title, envelope, series, unit, compact = false, name, short = false }: {
  title: string
  /** Live samples and any failure from the chart's provider. */
  envelope?: Envelope
  /** The served column that names each series, such as metric or fan_label. */
  series: string
  unit: string
  /** Tightens the grid and drops the legend for a small card-inline reading. */
  compact?: boolean
  short?: boolean
  /** The reading name of a single series whose served identity is a column name, not a label. */
  name?: string
}) {
  const tokens = useMemo(() => chartTokens(), [])
  const rows = (envelope?.rows ?? []) as SeriesRow[]
  const single = Boolean(name) && rows.length === 1
  const seriesLabel = (row: SeriesRow): string => (single ? name! : fieldLabel(String(row[series] ?? NOT_REPORTED)))
  const longRows = useMemo<LongRow[]>(() => rows.flatMap(row =>
    row.sample_clocks.map((clock, i) => ({ category: clock, series: seriesLabel(row), value: row.values[i] ?? null }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, series, single, name])
  const option = useMemo<EChartsOption>(() => {
    const cats = rows[0]?.sample_clocks ?? []
    return {
      grid: compact ? { left: 0, right: 0, top: 4, bottom: 0 } : { containLabel: true, left: '1%', right: '3%', top: 24, bottom: 36 },
      legend: compact ? { show: false } : { type: 'scroll', bottom: 0, left: 0 },
      tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
        extraCssText: 'box-shadow:none', formatter: chartTooltip(longColumns, unit) },
      xAxis: { type: 'category', boundaryGap: false, data: cats, show: !compact },
      yAxis: { type: 'value', show: !compact, name: unit },
      series: rows.map((row, i) => {
        const color = paletteColor(tokens, i)
        return {
          type: 'line' as const, name: seriesLabel(row), smooth: 0.35, smoothMonotone: 'x' as const,
          showSymbol: !compact && cats.length <= 31, connectNulls: false, data: row.values,
          itemStyle: { color }, lineStyle: { color, width: compact ? 1.5 : 2 },
          areaStyle: { color: fade(color, 0.16) },
          emphasis: { focus: 'series' as const },
        }
      }),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, compact, tokens, unit, series, single, name])

  if (!envelope) return <ContentState status="loading" />
  if (!rows.some(row => row.values.some(value => value !== null))) {
    return <ContentState status="unavailable" detail={envelope?.error?.message ?? `${title} has no live samples.`} />
  }

  return <ChartCanvas option={option} rows={longRows} columns={longColumns} label={title} units={unit} sizing={short ? "compactTrend" : "trend"} observationsInDrill />
}
