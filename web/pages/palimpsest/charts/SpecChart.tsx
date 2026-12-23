import { useCallback, useMemo } from 'react'
import type { BarSeriesOption, EChartsOption } from 'echarts'
import { ChartCanvas, type ChartClickMeta } from '@/core/charts/shared/ChartCanvas'
import { stackedBars } from '@/core/charts/shared/builders/stackedBars'
import { CalendarHeatmap, type CalendarPoint } from '@/core/charts/calendar-heatmap/CalendarHeatmap'
import { Sankey } from '@/core/charts/sankey/Sankey'
import { chartTooltip } from '@/core/charts/shared/tooltip'
import { observationReading } from '@/core/charts/shared/chartLabels'
import { ContentState } from '@/core/components/ContentState'
import { chartTokens, fade, laneColor, paintColor, paletteColor } from './chartTokens'
import { formatLabel } from '../format/format'
import type { ChartOrModalSpec, UsageFlowNodeRow, UsageFlowRow } from '../data/types'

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
  label?: string
  onPointClick?: (point: ChartPoint) => void
}

interface LongRow {
  category: string
  value: number | null
  series: string
}

/** usageLaneRows, when served, replace cats/series: one lane per series, its own dates aligned to its own values. */
function resolveLanes(input: ChartOrModalSpec): ChartOrModalSpec {
  const laneRows = input.usageLaneRows
  if (!laneRows) return input
  return {
    ...input,
    cats: laneRows[0]?.local_dates ?? [],
    series: laneRows.map(row => ({
      name: formatLabel(row.usage_lane),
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

/** Height one ranked row needs on a card face. */
const MINI_ROW_PX = 28
const longColumns = { category: 'category', value: 'value', series: 'series' } as const
const laneColumns = { ...longColumns, headings: { category: 'date', series: 'lane' } } as const
const flatColumns = { category: 'category', value: 'value' } as const
const headedColumns = (category?: string) => ({ ...flatColumns, headings: { category } })
const flowColumns = { node: 'name', category: 'source', series: 'exact_model', value: 'tracked_tokens' } as const

/** area: one line per series (never stacked in this app — every served area spec leaves `stack` unset), drawn over the shared categories. */
function AreaSpecChart({ spec, mini, compactTrend, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; compactTrend: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const resolved = useMemo(() => resolveLanes(spec), [spec])
  const tokens = useMemo(() => chartTokens(), [])
  const cats = resolved.cats ?? []
  const series = resolved.series ?? []
  const rows = useMemo(() => longRows(cats, series), [cats, series])
  const option = useMemo<EChartsOption>(() => ({
    grid: mini ? { left: 0, right: 0, top: 4, bottom: 0 } : { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: '1%', right: '3%', top: 24, bottom: 36 },
    legend: mini ? { show: false } : { type: 'scroll', bottom: 0, left: 0 },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', formatter: chartTooltip(longColumns, resolved.units) },
    xAxis: { type: 'category', boundaryGap: false, data: cats, show: !mini },
    yAxis: { type: 'value', show: !mini, name: resolved.units, max: resolved.max },
    series: series.map((s, i) => {
      const color = s.color ? paintColor(s.color) : laneColor(tokens, s.name, i)
      return {
        type: 'line' as const, name: s.name, smooth: 0.35, smoothMonotone: 'x' as const,
        showSymbol: !mini && cats.length <= 31, connectNulls: false, data: s.data,
        itemStyle: { color }, lineStyle: { color, width: mini ? 1.5 : 2, type: s.dashed ? 'dashed' as const : 'solid' as const },
        areaStyle: s.noFill ? undefined : { color: fade(color, 0.16) },
        emphasis: { focus: 'series' as const },
      }
    }),
  }), [mini, cats, series, resolved.units, resolved.max, tokens])
  return <ChartCanvas option={option} rows={rows} columns={spec.usageLaneRows ? laneColumns : longColumns} label={label ?? resolved.title} sizing={compactTrend ? 'compactTrend' : 'trend'}
    units={resolved.units} observationsInDrill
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
      data: items.map((item, i) => {
        const color = item.color ? paintColor(item.color) : paletteColor(tokens, i)
        return { category: item.name, value: item.value ?? undefined,
          itemStyle: { color: fade(color, i < 4 ? 0.5 : 0.22), borderColor: color, borderWidth: 1 } }
      }),
      emphasis: { focus: 'self', scale: false },
    }],
  }), [mini, items, spec.units, tokens])
  return <ChartCanvas option={option} rows={rows} columns={headedColumns(spec.categoryHeading)} label={label ?? spec.title} sizing="composition" units={spec.units} observationsInDrill
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

/** hbars: a ranked single-series horizontal bar list of every served row; a card scrolls what it cannot fit. */
function HbarsSpecChart({ spec, mini, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const tokens = useMemo(() => chartTokens(), [])
  const cats = spec.cats ?? []
  const values = spec.values ?? []
  const rows = useMemo(() => cats.map((cat, i) => ({ category: cat, value: values[i] ?? null })), [cats, values])
  const color = spec.color ? paintColor(spec.color) : tokens.luminous
  const option = useMemo<EChartsOption>(() => ({
    grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', ...(mini ? { left: 0, right: 112, top: 0, bottom: 0, outerBoundsClampWidth: 0 } : { left: '1%', right: 96, top: 8, bottom: 8 }) },
    tooltip: { trigger: 'axis', confine: true, padding: 0, borderWidth: 0, backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none', axisPointer: { type: 'shadow', shadowStyle: { color: fade(tokens.luminous, 0.08) } },
      formatter: chartTooltip(flatColumns, spec.units) },
    xAxis: { type: 'value', show: false },
    yAxis: { type: 'category', inverse: true, data: cats, axisLine: { show: false },
      axisLabel: { fontSize: mini ? 11 : 12, width: mini ? 128 : 260, overflow: mini ? 'truncate' : 'break', interval: 0 } },
    series: [{ type: 'bar', data: rows.map(row => row.value), barMaxWidth: mini ? 9 : 16,
      itemStyle: { color: fade(color, 0.4), borderColor: color },
      label: { show: true, position: 'right', fontSize: mini ? 11 : 12, color: tokens.text,
        formatter: ({ value }) => observationReading(value, spec.units) },
      emphasis: { focus: 'series' } }],
  }), [mini, cats, rows, color, spec.units, tokens])
  return <ChartCanvas option={option} rows={rows} columns={headedColumns(spec.categoryHeading)} label={label ?? spec.title} sizing="ranked" units={spec.units} observationsInDrill
    framed={mini} minHeight={mini ? rows.length * MINI_ROW_PX : undefined}
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

/** hstack: the canonical horizontal stacked-bar builder, reused as-is — this kind is exactly what it draws. */
function HstackSpecChart({ spec, mini, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const resolved = useMemo(() => resolveLanes(spec), [spec])
  const tokens = useMemo(() => chartTokens(), [])
  const cats = resolved.cats ?? []
  const series = resolved.series ?? []
  const rows = useMemo(() => longRows(cats, series), [cats, series])
  const seriesConfig = useMemo(() => series.map(s => ({ id: s.name, label: s.name })), [series])
  const option = useMemo<EChartsOption>(() => {
    const base = stackedBars({ rows, columns: longColumns, series: seriesConfig, units: resolved.units, hideOverlappingValues: true })
    const drawn = (base.series as BarSeriesOption[]).map((entry, i) => ({
      ...entry, itemStyle: { color: laneColor(tokens, String(entry.name), i) },
      ...(mini ? { label: { show: false } } : {}),
    }))
    // A card face draws the bars alone; names and legend belong to the opened chart.
    return mini ? { ...base, legend: { show: false }, grid: { outerBoundsMode: 'same', outerBoundsContain: 'axisLabel', left: 0, right: 8, top: 4, bottom: 0 }, series: drawn }
      : { ...base, series: drawn }
  }, [rows, seriesConfig, resolved.units, mini, tokens])
  return <ChartCanvas option={option} rows={rows} columns={spec.usageLaneRows ? laneColumns : longColumns} label={label ?? resolved.title} sizing="ranked"
    units={resolved.units} observationsInDrill
    onSelect={onPointClick ? (row, _origin, meta) => onPointClick({ name: meta.name ?? row.category, series: row.series, data: row.value, dataIndex: meta.dataIndex }) : undefined} />
}

/**
 * sankey: every node and link wears its provider's colour. A node that serves several providers, such as one
 * tool used with two of them, stays neutral.
 */
function SankeySpecChart({ spec, mini, label, onPointClick }: { spec: ChartOrModalSpec; mini: boolean; label?: string; onPointClick?: (point: ChartPoint) => void }) {
  const tokens = useMemo(() => chartTokens(), [])
  // A source is a served id; it reads as words on the nodes, the links and the connections table alike.
  const nodes = useMemo(() => (spec.flowNodeRows ?? []).map(node => node.kind === 'source' ? { ...node, name: formatLabel(node.name) } : node), [spec.flowNodeRows])
  const links = useMemo(() => (spec.flowRows ?? []).map(link => ({ ...link, source: formatLabel(link.source) })), [spec.flowRows])
  const nodeColor = useCallback((node: UsageFlowNodeRow) => {
    const providers = new Set(links.filter(link => (node.kind === 'source' ? link.source : link.exact_model) === node.name).map(link => link.provider))
    const [provider] = providers
    return providers.size === 1 && provider ? laneColor(tokens, provider, 0) : tokens.steel
  }, [links, tokens])
  const linkColor = useCallback((link: UsageFlowRow) => link.provider ? laneColor(tokens, link.provider, 0) : undefined, [tokens])
  return <Sankey rows={nodes} links={links} columns={flowColumns} label={label ?? spec.title}
    nodeColor={nodeColor} linkColor={linkColor} observations={false} dense={mini}
    onSelect={onPointClick ? (row, _origin) => onPointClick({ name: row.name ?? undefined }) : undefined} />
}

function fromMeta(meta: ChartClickMeta, cats: readonly string[]): ChartPoint {
  return { name: meta.name ?? (meta.dataIndex != null ? cats[meta.dataIndex] : undefined), series: meta.seriesName, dataIndex: meta.dataIndex }
}

/**
 * A served chart spec, drawn through Visage's own chart engine (ChartCanvas, the canonical builders, and the
 * calendar and sankey components) rather than a second one. Draws nothing, honestly, for a kind this page
 * does not use (gauges, weeks, dual) or a spec with no served values yet.
 */
export function SpecChart({ spec, mini = false, compactTrend = false, label, onPointClick }: SpecChartProps) {
  if (!spec || !isDrawable(spec)) return null
  if (spec.kind === 'area') return <AreaSpecChart spec={spec} mini={mini} compactTrend={compactTrend} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'hstack') return <HstackSpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'hbars') return <HbarsSpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'rose') return <RoseSpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  if (spec.kind === 'calendar') {
    const points = (spec.points ?? []) as CalendarPoint[]
    const range = (spec.calRange ?? ['', '']) as [string, string]
    return <CalendarHeatmap rows={points} range={range} maximum={spec.max ?? 4} label={label ?? spec.title} observationDimension="2"
      legend={!mini} observations={false} onSelect={onPointClick ? (row, _origin) => onPointClick({ name: row[0], data: row[1] }) : undefined} />
  }
  if (spec.kind === 'sankey') return <SankeySpecChart spec={spec} mini={mini} label={label} onPointClick={onPointClick} />
  return <ContentState status="unavailable" detail="This chart cannot be drawn here." />
}
