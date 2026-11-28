import { useMemo, type CSSProperties } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { ChartCanvas } from '../controls/ChartCanvas'
import { CostProviderChart } from '../controls/CostProviderChart'
import { DeckSection } from '../controls/DeckSection'
import { claudeUsageNums, claudeUsageSections, claudeUsageTop } from '../controls/claudeUsageBreakdown'
import { flowGraphFromRows } from '../controls/usageChartGrouping'
import { dayModelsByDate, projectDaily } from '../controls/usageDrills'
import { formatCount, formatLabel, formatPricedCoverage, formatTokens, formatUsd, formatUsdWithServed, NOT_REPORTED, PAL, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type {
  AgentActivityByAgentRow,
  BlockCompositionRow,
  CaptureEnvelope,
  ChartOrModalSpec,
  ClaudeUsageLatestCapture,
  CostProviderChartData,
  CostProviderPoint,
  ModalCell,
  ModalField,
  UsageLaneSeriesRow,
  ProjectUsageRow,
  TileItem,
  UsageCalendarRow,
  UsageCostByProviderRow,
  UsageCostByProviderSeriesRow,
  UsageDayModelRow,
  UsageFlowRow,
  UsageModelRow,
  UsageSummaryRow,
} from '../data/types'

interface ShowcaseCardMeta {
  status?: string
  wired?: boolean
}

const showcaseCards = (helpConfig as unknown as { $showcase_cards?: Record<string, ShowcaseCardMeta> }).$showcase_cards ?? {}
const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}
const emptyDayModels: Readonly<Record<string, CaptureEnvelope<UsageDayModelRow>>> = {}

function isExampleCard(id: string): boolean {
  if (['trend', 'daily', 'costProv', 'models', 'flow', 'calendar', 'blocks', 'activityWindows', 'claudeUsage', 'projects', 'cost', 'tokens', 'events', 'cache'].includes(id)) return false
  const entry = showcaseCards[id]
  return Boolean(entry && (entry.status === 'proposed' || entry.wired === false))
}

function exampleReason(id: string): string {
  const entry = showcaseCards[id]
  if (!entry) return ''
  return entry.status === 'proposed'
    ? 'No route sends this yet. Example data.'
    : 'Route exists; this card still shows placeholder values.'
}

function captureRangeText(capture?: CaptureEnvelope<UsageLaneSeriesRow>): string {
  const row = capture?.rows?.[0]
  return row?.from_date && row?.to_date ? `${row.from_date} → ${row.to_date}` : 'captured range not reported'
}

function makeCell(text: string, opts: { color?: string; align?: 'left' | 'right' | 'center'; bg?: string } = {}): ModalCell {
  return {
    t: text,
    color: opts.color ?? '#D6D6E6',
    align: opts.align ?? 'left',
    bg: opts.bg ?? 'transparent',
    pad: opts.bg ? '0 8px' : '0',
  }
}

interface UsageAreaProps {
  apiData: Record<string, unknown>
  range: number
  onRange: (days: number) => void
  srcOff: Record<string, boolean>
  onToggleSource: (name: string) => void
  project: string
  onProject: (value: string) => void
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function UsageArea({
  apiData,
  range,
  onRange,
  srcOff,
  onToggleSource,
  project,
  onProject,
  onOpenSource,
  onOpenModal,
}: UsageAreaProps) {
  const summaryEnvelope = apiData['usage-summary'] as CaptureEnvelope<UsageSummaryRow> | undefined
  const summaryRow = summaryEnvelope && !summaryEnvelope.error && summaryEnvelope.rows ? summaryEnvelope.rows[0] : null
  const projectsEnvelope = apiData.projects as CaptureEnvelope<ProjectUsageRow> | undefined
  const projectRows = useMemo(
    () => (projectsEnvelope && Array.isArray(projectsEnvelope.rows) ? projectsEnvelope.rows : []),
    [projectsEnvelope],
  )
  const unattributedRow = useMemo(() => projectRows.find(r => r.is_unattributed) ?? null, [projectRows])
  const unattributedNotes = useMemo<ModalField[]>(() => {
    if (!unattributedRow) return []
    return [
      { label: 'unattributed_note', value: unattributedRow.unattributed_note ?? NOT_REPORTED, color: T.text },
      { label: 'unattributed_sources', value: unattributedRow.unattributed_sources ?? NOT_REPORTED, color: T.steelBright },
    ]
  }, [unattributedRow])
  const calendarEnvelope = apiData['usage-calendar'] as CaptureEnvelope<UsageCalendarRow> | undefined
  const calendarRows = useMemo(
    () => (calendarEnvelope && Array.isArray(calendarEnvelope.rows) ? calendarEnvelope.rows : []),
    [calendarEnvelope],
  )
  const flowEnvelope = apiData['usage-flow'] as CaptureEnvelope<UsageFlowRow> | undefined
  const flowRows = useMemo(
    () => (flowEnvelope && Array.isArray(flowEnvelope.rows) ? flowEnvelope.rows : []),
    [flowEnvelope],
  )
  const modelEnvelope = apiData['usage-models'] as CaptureEnvelope<UsageModelRow> | undefined
  const modelRows = useMemo(
    () => (modelEnvelope && Array.isArray(modelEnvelope.rows) ? modelEnvelope.rows : []),
    [modelEnvelope],
  )
  const costEnvelope = apiData['usage-cost-by-provider'] as CaptureEnvelope<UsageCostByProviderRow> | undefined
  const costRows = useMemo(
    () => (costEnvelope && Array.isArray(costEnvelope.rows) ? costEnvelope.rows : []),
    [costEnvelope],
  )
  const costSeriesEnvelope = apiData['usage-cost-by-provider-series'] as CaptureEnvelope<UsageCostByProviderSeriesRow> | undefined
  const costChartData = useMemo<CostProviderChartData | undefined>(() => {
    if (!costSeriesEnvelope || !Array.isArray(costSeriesEnvelope.rows)) return undefined
    if (costSeriesEnvelope.returned == null || costSeriesEnvelope.complete == null) return undefined
    return {
      rows: costSeriesEnvelope.rows,
      returned: costSeriesEnvelope.returned,
      available: costSeriesEnvelope.available ?? undefined,
      offset: costSeriesEnvelope.offset ?? undefined,
      complete: costSeriesEnvelope.complete,
      columns: { category: 'local_dates', series: 'provider', value: 'cost_usd_series' },
    }
  }, [costSeriesEnvelope])
  const dayModelsCapture = (apiData['usage-day-models-by-date'] as Readonly<Record<string, CaptureEnvelope<UsageDayModelRow>>> | undefined) ?? emptyDayModels
  const dayModelsSpec = useMemo(() => dayModelsByDate(dayModelsCapture, panelHelp.trend ?? ''), [dayModelsCapture])
  const flowGraph = useMemo(() => flowGraphFromRows(flowRows), [flowRows])
  const blockEnvelope = apiData['block-composition'] as CaptureEnvelope<BlockCompositionRow> | undefined
  const blockRows = useMemo(
    () => (blockEnvelope && Array.isArray(blockEnvelope.rows) ? blockEnvelope.rows : []),
    [blockEnvelope],
  )
  const activityEnvelope = apiData['activity-by-agent'] as CaptureEnvelope<AgentActivityByAgentRow> | undefined
  const activityRows = useMemo(
    () => (activityEnvelope && Array.isArray(activityEnvelope.rows) ? activityEnvelope.rows : []),
    [activityEnvelope],
  )
  const claudeUsageCapture = apiData['claude-usage-latest'] as ClaudeUsageLatestCapture | undefined

  const dailyRecords = apiData['usage-daily-by-lane'] as CaptureEnvelope<unknown> | undefined
  const dailyCapture = apiData['usage-daily-by-lane-series'] as CaptureEnvelope<UsageLaneSeriesRow> | undefined
  const seriesEntries = dailyCapture?.rows ?? []

  const projectOptions = useMemo(() => {
    const options = projectRows
      .filter(r => !r.is_unattributed && !r.is_remainder)
      .map(r => ({ value: r.project, label: r.project_name ?? NOT_REPORTED }))
      .filter((o): o is { value: string; label: string } => typeof o.value === 'string' && o.value.length > 0)
    return [{ value: 'all projects', label: 'all projects' }, ...options]
  }, [projectRows])

  const rangeText = summaryRow?.from_date && summaryRow?.to_date
    ? `${summaryRow.from_date} → ${summaryRow.to_date}`
    : NOT_REPORTED

  const heroTitle = strings.showcase.panels.trend.replace('{days} days', captureRangeText(dailyCapture))

  const heroSpec = useMemo<ChartOrModalSpec>(() => {
    const laneRows = seriesEntries
    const offSig = Object.keys(srcOff).filter(k => srcOff[k]).join(',')
    return {
      kind: 'area',
      sig: `hero:${seriesEntries.length}:${offSig}`,
      title: heroTitle,
      units: 'tokens',
      help: panelHelp.trend ?? '',
      harness: 'area-trend-drill',
      range: captureRangeText(dailyCapture),
      usageLaneRows: laneRows,
      hiddenUsageLanes: srcOff,
      next: dayModelsSpec,
      returned: dailyCapture?.returned ?? null,
    }
  }, [seriesEntries, srcOff, heroTitle, dailyCapture, dayModelsSpec])

  const specs = useMemo<Record<string, ChartOrModalSpec>>(() => {
    const dailyRows = dailyCapture?.rows ?? []
    const costRange = rangeText
    const firstBlock = blockRows[0] ?? null
    const blockRange = firstBlock?.first_local_date && firstBlock?.last_local_date
      ? `${firstBlock.first_local_date} → ${firstBlock.last_local_date}`
      : rangeText
    const flowRange = rangeText
    const modelRange = rangeText

    const calPts = calendarRows.map(r => [r.local_date, r.intensity_band, r.tracked_tokens])
    const calRange = calendarRows.length > 0
      ? [calendarRows[0].local_date, calendarRows[calendarRows.length - 1].local_date]
      : []

    const built: Record<string, ChartOrModalSpec> = {
      daily: {
        kind: 'hstack',
        sig: 'daily:series',
        title: strings.showcase.panels.daily,
        units: 'tokens',
        help: panelHelp.daily ?? '',
        harness: 'stacked-bar-drill',
        range: captureRangeText(dailyCapture),
        height: '600px',
        usageLaneRows: dailyRows,
        returned: dailyRecords?.returned ?? null,
      },
      cost: {
        kind: 'area',
        sig: `cost:${costRows.length}`,
        title: strings.showcase.panels.cost,
        units: 'USD',
        help: panelHelp.cost ?? '',
        harness: 'area-trend-drill',
        range: costRange,
        harnessChart: costChartData,
        next: point => {
          const selection = point.data as CostProviderPoint | undefined
          if (!selection) return null
          const { row, index, category } = selection
          const at = (series: readonly (number | null)[] | undefined) => series?.[index]
          return {
            kind: 'fields',
            sig: `cost:${category}:${row.provider}`,
            title: `${row.provider ?? NOT_REPORTED} · ${category}`,
            units: 'USD',
            help: 'The served cost row for this provider and day. Tokens with no price are listed as unpriced; they are not in the cost.',
            harness: 'row-detail-drill · level',
            fields: [
              { label: 'local_date', value: category, color: T.text },
              { label: 'provider', value: row.provider ?? NOT_REPORTED, color: T.text },
              { label: 'cost_usd', value: formatUsdWithServed(at(row.cost_usd_series)), color: T.text },
              { label: 'tracked_tokens', value: formatTokens(at(row.tracked_tokens_series)), color: T.steelBright },
              { label: 'unpriced_tracked_tokens', value: formatTokens(at(row.unpriced_tracked_tokens_series)), color: T.steelBright },
            ],
          }
        },
        returned: costEnvelope?.returned ?? null,
        available: costEnvelope?.available ?? null,
        complete: costEnvelope?.complete ?? null,
      },
      models: {
        kind: 'hbars',
        sig: `models:${modelRows.length}`,
        title: strings.showcase.panels.models,
        units: 'USD',
        fmt: formatUsd,
        help: panelHelp.models ?? '',
        harness: 'ranked-bar-drill',
        range: modelRange,
        cats: modelRows.map(r => r.exact_model ?? NOT_REPORTED),
        values: modelRows.map(r => r.cost_usd),
        returned: modelEnvelope?.returned ?? null,
      },
      flow: {
        kind: 'sankey',
        sig: `flow:${flowRows.length}`,
        title: strings.showcase.panels.flow,
        units: 'tokens',
        help: panelHelp.flow ?? '',
        harness: 'sankey',
        range: flowRange,
        nodes: flowGraph.nodes,
        links: flowGraph.links,
        returned: flowEnvelope?.returned ?? null,
      },
      calendar: {
        kind: 'calendar',
        sig: `calendar:${calendarRows.length}`,
        title: strings.showcase.panels.calendar,
        units: 'tokens',
        help: panelHelp.calendar ?? '',
        harness: 'calendar-heatmap',
        range: '13 weeks',
        height: '300px',
        points: calPts,
        max: 4,
        calRange,
        returned: calendarEnvelope?.returned ?? null,
      },
      blocks: {
        kind: 'rose',
        sig: `blocks:${blockRows.length}`,
        title: strings.showcase.panels.blocks,
        units: 'blocks',
        fmt: formatCount,
        help: panelHelp.blocks ?? '',
        harness: 'rose-drill',
        range: blockRange,
        items: blockRows.map(r => ({
          name: formatLabel(r.block_type),
          value: r.blocks,
        })),
        returned: blockEnvelope?.returned ?? null,
        available: blockEnvelope?.available ?? null,
        complete: blockEnvelope?.complete ?? null,
      },
      activityWindows: {
        kind: 'table',
        sig: `activity-by-agent:${activityRows.length}`,
        title: 'Agent activity windows',
        units: 'tool calls · tokens/min',
        help: 'Every agent active in the last hour, one row per agent, with tool calls and token throughput at 5, 30 and 60 minutes from api.agent_activity_by_agent.',
        harness: '+ ledger-table',
        range: '5 · 30 · 60 min',
        returned: activityEnvelope?.returned ?? null,
        available: activityEnvelope?.available ?? null,
        complete: activityEnvelope?.complete ?? null,
        grid: 'minmax(60px,0.4fr) minmax(168px,1.5fr) repeat(3,minmax(54px,0.7fr)) repeat(3,minmax(76px,1fr)) minmax(104px,0.9fr)',
        cols: [
          { label: 'detail', align: 'left' },
          { label: 'agent_label', align: 'left' },
          { label: 'calls 5m', align: 'right' },
          { label: 'calls 30m', align: 'right' },
          { label: 'calls 60m', align: 'right' },
          { label: 'tok/min 5m', align: 'right' },
          { label: 'tok/min 30m', align: 'right' },
          { label: 'tok/min 60m', align: 'right' },
          { label: 'last_activity_local', align: 'left' },
        ],
        rows: activityRows.map((r, idx) => ({
          bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
          stripe: 'none',
          detail: {
            kind: 'fields',
            sig: `aw:${r.agent_id ?? r.agent_label ?? idx}`,
            title: `${r.agent_label ?? NOT_REPORTED} · 5 · 30 · 60 min`,
            units: 'activity windows',
            help: 'Served fields from api.agent_activity_by_agent (agent.json: activity-by-agent).',
            harness: 'row-detail-drill · detail',
            fields: [
              { label: 'source', value: r.source ?? NOT_REPORTED, color: T.text },
              { label: 'agent_label', value: r.agent_label ?? NOT_REPORTED, color: T.text },
              { label: 'agent_id', value: r.agent_id ?? NOT_REPORTED, color: T.text },
              { label: 'project', value: r.project ?? NOT_REPORTED, color: T.text },
              { label: 'surface', value: r.surface ?? NOT_REPORTED, color: T.text },
              { label: 'attribution_states', value: r.attribution_states ?? NOT_REPORTED, color: T.text },
              { label: 'sessions_5m', value: formatCount(r.sessions_5m), color: T.text },
              { label: 'usage_events_5m', value: formatCount(r.usage_events_5m), color: T.text },
              { label: 'tool_calls_5m', value: formatCount(r.tool_calls_5m), color: T.text },
              { label: 'tool_kinds_5m', value: formatCount(r.tool_kinds_5m), color: T.text },
              { label: 'total_tokens_5m', value: formatTokens(r.total_tokens_5m), color: T.text },
              { label: 'tokens_per_minute_5m', value: formatTokens(r.tokens_per_minute_5m), color: T.text },
              { label: 'sessions_30m', value: formatCount(r.sessions_30m), color: T.text },
              { label: 'usage_events_30m', value: formatCount(r.usage_events_30m), color: T.text },
              { label: 'tool_calls_30m', value: formatCount(r.tool_calls_30m), color: T.text },
              { label: 'tool_kinds_30m', value: formatCount(r.tool_kinds_30m), color: T.text },
              { label: 'total_tokens_30m', value: formatTokens(r.total_tokens_30m), color: T.text },
              { label: 'tokens_per_minute_30m', value: formatTokens(r.tokens_per_minute_30m), color: T.text },
              { label: 'sessions_60m', value: formatCount(r.sessions_60m), color: T.text },
              { label: 'usage_events_60m', value: formatCount(r.usage_events_60m), color: T.text },
              { label: 'tool_calls_60m', value: formatCount(r.tool_calls_60m), color: T.text },
              { label: 'tool_kinds_60m', value: formatCount(r.tool_kinds_60m), color: T.text },
              { label: 'total_tokens_60m', value: formatTokens(r.total_tokens_60m), color: T.text },
              { label: 'tokens_per_minute_60m', value: formatTokens(r.tokens_per_minute_60m), color: T.text },
              { label: 'last_activity_local', value: r.last_activity_local ?? NOT_REPORTED, color: T.steelBright },
              { label: 'source_window_rows', value: formatCount(r.source_window_rows), color: T.steelBright },
            ],
          },
          cells: [
            makeCell(r.agent_label ?? NOT_REPORTED),
            makeCell(formatCount(r.tool_calls_5m), { align: 'right' }),
            makeCell(formatCount(r.tool_calls_30m), { align: 'right' }),
            makeCell(formatCount(r.tool_calls_60m), { align: 'right' }),
            makeCell(formatTokens(r.tokens_per_minute_5m), { align: 'right', color: T.steelBright }),
            makeCell(formatTokens(r.tokens_per_minute_30m), { align: 'right', color: T.steelBright }),
            makeCell(formatTokens(r.tokens_per_minute_60m), { align: 'right', color: T.steelBright }),
            makeCell(r.last_activity_local ?? NOT_REPORTED, { color: T.steelBright }),
          ],
        })),
      },
      projects: {
        kind: 'hbars',
        sig: `projects:${projectRows.length}`,
        title: strings.showcase.panels.projects,
        units: 'tokens',
        help: panelHelp.projects ?? '',
        harness: 'ranked-bar-drill',
        range: rangeText,
        cats: projectRows.map(r => r.project_name ?? NOT_REPORTED),
        values: projectRows.map(r => r.tracked_tokens ?? null),
        servedNotes: unattributedNotes,
        next: projectDaily(projectRows, (apiData['usage-project-daily-by-scope'] as Readonly<Record<string, CaptureEnvelope<import('../controls/usageDrills').ProjectDailyRow>>> | undefined) ?? {}),
        returned: projectsEnvelope?.returned ?? null,
      },
      claudeUsage: {
        kind: 'fields',
        sig: `claude-usage:${claudeUsageCapture?.window_items?.returned ?? 0}:${claudeUsageCapture?.window_items?.complete ?? 'unknown'}`,
        title: strings.showcase.panels.claudeUsage,
        units: 'percent',
        help: panelHelp.claudeUsage ?? '',
        harness: '+ usage-breakdown',
        range: claudeUsageCapture?.latest?.captured_ts_local ? `captured ${claudeUsageCapture.latest.captured_ts_local}` : 'capture time not reported',
        sections: claudeUsageSections(claudeUsageCapture),
        returned: claudeUsageCapture?.window_items?.returned ?? null,
        available: claudeUsageCapture?.window_items?.available ?? null,
        complete: claudeUsageCapture?.window_items?.complete ?? null,
      },
      cache: {
        kind: 'fields',
        sig: 'cache:nr',
        title: strings.showcase.panels.cache,
        units: 'USD',
        help: panelHelp.cache ?? '',
        harness: 'area-trend-drill',
        range: rangeText,
        fields: [
          { label: 'cache_savings_usd', value: formatUsdWithServed(summaryRow?.cache_savings_usd), color: T.text },
          { label: 'cost_usd', value: formatUsdWithServed(summaryRow?.cost_usd), color: T.text },
          { label: 'priced coverage', value: formatPricedCoverage(summaryRow?.priced_models, summaryRow?.unpriced_models), color: T.steelBright },
          { label: 'cache_read_tokens', value: formatTokens(summaryRow?.cache_read_tokens), color: T.steelBright },
          { label: 'cache_savings_cache_read_tokens', value: formatTokens(summaryRow?.cache_savings_cache_read_tokens), color: T.steelBright },
        ],
      },
    }
    return built
  }, [
    apiData,
    dailyCapture,
    dailyRecords,
    costRows,
    costChartData,
    costEnvelope,
    flowGraph,
    blockRows,
    blockEnvelope,
    activityRows,
    activityEnvelope,
    claudeUsageCapture,
    flowRows,
    flowEnvelope,
    modelRows,
    modelEnvelope,
    calendarRows,
    calendarEnvelope,
    projectRows,
    unattributedNotes,
    projectsEnvelope,
    rangeText,
    summaryRow,
  ])

  const tiles = useMemo<TileItem[]>(() => {
    const peak = calendarRows.find(r => r.is_busiest_day)
    const topModel = modelRows[0]
    const topBlock = blockRows[0]
    const topProject = projectRows[0]
    const claudeUsageTopInfo = claudeUsageTop(claudeUsageCapture)

    const tileValues: Record<string, [string, string, string?]> = {
      daily: [dailyRecords?.returned != null ? formatCount(dailyRecords.returned) : NOT_REPORTED, strings.showcase.daily_records],
      cost: [
        summaryRow?.cost_usd != null ? formatUsd(summaryRow.cost_usd) : NOT_REPORTED,
        summaryRow?.cost_usd != null
          ? formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models)
          : strings.showcase.cost_unavailable,
      ],
      models: [
        topModel ? formatUsd(topModel.cost_usd) : NOT_REPORTED,
        topModel ? (topModel.exact_model ?? NOT_REPORTED) : 'model prices not reported',
      ],
      flow: [flowEnvelope?.returned != null ? formatCount(flowEnvelope.returned) : NOT_REPORTED, strings.showcase.flow_records],
      calendar: [
        peak?.busiest_day_tracked_tokens != null ? formatTokens(peak.busiest_day_tracked_tokens) : NOT_REPORTED,
        peak ? `busiest day · ${peak.local_date}` : 'captured calendar unavailable',
      ],
      blocks: [
        topBlock?.total_blocks != null ? formatCount(topBlock.total_blocks) : NOT_REPORTED,
        topBlock
          ? `${formatLabel(topBlock.block_type)} · ${topBlock.block_share_percent ?? NOT_REPORTED}%`
          : 'blocks not in capture',
      ],
      activityWindows: [
        activityEnvelope?.returned != null ? formatCount(activityEnvelope.returned) : NOT_REPORTED,
        activityEnvelope?.available != null ? `of ${formatCount(activityEnvelope.available)} agents` : 'active agents',
      ],
      projects: [
        topProject?.project_name ?? NOT_REPORTED,
        topProject?.tracked_tokens != null ? `${formatTokens(topProject.tracked_tokens)} tokens` : NOT_REPORTED,
      ],
      claudeUsage: [claudeUsageTopInfo.value, claudeUsageTopInfo.note],
    }

    const activityNums = activityRows.slice(0, 4).map((r, idx) => ({
      label: `${r.agent_label ?? NOT_REPORTED} · 5 · 30 · 60 min`,
      value: `${formatCount(r.tool_calls_5m)} · ${formatCount(r.tool_calls_30m)} · ${formatCount(r.tool_calls_60m)} calls`,
      color: T.text,
      stripe: PAL[idx % PAL.length],
    }))

    const tileIds = ['daily', 'cost', 'models', 'flow', 'calendar', 'blocks', 'activityWindows', 'projects', 'claudeUsage']
    return tileIds.map(id => {
      const s = specs[id]
      const v = tileValues[id] ?? [NOT_REPORTED, '']
      const sourceId = id === 'cost' ? 'costProv' : id
      const isChartKind = !['fields', 'table'].includes(s.kind)
      return {
        id,
        title: s.title.replace(/ · \d+ days$/, ''),
        range: id === 'calendar' ? '13 weeks' : (s.range ?? NOT_REPORTED),
        coverage: id === 'models' ? formatPricedCoverage(summaryRow?.priced_models, summaryRow?.unpriced_models) : undefined,
        value: v[0],
        note: v[1],
        valueColor: v[2] ?? '#ECE6FF',
        help: s.help,
        example: isExampleCard(sourceId),
        exampleWhy: exampleReason(sourceId),
        hasMini: isChartKind,
        hasNums: id === 'activityWindows' || id === 'claudeUsage',
        wide: id === 'activityWindows',
        plot: id === 'cost'
          ? <CostProviderChart title={s.title} units={s.units} data={costChartData} height="108px" mini />
          : undefined,
        nums: id === 'claudeUsage' ? claudeUsageNums(claudeUsageCapture) : id === 'activityWindows' ? activityNums : [],
        servedNote: id === 'projects' && unattributedRow
          ? { label: unattributedRow.project_name ?? NOT_REPORTED, value: unattributedRow.unattributed_note ?? NOT_REPORTED }
          : undefined,
        spec: s,
        onInfo: () => onOpenSource(sourceId),
        onOpen: () => onOpenModal(s),
      }
    })
  }, [specs, calendarRows, modelRows, costRows, costChartData, blockRows, activityRows, activityEnvelope, claudeUsageCapture, summaryRow, projectRows, unattributedRow, dailyRecords, flowEnvelope, onOpenSource, onOpenModal])

  const heads = [
    {
      id: 'cost',
      tone: summaryRow?.cost_usd != null ? 'sodium' : 'quiet',
      example: isExampleCard('cost'),
      label: strings.showcase.headings.cost,
      value: summaryRow?.cost_usd != null ? formatUsd(summaryRow.cost_usd) : NOT_REPORTED,
      note: !summaryRow ? NOT_REPORTED : summaryRow.cost_usd == null ? 'needs a price table' : formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models),
      help: strings.showcase.head_help.cost,
      onInfo: () => onOpenSource('cost'),
      onOpen: () => onOpenModal(specs.models),
    },
    {
      id: 'tokens',
      tone: 'frost',
      example: isExampleCard('tokens'),
      label: strings.showcase.headings.tokens,
      value: summaryRow?.tracked_tokens != null ? formatTokens(summaryRow.tracked_tokens) : NOT_REPORTED,
      note: summaryRow
        ? `${summaryRow.sources ?? NOT_REPORTED} sources · ${summaryRow.projects ?? NOT_REPORTED} projects`
        : NOT_REPORTED,
      help: strings.showcase.head_help.tokens,
      onInfo: () => onOpenSource('tokens'),
      onOpen: () => onOpenModal(heroSpec),
    },
    {
      id: 'events',
      tone: 'violet',
      example: isExampleCard('events'),
      label: strings.showcase.headings.events,
      value: summaryRow?.events != null ? formatCount(summaryRow.events) : NOT_REPORTED,
      note: 'token-usage entries',
      help: strings.showcase.head_help.events,
      onInfo: () => onOpenSource('events'),
      onOpen: () => onOpenModal(specs.blocks),
    },
    {
      id: 'cache',
      tone: summaryRow?.cache_savings_usd != null ? 'ok' : 'quiet',
      example: isExampleCard('cache'),
      label: strings.showcase.headings.cache,
      value: summaryRow?.cache_savings_usd != null ? formatUsd(summaryRow.cache_savings_usd) : NOT_REPORTED,
      note: !summaryRow ? NOT_REPORTED : summaryRow.cache_savings_usd == null ? 'needs a price table' : `vs uncached input price · ${formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models)}`,
      help: strings.showcase.head_help.cache,
      onInfo: () => onOpenSource('cache'),
      onOpen: () => onOpenModal(specs.cache),
    },
  ]

  return (
    <>
      <main style={{ padding: '24px 28px 0', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <PageHeader title={strings.screens.usage.title} description={strings.screens.usage.description} />
        <div
          className="cortex-panel"
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 5,
            display: 'flex',
            alignItems: 'center',
            gap: '10px 18px',
            flexWrap: 'wrap',
            padding: '10px 14px',
            borderRadius: '3px',
            boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
            fontFamily: 'var(--cortex-font-mono)',
            fontSize: '0.75rem',
            color: '#8A8AA8',
          }}
        >
          <span>range</span>
          <div role="radiogroup" aria-label="Range" data-segmented="true" className="cortex-radio-group">
            {[7, 14, 30, 90].map(r => (
              <label key={r} className="cortex-choice">
                <button
                  type="button"
                  role="radio"
                  className="cortex-radio"
                  data-state={r === summaryRow?.calendar_days ? 'checked' : 'unchecked'}
                  aria-checked={r === summaryRow?.calendar_days}
                  disabled={r !== summaryRow?.calendar_days}
                  title={r !== summaryRow?.calendar_days ? 'not in this capture' : undefined}
                  onClick={() => onRange(r)}
                >
                  <span className="cortex-radio__indicator" />
                </button>
                <span>{r}D</span>
              </label>
            ))}
          </div>
          <span>sources</span>
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {seriesEntries.map((entry, idx) => {
              const isOn = !srcOff[entry.usage_lane]
              const swatch = isOn ? PAL[idx % PAL.length] : 'var(--cortex-slate)'
              return (
                <button
                  key={entry.usage_lane}
                  type="button"
                  className="cortex-chip-bar__chip"
                  aria-pressed={isOn}
                  onClick={() => onToggleSource(entry.usage_lane)}
                  style={{ '--chip-swatch': swatch } as CSSProperties}
                >
                  <span className="cortex-chip-bar__swatch" />
                  {entry.usage_lane}
                </button>
              )
            })}
          </div>
          <label htmlFor="usage-project" style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', maxWidth: '100%', minWidth: 0 }}>
            <span>project</span>
            <select
              id="usage-project"
              name="project"
              className="cortex-select"
              data-compact="true"
              style={{ width: '20rem', maxWidth: '100%', minWidth: 0 }}
              value={project}
              onChange={event => onProject(event.target.value)}
            >
              {projectOptions.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
            <RecessedWell
              tone="frost"
              utilityIcon="dateRange"
              tooltip={wellTips.usage_range}
              tipPos="below"
              ariaLabel={`${captureRangeText(dailyCapture)}. ${wellTips.usage_range ?? ''}`}
              onClick={() => onOpenSource('range')}
            >
              <span>{captureRangeText(dailyCapture)}</span>
            </RecessedWell>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('range')}
              aria-label="Where the range comes from"
            >
              <span className="cortex-button__face">?</span>
            </button>
          </div>
        </div>

        <BalancedCardGrid>
          {heads.map(h => (
            <BalancedCardGridItem key={h.id} size="compact">
            <div
              className={`cortex-tone--${h.tone} cortex-panel`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--cortex-space-xs)',
                padding: 'var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-md)',
                minWidth: 0,
                borderRadius: 'var(--cortex-radius-sm)',
                boxShadow: 'inset 3px 0 0 var(--tone)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>
                  {h.label}
                </span>
                <span style={{ flex: 1 }} />
                {h.example && (
                  <RecessedWell tone="warning" statusIcon="attention" tooltip={wellTips.kpi_example} ariaLabel="example">
                    <span>example</span>
                  </RecessedWell>
                )}
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  onClick={h.onInfo}
                  aria-label="How this number is calculated"
                >
                  <span className="cortex-button__face">?</span>
                </button>
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  onClick={h.onOpen}
                  title={h.help}
                >
                  <span className="cortex-button__face">open</span>
                </button>
              </div>
              <span
                style={{
                  fontFamily: 'var(--cortex-font-mono)',
                  fontSize: '1.625rem',
                  lineHeight: 1.25,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'var(--tone)',
                }}
              >
                {h.value}
              </span>
              <RecessedWell
                tone="quiet"
                utilityIcon={h.id === 'cost' || h.id === 'cache' ? 'coverage' : h.id === 'tokens' ? 'tokens' : 'evidence'}
                tooltip={wellTips.kpi_caption}
                ariaLabel={`${h.note}. ${wellTips.kpi_caption ?? ''}`}
                style={{ alignSelf: 'flex-start' }}
              >
                <span>{h.note}</span>
              </RecessedWell>
            </div>
            </BalancedCardGridItem>
          ))}
        </BalancedCardGrid>

        <section
          aria-label="Token usage"
          className="cortex-panel"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '16px 18px 12px',
            borderRadius: '3px',
            boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--cortex-font-mono)',
                fontSize: '0.875rem',
                fontWeight: 500,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: '#D6D6E6',
              }}
            >
              {heroTitle}
            </h2>
            <RecessedWell
              tone="quiet"
              utilityIcon="tokens"
              tooltip={wellTips.hero_meta}
              ariaLabel={`${strings.showcase.hero_meta}. ${wellTips.hero_meta ?? ''}`}
            >
              <span>{strings.showcase.hero_meta}</span>
            </RecessedWell>
            <span style={{ flex: 1 }} />
            {isExampleCard('trend') && (
              <RecessedWell tone="warning" statusIcon="attention" tooltip={wellTips.hero_example} ariaLabel="example">
                <span>example</span>
              </RecessedWell>
            )}
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenSource('trend')}
              aria-label="How this chart is calculated"
            >
              <span className="cortex-button__face">?</span>
            </button>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={() => onOpenModal(heroSpec)}
            >
              <span className="cortex-button__face">open</span>
            </button>
          </div>
          <ChartCanvas spec={heroSpec} style={{ height: '300px', minWidth: 0 }} onPointClick={point => onOpenModal(dayModelsSpec(point))} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)' }}>
            <RecessedWell tone="quiet" utilityIcon="evidence">
              <span>click a day to see its models</span>
            </RecessedWell>
          </div>
        </section>
      </main>
      <DeckSection
        title={strings.showcase.deck.usage.title}
        onDeckInfo={() => onOpenSource('deck_usage')}
        tiles={tiles}
        balanced
        usageDataCards
      />
    </>
  )
}
