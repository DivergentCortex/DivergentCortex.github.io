import { useMemo } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Button } from '@/core/components/Button'
import { CheckboxFilterMenu, type FilterMenuOption } from '@/core/components/CheckboxFilterMenu'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ContentState } from '@/core/components/ContentState'
import { ChipFilterBar } from '@/core/components/ChipFilterBar'
import { providerColor } from '@/core/components/ProviderName'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { Input } from '@/core/components/FormControls'
import { HelpButton } from '@/core/components/CardButtons'
import { Page } from '@/core/layout/Page'
import { PageToolbar, ToolbarField, ToolbarSpacer } from '@/core/layout/PageToolbar'
import helpConfig from '../config/help.config.json'
import strings from '../config/page-text.json'
import { SpecChart } from '../charts/SpecChart'
import { CostProviderChart } from '../controls/CostProviderChart'
import { DeckSection } from '../controls/DeckSection'
import { claudeUsageNums, claudeUsageSections, claudeUsageTop } from '../controls/claudeUsageBreakdown'
import { dayModelsByDate, projectDaily } from '../controls/usageDrills'
import type { UsageRange } from '../data/usageRequests'
import { formatCount, formatLabel, formatPricedCoverage, formatTokens, formatUsd, formatUsdWithServed, NOT_REPORTED, PAL, ROW_STRIPE, T } from '../format/format'
import { PageHeader } from '@/core/components/PageHeader'
import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardEvidenceRow } from '@/core/components/DataCardRows'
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
  UsageFlowNodeRow,
  UsageFlowRow,
  UsageModelRow,
  UsageSummaryRow,
} from '../data/types'

const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

/** What a range-bound card says while a date is empty and so no read runs. */
const NO_RANGE = 'choose a range'
const RANGE_BOUND_TILES: ReadonlySet<string> = new Set(['daily', 'cost', 'models', 'flow', 'calendar', 'blocks', 'projects'])

/** The caption of a range read: still waiting, no dates chosen, or the dates the read served. */
function rangeCaption(row: { from_date?: string | null; to_date?: string | null } | null | undefined, waiting: boolean | undefined, chosen: boolean): string {
  if (waiting) return 'loading'
  if (!chosen) return NO_RANGE
  if (!row?.from_date || !row.to_date) return 'range not reported'
  return `${row.from_date} → ${row.to_date}`
}

/** The quiet ink of a row the view serves as idle, so a real zero reads as a resting agent, not as a missing value. */
const IDLE_INK = 'var(--cortex-steel)'

function makeCell(text: string, opts: { color?: string; align?: 'left' | 'right' | 'center'; bg?: string } = {}): ModalCell {
  return {
    t: text,
    color: opts.color ?? 'var(--cortex-text-primary)',
    align: opts.align ?? 'left',
    bg: opts.bg ?? 'transparent',
    pad: opts.bg ? '0 8px' : '0',
  }
}

interface UsageAreaProps {
  apiData: Record<string, unknown>
  /** Which cards still wait on their read, keyed by card id. */
  pending: Readonly<Record<string, boolean | undefined>>
  preset: string
  onPreset: (preset: string) => void
  presetsAvailable: { current: boolean; last: boolean; four: boolean }
  from?: string
  to?: string
  onFromChange?: (value: string) => void
  onToChange?: (value: string) => void
  selectedLanes: string[] | null
  onLanesChange: (lanes: string[] | null) => void
  selectedModels: string[] | null
  onModelsChange: (models: string[] | null) => void
  project: string
  onProject: (value: string) => void
  onOpenSource: (sourceId: string) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function UsageArea({
  apiData,
  pending,
  preset,
  onPreset,
  presetsAvailable,
  from = '',
  to = '',
  onFromChange,
  onToChange,
  selectedLanes,
  onLanesChange,
  selectedModels,
  onModelsChange,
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
      { label: 'Unattributed usage', value: unattributedRow.unattributed_note ?? NOT_REPORTED, color: T.text },
      { label: 'Sources with no project', value: unattributedRow.unattributed_sources ?? NOT_REPORTED, color: T.steelBright },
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
  const effectiveProject = project === 'all projects' ? undefined : project
  const usageFilterRange = useMemo<UsageRange>(() => ({
    from,
    to,
    project: effectiveProject,
    lanes: selectedLanes,
    models: selectedModels,
  }), [from, to, effectiveProject, selectedLanes, selectedModels])
  const dayModelsSpec = useMemo(() => dayModelsByDate(panelHelp.trend ?? '', {
    project: effectiveProject,
    lanes: selectedLanes,
    models: selectedModels,
  }), [effectiveProject, selectedLanes, selectedModels])
  const flowNodeEnvelope = apiData['usage-flow-nodes'] as CaptureEnvelope<UsageFlowNodeRow> | undefined
  const flowNodeRows = useMemo(() => flowNodeEnvelope?.rows ?? [], [flowNodeEnvelope])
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

  const projectOptions = apiData['project-options'] as CaptureEnvelope<ProjectUsageRow> | undefined
  const laneOptionsEnvelope = apiData['lane-options'] as CaptureEnvelope<UsageLaneSeriesRow> | undefined
  const modelOptionsEnvelope = apiData['model-options'] as CaptureEnvelope<UsageModelRow> | undefined

  const laneChips = useMemo(() => {
    const rows = Array.isArray(laneOptionsEnvelope?.rows) ? laneOptionsEnvelope.rows : seriesEntries
    return rows.map((entry, idx) => ({
      id: entry.usage_lane,
      label: formatLabel(entry.usage_lane),
      provider: entry.provider ?? entry.usage_lane,
      swatch: providerColor(entry.provider ?? '') || PAL[idx % PAL.length],
    }))
  }, [laneOptionsEnvelope, seriesEntries])

  const allLaneIds = useMemo(() => laneChips.map(chip => chip.id), [laneChips])
  const activeLanes = useMemo(
    () => (selectedLanes === null ? allLaneIds : selectedLanes),
    [selectedLanes, allLaneIds],
  )

  const modelFilterOptions = useMemo<FilterMenuOption[]>(() => {
    const rows = Array.isArray(modelOptionsEnvelope?.rows) ? modelOptionsEnvelope.rows : modelRows
    const seen = new Map<string, FilterMenuOption>()
    for (const [idx, row] of rows.entries()) {
      const id = row.exact_model ?? '<unnamed>'
      const label = row.exact_model ?? 'Unnamed model'
      const provider = row.provider ?? undefined
      const existing = seen.get(id)
      if (!existing) {
        seen.set(id, {
          id,
          label,
          detail: provider,
          swatch: provider ? (providerColor(provider) || PAL[idx % PAL.length]) : PAL[idx % PAL.length],
        })
      } else if (provider && existing.detail && existing.detail !== provider) {
        seen.set(id, { ...existing, detail: 'multiple' })
      }
    }
    return [...seen.values()]
  }, [modelOptionsEnvelope, modelRows])

  const allModelIds = useMemo(() => modelFilterOptions.map(option => option.id), [modelFilterOptions])
  const activeModels = useMemo(
    () => (selectedModels === null ? allModelIds : selectedModels),
    [selectedModels, allModelIds],
  )
  const modelSummary = useMemo(() => {
    if (modelFilterOptions.length === 0) return 'No models'
    if (selectedModels === null || activeModels.length === allModelIds.length) return `All models (${allModelIds.length})`
    if (activeModels.length === 0) return 'No models (0)'
    if (activeModels.length === 1) return modelFilterOptions.find(o => o.id === activeModels[0])?.label ?? activeModels[0]
    return `${activeModels.length} of ${allModelIds.length} models`
  }, [modelFilterOptions, selectedModels, activeModels, allModelIds])

  const hasActiveFilters = selectedLanes !== null || selectedModels !== null || project !== 'all projects'

  const rangeChosen = Boolean(from && to)
  const rangeText = rangeCaption(summaryRow, pending.summary, rangeChosen)
  const seriesRangeText = rangeCaption(seriesEntries[0] ?? summaryRow, pending.trend, rangeChosen)

  const heroTitle = strings.showcase.panels.trend.replace('{days} days', seriesRangeText)
  const filterSig = `${selectedLanes?.join(',') ?? 'all'}:${selectedModels?.join(',') ?? 'all'}:${effectiveProject ?? 'all'}`

  const heroSpec = useMemo<ChartOrModalSpec>(() => {
    return {
      kind: 'area',
      sig: `hero:${seriesEntries.length}:${filterSig}`,
      title: heroTitle,
      units: 'tokens',
      help: panelHelp.trend ?? '',
      range: seriesRangeText,
      usageLaneRows: seriesEntries,
      next: dayModelsSpec,
      returned: dailyCapture?.returned ?? null,
    }
  }, [seriesEntries, filterSig, heroTitle, seriesRangeText, dailyCapture, dayModelsSpec])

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
    const calendarBounds = calendarRows[0]
    const calRange = calendarBounds?.first_local_date && calendarBounds.last_local_date
      ? [calendarBounds.first_local_date, calendarBounds.last_local_date]
      : []

    const built: Record<string, ChartOrModalSpec> = {
      daily: {
        kind: 'hstack',
        sig: 'daily:series',
        title: strings.showcase.panels.daily,
        units: 'tokens',
        help: panelHelp.daily ?? '',
        range: seriesRangeText,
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
            fields: [
              { label: 'Day', value: category, color: T.text },
              { label: 'Provider', value: row.provider ?? NOT_REPORTED, color: T.text },
              { label: 'Cost', value: formatUsdWithServed(at(row.cost_usd_series)), color: T.text },
              { label: 'Tokens', value: formatTokens(at(row.tracked_tokens_series)), color: T.steelBright },
              { label: 'Tokens with no price', value: formatTokens(at(row.unpriced_tracked_tokens_series)), color: T.steelBright },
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
        categoryHeading: 'model',
        fmt: formatUsd,
        help: panelHelp.models ?? '',
        range: modelRange,
        cats: modelRows.map(r => r.exact_model ?? NOT_REPORTED),
        values: modelRows.map(r => r.cost_usd),
        returned: modelEnvelope?.returned ?? null,
        available: modelEnvelope?.available ?? null,
      },
      flow: {
        kind: 'sankey',
        sig: `flow:${flowRows.length}`,
        title: strings.showcase.panels.flow,
        units: 'tokens',
        help: panelHelp.flow ?? '',
        range: flowRange,
        flowNodeRows,
        flowRows,
        returned: flowEnvelope?.returned ?? null,
      },
      calendar: {
        kind: 'calendar',
        sig: `calendar:${calendarRows.length}`,
        title: strings.showcase.panels.calendar,
        units: 'tokens',
        help: panelHelp.calendar ?? '',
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
        categoryHeading: 'block type',
        fmt: formatCount,
        help: panelHelp.blocks ?? '',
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
        help: 'Every agent active in the last hour, one row per agent, with tool calls and tokens per minute over the last 5, 30 and 60 minutes.',
        range: '5 · 30 · 60 min',
        returned: activityEnvelope?.returned ?? null,
        available: activityEnvelope?.available ?? null,
        complete: activityEnvelope?.complete ?? null,
        grid: 'minmax(60px,0.4fr) minmax(168px,1.5fr) repeat(3,minmax(54px,0.7fr)) repeat(3,minmax(76px,1fr)) minmax(104px,0.9fr)',
        cols: [
          { label: 'detail', align: 'left' },
          { label: 'agent', align: 'left' },
          { label: 'calls 5m', align: 'right' },
          { label: 'calls 30m', align: 'right' },
          { label: 'calls 60m', align: 'right' },
          { label: 'tok/min 5m', align: 'right' },
          { label: 'tok/min 30m', align: 'right' },
          { label: 'tok/min 60m', align: 'right' },
          { label: 'last active', align: 'left' },
        ],
        rows: activityRows.map((r, idx) => ({
          bg: idx % 2 ? 'transparent' : ROW_STRIPE,
          stripe: 'none',
          detail: {
            kind: 'fields',
            sig: `aw:${r.agent_id ?? r.agent_label ?? idx}`,
            title: `${r.agent_label ?? NOT_REPORTED} · 5 · 30 · 60 min`,
            units: 'activity windows',
            help: 'What this agent did over the last 5, 30 and 60 minutes.',
            fields: [
              { label: 'Source', value: r.source ?? NOT_REPORTED, color: T.text },
              { label: 'Agent', value: r.agent_label ?? NOT_REPORTED, color: T.text },
              { label: 'Agent ID', value: r.agent_id ?? NOT_REPORTED, color: T.text },
              { label: 'Project', value: r.project ?? NOT_REPORTED, color: T.text },
              { label: 'Surface', value: r.surface ?? NOT_REPORTED, color: T.text },
              { label: 'Attribution', value: r.attribution_states ?? NOT_REPORTED, color: T.text },
              { label: 'Sessions, 5 min', value: formatCount(r.sessions_5m), color: T.text },
              { label: 'Usage events, 5 min', value: formatCount(r.usage_events_5m), color: T.text },
              { label: 'Tool calls, 5 min', value: formatCount(r.tool_calls_5m), color: T.text },
              { label: 'Different tools, 5 min', value: formatCount(r.tool_kinds_5m), color: T.text },
              { label: 'Tokens, 5 min', value: formatTokens(r.total_tokens_5m), color: T.text },
              { label: 'Tokens per minute, 5 min', value: formatTokens(r.tokens_per_minute_5m), color: T.text },
              { label: 'Sessions, 30 min', value: formatCount(r.sessions_30m), color: T.text },
              { label: 'Usage events, 30 min', value: formatCount(r.usage_events_30m), color: T.text },
              { label: 'Tool calls, 30 min', value: formatCount(r.tool_calls_30m), color: T.text },
              { label: 'Different tools, 30 min', value: formatCount(r.tool_kinds_30m), color: T.text },
              { label: 'Tokens, 30 min', value: formatTokens(r.total_tokens_30m), color: T.text },
              { label: 'Tokens per minute, 30 min', value: formatTokens(r.tokens_per_minute_30m), color: T.text },
              { label: 'Sessions, 60 min', value: formatCount(r.sessions_60m), color: T.text },
              { label: 'Usage events, 60 min', value: formatCount(r.usage_events_60m), color: T.text },
              { label: 'Tool calls, 60 min', value: formatCount(r.tool_calls_60m), color: T.text },
              { label: 'Different tools, 60 min', value: formatCount(r.tool_kinds_60m), color: T.text },
              { label: 'Tokens, 60 min', value: formatTokens(r.total_tokens_60m), color: T.text },
              { label: 'Tokens per minute, 60 min', value: formatTokens(r.tokens_per_minute_60m), color: T.text },
              { label: 'Last active', value: r.last_activity_local ?? NOT_REPORTED, color: T.steelBright },
              { label: 'Records counted', value: formatCount(r.source_window_rows), color: T.steelBright },
            ],
          },
          cells: [
            makeCell(r.activity_state === 'idle' ? `${r.agent_label ?? NOT_REPORTED} · idle` : r.agent_label ?? NOT_REPORTED, { color: r.activity_state === 'idle' ? IDLE_INK : undefined }),
            makeCell(formatCount(r.tool_calls_5m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : undefined }),
            makeCell(formatCount(r.tool_calls_30m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : undefined }),
            makeCell(formatCount(r.tool_calls_60m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : undefined }),
            makeCell(formatTokens(r.tokens_per_minute_5m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : T.steelBright }),
            makeCell(formatTokens(r.tokens_per_minute_30m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : T.steelBright }),
            makeCell(formatTokens(r.tokens_per_minute_60m), { align: 'right', color: r.activity_state === 'idle' ? IDLE_INK : T.steelBright }),
            makeCell(r.last_activity_local ?? NOT_REPORTED, { color: r.activity_state === 'idle' ? IDLE_INK : T.steelBright }),
          ],
        })),
      },
      projects: {
        kind: 'hbars',
        sig: `projects:${projectRows.length}:${filterSig}`,
        title: strings.showcase.panels.projects,
        units: 'tokens',
        categoryHeading: 'project',
        help: panelHelp.projects ?? '',
        range: rangeText,
        cats: projectRows.map(r => r.project_name ?? NOT_REPORTED),
        values: projectRows.map(r => r.tracked_tokens ?? null),
        servedNotes: unattributedNotes,
        next: projectDaily(projectRows, usageFilterRange),
        returned: projectsEnvelope?.returned ?? null,
        available: projectsEnvelope?.available ?? null,
      },
      claudeUsage: {
        kind: 'fields',
        sig: `claude-usage:${claudeUsageCapture?.window_items?.returned ?? 0}:${claudeUsageCapture?.window_items?.complete ?? 'unknown'}`,
        title: strings.showcase.panels.claudeUsage,
        units: 'percent',
        help: panelHelp.claudeUsage ?? '',
        range: pending.claudeUsage
          ? 'loading'
          : claudeUsageCapture?.latest?.captured_ts_local
            ? `captured ${claudeUsageCapture.latest.captured_ts_local} · account-wide snapshot`
            : 'capture time not reported · account-wide snapshot',
        sections: claudeUsageSections(claudeUsageCapture),
        returned: claudeUsageCapture?.window_items?.returned ?? null,
        available: claudeUsageCapture?.window_items?.available ?? null,
        complete: claudeUsageCapture?.window_items?.complete ?? null,
      },
      cache: {
        kind: 'fields',
        sig: `cache:${filterSig}`,
        title: strings.showcase.panels.cache,
        units: 'USD',
        help: panelHelp.cache ?? '',
        range: rangeText,
        fields: [
          { label: 'Cache savings', value: formatUsdWithServed(summaryRow?.cache_savings_usd), color: T.text },
          { label: 'Cost', value: formatUsdWithServed(summaryRow?.cost_usd), color: T.text },
          { label: 'Models with a price', value: formatPricedCoverage(summaryRow?.priced_models, summaryRow?.unpriced_models), color: T.steelBright },
          { label: 'Tokens read from cache', value: formatTokens(summaryRow?.cache_read_tokens), color: T.steelBright },
          { label: 'Cache tokens counted in savings', value: formatTokens(summaryRow?.cache_savings_cache_read_tokens), color: T.steelBright },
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
    flowNodeRows,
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
    seriesRangeText,
    pending.claudeUsage,
    usageFilterRange,
    filterSig,
    summaryRow,
  ])

  const tiles = useMemo<TileItem[]>(() => {
    const peak = calendarRows.find(r => r.is_busiest_day)
    const topModel = modelRows[0]
    const topBlock = blockRows[0]
    // A failed read leaves no envelope; a served read with no rows is an empty range.
    const noBlockNote = blockEnvelope ? 'no blocks in this range' : 'block composition unavailable'
    const topProject = projectRows[0]
    const claudeUsageTopInfo = claudeUsageTop(claudeUsageCapture)

    const tileValues: Record<string, [string, string, string?]> = {
      daily: [summaryRow?.tracked_tokens != null ? formatTokens(summaryRow.tracked_tokens) : NOT_REPORTED, strings.showcase.range_tokens],
      cost: [
        summaryRow?.cost_usd != null ? formatUsd(summaryRow.cost_usd) : NOT_REPORTED,
        summaryRow?.cost_usd != null
          ? formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models)
          : summaryRow?.tracked_tokens === 0
            ? 'no matching usage'
            : strings.showcase.cost_unavailable,
      ],
      models: [
        topModel ? formatUsd(topModel.cost_usd) : NOT_REPORTED,
        topModel ? (topModel.exact_model ?? NOT_REPORTED) : summaryRow?.tracked_tokens === 0 ? 'no matching models' : 'model prices not reported',
      ],
      flow: [summaryRow?.tracked_tokens != null ? formatTokens(summaryRow.tracked_tokens) : NOT_REPORTED, strings.showcase.range_tokens],
      calendar: [
        peak?.busiest_day_tracked_tokens != null ? formatTokens(peak.busiest_day_tracked_tokens) : NOT_REPORTED,
        peak ? `busiest day · ${peak.local_date}` : calendarEnvelope ? 'no busiest day reported' : 'usage calendar unavailable',
      ],
      blocks: [
        topBlock?.total_blocks != null ? formatCount(topBlock.total_blocks) : NOT_REPORTED,
        topBlock
          ? `${formatLabel(topBlock.block_type)} · ${topBlock.block_share_percent ?? NOT_REPORTED}%`
          : noBlockNote,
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

    const activityNums = activityRows.map((r, idx) => ({
      label: `${r.agent_label ?? NOT_REPORTED} · 5 · 30 · 60 min · last activity ${r.last_activity_local ?? NOT_REPORTED}`,
      value: `${formatCount(r.tool_calls_5m)} · ${formatCount(r.tool_calls_30m)} · ${formatCount(r.tool_calls_60m)} calls`,
      color: T.text,
      stripe: PAL[idx % PAL.length],
    }))

    const tileIds = ['daily', 'cost', 'models', 'flow', 'calendar', 'blocks', 'activityWindows', 'projects', 'claudeUsage']
    return tileIds.map(id => {
      const s = specs[id]
      const v = tileValues[id] ?? [NOT_REPORTED, '']
      const isChartKind = !['fields', 'table'].includes(s.kind)
      const noRange = !rangeChosen && RANGE_BOUND_TILES.has(id)
      return {
        id,
        title: s.title,
        range: id === 'calendar' ? '13 weeks' : (s.range ?? NOT_REPORTED),
        coverage: id === 'models' && !noRange ? formatPricedCoverage(summaryRow?.priced_models, summaryRow?.unpriced_models) : undefined,
        value: noRange ? '' : v[0],
        note: noRange ? NO_RANGE : v[1],
        help: s.help,
        hasMini: isChartKind && !noRange,
        hasNums: id === 'activityWindows' || id === 'claudeUsage',
        wide: id === 'activityWindows' || id === 'flow',
        plot: id === 'cost' && !noRange
          ? <CostProviderChart title={s.title} units={s.units} data={costChartData} mini />
          : undefined,
        nums: id === 'claudeUsage' ? claudeUsageNums(claudeUsageCapture) : id === 'activityWindows' ? activityNums : [],
        servedNote: id === 'projects' && !noRange && unattributedRow
          ? { label: unattributedRow.project_name ?? NOT_REPORTED, value: unattributedRow.unattributed_note ?? NOT_REPORTED }
          : id === 'claudeUsage'
            ? { label: 'scope', value: 'Account-wide quota snapshot — not filtered by Usage page controls' }
            : undefined,
        spec: s,
        loading: pending[id],
        onInfo: () => onOpenSource(id === 'cost' ? 'costProv' : id),
        onOpen: () => onOpenModal(s),
      }
    })
  }, [specs, pending, rangeChosen, calendarRows, calendarEnvelope, modelRows, costRows, costChartData, blockRows, blockEnvelope, activityRows, activityEnvelope, claudeUsageCapture, summaryRow, projectRows, unattributedRow, onOpenSource, onOpenModal])

  const heads = [
    {
      id: 'cost',
      label: strings.showcase.headings.cost,
      value: summaryRow?.cost_usd != null ? formatUsd(summaryRow.cost_usd) : NOT_REPORTED,
      note: !summaryRow
        ? NOT_REPORTED
        : summaryRow.cost_usd == null
          ? (summaryRow.tracked_tokens === 0 ? 'no matching usage' : 'needs a price table')
          : formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models),
      onInfo: () => onOpenSource('cost'),
      onOpen: () => onOpenModal(specs.models),
    },
    {
      id: 'tokens',
      label: strings.showcase.headings.tokens,
      value: summaryRow?.tracked_tokens != null ? formatTokens(summaryRow.tracked_tokens) : NOT_REPORTED,
      note: summaryRow
        ? `${summaryRow.sources ?? NOT_REPORTED} sources · ${summaryRow.projects ?? NOT_REPORTED} projects`
        : NOT_REPORTED,
      onInfo: () => onOpenSource('tokens'),
      onOpen: () => onOpenModal(heroSpec),
    },
    {
      id: 'events',
      label: strings.showcase.headings.events,
      value: summaryRow?.events != null ? formatCount(summaryRow.events) : NOT_REPORTED,
      note: 'token-usage entries',
      onInfo: () => onOpenSource('events'),
      onOpen: () => onOpenModal(specs.blocks),
    },
    {
      id: 'cache',
      label: strings.showcase.headings.cache,
      value: summaryRow?.cache_savings_usd != null ? formatUsd(summaryRow.cache_savings_usd) : NOT_REPORTED,
      note: !summaryRow
        ? NOT_REPORTED
        : summaryRow.cache_savings_usd == null
          ? (summaryRow.tracked_tokens === 0 ? 'no matching usage' : 'needs a price table')
          : `vs uncached input price · ${formatPricedCoverage(summaryRow.priced_models, summaryRow.unpriced_models)}`,
      onInfo: () => onOpenSource('cache'),
      onOpen: () => onOpenModal(specs.cache),
    },
  ]

  const projectInOptions = project === 'all projects' || Boolean(projectOptions?.rows?.some(row => row.project === project))

  return (
    <Page>
      <PageHeader title={strings.screens.usage.title} description={strings.screens.usage.description} />
      <PageToolbar aria-label="Usage filters">
        <ToolbarField label="from" htmlFor="usage-from">
          <Input id="usage-from" type="date" value={from} onChange={event => onFromChange?.(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="to" htmlFor="usage-to">
          <Input id="usage-to" type="date" value={to} onChange={event => onToChange?.(event.target.value)} />
        </ToolbarField>
        <ToolbarField label="range">
          <SegmentedButtons
            label="Range"
            value={preset}
            onChange={onPreset}
            options={[
              { id: 'current', label: 'This week', disabled: !presetsAvailable.current },
              { id: 'last', label: 'Last week', disabled: !presetsAvailable.last },
              { id: 'four', label: 'Last 4 weeks', disabled: !presetsAvailable.four },
            ]}
          />
        </ToolbarField>
        <ToolbarField label="provider / source">
          <ChipFilterBar
            aria-label="Provider and source lanes"
            minSelected={0}
            chips={laneChips}
            selected={activeLanes}
            onChange={next => onLanesChange(next.length === allLaneIds.length && allLaneIds.length > 0 ? null : next)}
          />
          {selectedLanes !== null && (
            <Button compact variant="quiet" onClick={() => onLanesChange(null)}>
              All lanes
            </Button>
          )}
        </ToolbarField>
        <ToolbarField label="models">
          <CheckboxFilterMenu
            label="Models"
            summary={modelSummary}
            options={modelFilterOptions}
            selected={activeModels}
            onChange={next => onModelsChange(next.length === allModelIds.length && allModelIds.length > 0 ? null : next)}
          />
        </ToolbarField>
        <ToolbarField label="project" htmlFor="usage-project">
          <select
            id="usage-project"
            name="project"
            className="cortex-select"
            data-compact="true"
            value={project}
            onChange={event => onProject(event.target.value)}
          >
            <option value="all projects">all projects</option>
            {!projectInOptions && (
              <option value={project}>{project.split('/').filter(Boolean).pop() ?? project}</option>
            )}
            {projectOptions?.rows?.map(row => (
              <option key={row.project ?? 'unattributed'} value={row.project ?? undefined} disabled={row.project == null}>
                {row.project_name ?? NOT_REPORTED}
              </option>
            ))}
          </select>
        </ToolbarField>
        {hasActiveFilters && (
          <Button
            compact
            variant="quiet"
            onClick={() => {
              onLanesChange(null)
              onModelsChange(null)
              onProject('all projects')
            }}
          >
            Reset filters
          </Button>
        )}
        <ToolbarSpacer />
        <RecessedWell
          tone="frost"
          utilityIcon="dateRange"
          tooltip={wellTips.usage_range}
          tipPos="below"
          ariaLabel={`${seriesRangeText}. ${wellTips.usage_range ?? ''}`}
          onClick={() => onOpenSource('range')}
        >
          <span>{seriesRangeText}</span>
        </RecessedWell>
        <HelpButton subject="the range" onClick={() => onOpenSource('range')} />
      </PageToolbar>
      <BalancedCardGrid>
        {heads.map(head => rangeChosen ? head : { ...head, value: '', note: NO_RANGE }).map(h => (
          <BalancedCardGridItem key={h.id} size="compact">
            <DataCard title={h.label} onInfo={h.onInfo} onOpen={h.onOpen}>
              {pending.summary ? <ContentState status="loading" /> : <>
                {h.value && <DataCardReading>{h.value}</DataCardReading>}
                <DataCardEvidenceRow>
                  <RecessedWell
                    tone="quiet"
                    utilityIcon={h.id === 'cost' || h.id === 'cache' ? 'coverage' : h.id === 'tokens' ? 'tokens' : 'evidence'}
                    tooltip={wellTips.kpi_caption}
                    ariaLabel={`${h.note}. ${wellTips.kpi_caption ?? ''}`}
                  >
                    <span>{h.note}</span>
                  </RecessedWell>
                </DataCardEvidenceRow>
              </>}
            </DataCard>
          </BalancedCardGridItem>
        ))}
      </BalancedCardGrid>
      <DataCard title={heroTitle} onInfo={() => onOpenSource('trend')} onOpen={() => onOpenModal(heroSpec)}>
        <DataCardEvidenceRow>
          <RecessedWell
            tone="quiet"
            utilityIcon="tokens"
            tooltip={wellTips.hero_meta}
            ariaLabel={`${strings.showcase.hero_meta}. ${wellTips.hero_meta ?? ''}`}
          >
            <span>{strings.showcase.hero_meta}</span>
          </RecessedWell>
        </DataCardEvidenceRow>
        {pending.trend ? <ContentState status="loading" />
          : <SpecChart spec={heroSpec} label={heroTitle} compactTrend onPointClick={point => onOpenModal(dayModelsSpec(point))} />}
        <DataCardEvidenceRow>
          <RecessedWell tone="quiet" utilityIcon="evidence">
            <span>click a day to see its models</span>
          </RecessedWell>
        </DataCardEvidenceRow>
      </DataCard>
      <DeckSection
        title={strings.showcase.deck.usage.title}
        onDeckInfo={() => onOpenSource('deck_usage')}
        tiles={tiles}
      />
    </Page>
  )
}
