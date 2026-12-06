import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { ChartCanvas, type ChartClickMeta } from '@/core/charts/shared/ChartCanvas'
import { stackedBars } from '@/core/charts/shared/builders/stackedBars'
import { CalendarHeatmap, type CalendarPoint } from '@/core/charts/calendar-heatmap/CalendarHeatmap'
import { Sankey } from '@/core/charts/sankey/Sankey'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { ContentState } from '@/core/components/ContentState'
import { chartTokens, fade, paletteColor } from './chartTokens'
import type { ChartOrModalSpec } from '../data/types'

/** The point a click selected, in the shape every board's onPointClick callback already expects. */
export interface ChartPoint {
  name?: string
  series?: string
  data?: unknown
  dataIndex?: number
}

interface SpecChartProps {
  spec: ChartOrModalSpec | null
  /** The card-sized drawing: no axes, legend or labels. */
  mini?: boolean
  compactTrend?: boolean
  modalObservationWells?: boolean
  label?: string
  onPointClick?: (point: ChartPoint) => void
}

interface LongRow {
  category: string
  value: number | null
  series: string
}

/** The spec from its served range start on: categories (dates) before rangeStart and their values are dropped. */
function fromServedStart(spec: ChartOrModalSpec): ChartOrModalSpec {
  const start = spec.rangeStart
  if (!start || !spec.cats) return spec
  const first = spec.cats.findIndex(cat => cat.slice(0, start.length) >= start)
  if (first <= 0) return first < 0 ? { ...spec, cats: [], values: [], series: spec.series?.map(s => ({ ...s, data: [] })) } : spec
  return {
    ...spec,
    cats: spec.cats.slice(first),
    values: spec.values?.slice(first),
    series: spec.series?.map(s => ({ ...s, data: s.data.slice(first) })),
  }
}

/** usageLaneRows, when served, replace cats/series: one lane per series, its own dates aligned to its own values. */
function resolveLanes(served: ChartOrModalSpec): ChartOrModalSpec {
  const input = fromServedStart(served)
  const laneRows = input.usageLaneRows
  if (!laneRows) return input
  return {
    ...input,
    cats: laneRows[0]?.local_dates ?? [],
    series: laneRows.map(row => ({
      name: row.usage_lane,
      color: '',
      data: row.tracked_tokens_series,
    })),
  }
}

function isDrawable(spec: ChartOrModalSpec): boolean {
  if (spec.kind === 'calendar') return Boolean(spec.points && spec.points.length > 0)
  if (spec.kind === 'sankey') return Boolean(spec.flowRows?.length && spec.flowNodeRows?.length)
  if (spec.kind === 'area' || spec.kind === 'hstack') return Boolean(spec.series?.length || spec.usageLaneRows?.length)
  if (spec.kind === 'hbars') return Boolean(spec.cats && spec.cats.length > 0)
  if (spec.kind === 'rose') return Boolean(spec.items && spec.items.length > 0)
  return false
}

function longRows(cats: readonly string[], series: ReadonlyArray<{ name: string; data: readonly (number | null)[] }>): LongRow[] {
  return series.flatMap(s => cats.map((cat, i) => ({ category: cat, series: s.name, value: s.data[i] ?? null })))
}

const longColumns = { category: 'category', value: 'value', series: 'series' } as const
const flatColumns = { category: 'category', value: 'value' } as const
const flowColumns = { node: 'name', category: 'source', series: 'exact_model', value: 'tracked_tokens' } as const

/** area: one line per series (never stacked in this app; every served area spec leaves `stack` unset), drawn over the shared categories. */
function AreaSpecChart({ spec, mini, compactTrend, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; compactTrend: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const resolved = useMemo(() => resolveLanes(spec), [spec])
  const tokens = useMemo(() => chartTokens(), [])
  const cats = resolved.cats ?? []
  const series = resolved.series ?? []
  const rows = useMemo(() => longRows(cats, series), [cats, series])
  const option = useMemo<EChartsOption>(() => ({
    grid: mini ? { left: 0, right: 0, top: 4, bottom: 0 } : { containLabel: true, left: '1%', right: '3%', top: 24, bottom: 36 },
    legend: mini ? { show: false } : { type: 'scroll', bottom: 0, left: 0 },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(longColumns, resolved.units) },
    xAxis: { type: 'category', boundaryGap: false, data: cats, show: !mini },
    yAxis: { type: 'value', show: !mini, name: resolved.units, max: resolved.max },
    series: series.map((s, i) => {
      const color = s.color || paletteColor(tokens, i)
      return {
        type: 'line' as const, name: s.name, smooth: 0.35, smoothMonotone: 'x' as const,
        showSymbol: !mini && cats.length <= 31, connectNulls: false, data: s.data,
        itemStyle: { color }, lineStyle: { color, width: mini ? 1.5 : 2, type: s.dashed ? 'dashed' as const : 'solid' as const },
        areaStyle: s.noFill ? undefined : { color: fade(color, 0.16) },
        emphasis: { focus: 'series' as const },
      }
    }),
  }), [mini, cats, series, resolved.units, resolved.max, tokens])
  return <ChartCanvas option={option} rows={rows} columns={longColumns} label={label ?? resolved.title} sizing={compactTrend ? 'compactTrend' : 'trend'}
    observationsInDrill={compactTrend}
    onSelect={onPointClick ? (_row, _origin, meta) => onPointClick(fromMeta(meta, cats)) : undefined} />
}

/** rose: a pie/rose slice per served item, each keeping the color the caller already chose for it. */
function RoseSpecChart({ spec, mini, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const tokens = useMemo(() => chartTokens(), [])
  const items = spec.items ?? []
  const rows = useMemo(() => items.map(item => ({ category: item.name, value: item.value })), [items])
  const option = useMemo<EChartsOption>(() => ({
    tooltip: { trigger: 'item', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(flatColumns, spec.units) },
    legend: mini ? { show: false } : { type: 'scroll', orient: 'vertical', right: 0, top: 'middle' },
    series: [{
      type: 'pie', roseType: 'area', radius: mini ? ['10%', '96%'] : ['12%', '80%'], center: mini ? ['50%', '50%'] : ['40%', '52%'],
      label: { show: !mini }, encode: { value: 'value', itemName: 'category' },
      data: items.map((item, i) => ({ category: item.name, value: item.value ?? undefined,
        itemStyle: { color: fade(item.color || paletteColor(tokens, i), i < 4 ? 0.5 : 0.22), borderColor: item.color || paletteColor(tokens, i), borderWidth: 1 } })),
      emphasis: { focus: 'self', scale: false },
    }],
  }), [mini, items, spec.units, tokens])
  return <ChartCanvas option={option} rows={rows} columns={flatColumns} label={label ?? spec.title} sizing="composition"
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

/** hbars: a ranked single-series horizontal bar list; a mini draws only its first rows and says so. */
function HbarsSpecChart({ spec, mini, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const tokens = useMemo(() => chartTokens(), [])
  const cats = spec.cats ?? []
  const values = spec.values ?? []
  const limit = mini ? 4 : cats.length
  const rows = useMemo(() => cats.slice(0, limit).map((cat, i) => ({ category: cat, value: values[i] ?? null })), [cats, values, limit])
  const color = spec.color || tokens.luminous
  const capped = cats.length > limit
  const option = useMemo<EChartsOption>(() => ({
    grid: mini ? { left: 0, right: 48, top: 0, bottom: capped ? 16 : 0, containLabel: true } : { containLabel: true, left: '1%', right: '12%', top: 8, bottom: 8 },
    title: capped ? { text: spec.available != null ? `top ${limit} of ${spec.available} · open for all` : `top ${limit} · open for all`,
      right: 0, bottom: 0, textStyle: { fontSize: 10, fontWeight: 'normal', color: tokens.steel } } : undefined,
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', axisPointer: { type: 'shadow', shadowStyle: { color: fade(tokens.luminous, 0.08) } },
      formatter: chartTooltip(flatColumns, spec.units) },
    xAxis: { type: 'value', show: false },
    yAxis: { type: 'category', inverse: true, data: cats.slice(0, limit), axisLine: { show: false },
      axisLabel: { fontSize: mini ? 11 : 12, width: mini ? 150 : 260, overflow: 'truncate' } },
    series: [{ type: 'bar', data: rows.map(row => row.value), barMaxWidth: mini ? 9 : 16,
      itemStyle: { color: fade(color, 0.4), borderColor: color },
      label: { show: true, position: 'right', fontSize: mini ? 11 : 12, color: tokens.text },
      emphasis: { focus: 'series' } }],
  }), [mini, cats, rows, limit, capped, color, spec.available, spec.units, tokens])
  return <ChartCanvas option={option} rows={rows} columns={flatColumns} label={label ?? spec.title} sizing="ranked"
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

/** hstack: the canonical horizontal stacked-bar builder, reused as-is because this kind is exactly what it draws. */
function HstackSpecChart({ spec, label, onPointClick, modalObservationWells }: { spec: ChartOrModalSpec; label?: string; modalObservationWells?: boolean; onPointClick?: (point: ChartPoint) => void }) {
  const resolved = useMemo(() => resolveLanes(spec), [spec])
  const cats = resolved.cats ?? []
  const series = resolved.series ?? []
  const rows = useMemo(() => longRows(cats, series), [cats, series])
  const seriesConfig = useMemo(() => series.map(s => ({ id: s.name, label: s.name })), [series])
  const option = useMemo(() => stackedBars({ rows, columns: longColumns, series: seriesConfig, units: resolved.units }), [rows, seriesConfig, resolved.units])
  return <ChartCanvas option={option} rows={rows} columns={longColumns} label={label ?? resolved.title} sizing="ranked"
    units={resolved.units} observationWells={modalObservationWells}
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, series: row.series, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

function fromMeta(meta: ChartClickMeta, cats: readonly string[]): ChartPoint {
  return { name: meta.name ?? (meta.dataIndex != null ? cats[meta.dataIndex] : undefined), series: meta.seriesName, dataIndex: meta.dataIndex }
}

/**
 * A served chart spec, drawn through Visage's own chart engine (ChartCanvas, the canonical builders, and the
 * calendar and sankey components) rather than a second one. Draws nothing, honestly, for a kind this page
 * does not use (gauges, weeks, dual) or a spec with no served values yet.
 */
export function SpecChart({ spec, mini = false, compactTrend = false, modalObservationWells = false, label, onPointClick }: SpecChartProps) {
  if (!spec || !isDrawable(spec)) return null
  if (spec.kind === 'area') return <AreaSpecChart spec={spec} mini={mini} compactTrend={compactTrend} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'hstack') return <HstackSpecChart spec={spec} label={label} onPointClick={onPointClick} modalObservationWells={modalObservationWells} />
  if (spec.kind === 'hbars') return <HbarsSpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'rose') return <RoseSpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'calendar') {
    const points = (spec.points ?? []) as CalendarPoint[]
    const range = (spec.calRange ?? ['', '']) as [string, string]
    return <CalendarHeatmap rows={points} range={range} maximum={spec.max ?? 4} label={label ?? spec.title} observationDimension="2"
      onSelect={onPointClick ? (row, _origin) => onPointClick({ name: row[0], data: row[1] }) : undefined} />
  }
  if (spec.kind === 'sankey') {
    return <Sankey rows={spec.flowNodeRows ?? []} links={spec.flowRows ?? []}
      columns={flowColumns}
      label={label ?? spec.title}
      onSelect={onPointClick ? (row, _origin) => onPointClick({ name: row.name ?? undefined }) : undefined} />
  }
  return <ContentState status="unavailable" detail={`Chart kind "${spec.kind}" is not drawn on this page.`} />
}
