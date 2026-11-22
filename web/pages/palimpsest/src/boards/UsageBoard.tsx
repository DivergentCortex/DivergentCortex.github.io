import { useMemo, type CSSProperties } from 'react'
import helpConfig from '../../config/help.config.json'
import pageConfig from '../../config/page.json'
import strings from '../../config/strings.json'
import usageSeries from '../../config/usage-series.json'
import { ChartCanvas } from '../controls/ChartCanvas'
import { DeckSection } from '../controls/DeckSection'
import { dayModels, modelDaily, projectDaily } from '../controls/usageDrills'
import { formatCount, formatTokens, formatUsd, NOT_REPORTED, PAL, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type {
  CaptureEnvelope,
  ChartOrModalSpec,
  ModalCell,
  PreparedSeriesCapture,
  ProjectUsageRow,
  TileItem,
  UsageCalendarRow,
  UsageDailyRow,
  UsageFlowRow,
  UsageModelRow,
  UsageModelStreamRow,
  UsageSummaryRow,
} from '../data/types'

interface ShowcaseCardMeta {
  status?: string
  wired?: boolean
}

const showcaseCards = (helpConfig as unknown as { $showcase_cards?: Record<string, ShowcaseCardMeta> }).$showcase_cards ?? {}
const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}
const captureRanges = pageConfig.showcase.capture_ranges as Record<string, { from: string; to: string }>
const preparedSeries = usageSeries as unknown as Record<string, PreparedSeriesCapture>

function isExampleCard(id: string): boolean {
  if (['trend', 'daily', 'costProv', 'models', 'flow', 'calendar', 'streams', 'projects', 'ledger', 'cost', 'tokens', 'events', 'cache'].includes(id)) return false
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

function captureRangeText(capture?: PreparedSeriesCapture): string {
  return capture?.range ? `${capture.range.from} → ${capture.range.to}` : 'captured range not reported'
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
  showHarness: boolean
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
  showHarness,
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
  const streamEnvelope = apiData['usage-model-streams'] as CaptureEnvelope<UsageModelStreamRow> | undefined
  const streamRows = useMemo(
    () => (streamEnvelope && Array.isArray(streamEnvelope.rows) ? streamEnvelope.rows : []),
    [streamEnvelope],
  )
  const modelEnvelope = apiData['usage-models'] as CaptureEnvelope<UsageModelRow> | undefined
  const modelRows = useMemo(
    () => (modelEnvelope && Array.isArray(modelEnvelope.rows) ? modelEnvelope.rows : []),
    [modelEnvelope],
  )
  const dailyEnvelope = apiData['usage-daily'] as CaptureEnvelope<UsageDailyRow> | undefined
  const dailyRows = useMemo(
    () => (dailyEnvelope && Array.isArray(dailyEnvelope.rows) ? dailyEnvelope.rows : []),
    [dailyEnvelope],
  )

  const dailyCapture = preparedSeries['usage-daily-by-lane']
  const costCapture = preparedSeries['usage-cost-by-provider']
  const seriesEntries = dailyCapture?.series ?? []

  const projectOptions = useMemo(() => {
    const names = projectRows
      .map(r => r.project)
      .filter((p): p is string => typeof p === 'string' && p.length > 0)
    return ['all projects', ...names]
  }, [projectRows])

  const rangeText = summaryRow?.from_date && summaryRow?.to_date
    ? `${summaryRow.from_date} → ${summaryRow.to_date}`
    : NOT_REPORTED

  const heroTitle = strings.showcase.panels.trend.replace('{days} days', captureRangeText(dailyCapture))

  const heroSpec = useMemo<ChartOrModalSpec>(() => {
    const activeSeries = seriesEntries
      .map((entry, idx) => ({ entry, color: PAL[idx % PAL.length] }))
      .filter(({ entry }) => !srcOff[entry.name])
      .map(({ entry, color }) => ({ name: entry.name, color, data: entry.values }))
    const offSig = Object.keys(srcOff).filter(k => srcOff[k]).join(',')
    return {
      kind: 'area',
      stack: true,
      sig: `hero:${seriesEntries.length}:${offSig}`,
      title: heroTitle,
      units: 'tokens',
      help: panelHelp.trend ?? '',
      harness: 'area-trend-drill',
      range: captureRangeText(dailyCapture),
      cats: seriesEntries[0]?.dates ?? [],
      series: activeSeries,
      next: dayModels,
      returned: dailyCapture?.returned ?? null,
    }
  }, [seriesEntries, srcOff, heroTitle, dailyCapture])

  const specs = useMemo<Record<string, ChartOrModalSpec>>(() => {
    const dailySeries = (dailyCapture?.series ?? []).map((entry, i) => ({
      name: entry.name,
      color: PAL[i % PAL.length],
      data: entry.values,
    }))
    const costSeries = (costCapture?.series ?? []).map((entry, i) => ({
      name: entry.name,
      color: PAL[i % PAL.length],
      data: entry.values,
    }))
    const flowSources = [...new Set(flowRows.map(r => r.source ?? NOT_REPORTED))]
    const flowModels = [...new Set(flowRows.map(r => r.exact_model ?? NOT_REPORTED))]
    const flowRange = captureRanges['usage-flow']
      ? `${captureRanges['usage-flow'].from} → ${captureRanges['usage-flow'].to}`
      : 'captured range not reported'
    const streamRange = captureRanges['usage-model-streams']
      ? `${captureRanges['usage-model-streams'].from} → ${captureRanges['usage-model-streams'].to}`
      : 'captured range not reported'
    const modelRange = captureRanges['usage-models']
      ? `${captureRanges['usage-models'].from} → ${captureRanges['usage-models'].to}`
      : 'captured range not reported'

    const calPts = calendarRows.map(r => [r.local_date, r.intensity_band, r.tracked_tokens])
    const calRange = calendarRows.length > 0
      ? [calendarRows[0].local_date, calendarRows[calendarRows.length - 1].local_date]
      : []

    return {
      daily: {
        kind: 'hstack',
        sig: 'daily:series',
        title: strings.showcase.panels.daily,
        units: 'tokens',
        help: panelHelp.daily ?? '',
        harness: 'stacked-bar-drill',
        range: captureRangeText(dailyCapture),
        cats: dailyCapture?.series?.[0]?.dates ?? [],
        series: dailySeries,
        returned: dailyCapture?.returned ?? null,
      },
      cost: {
        kind: 'area',
        sig: 'cost:series',
        title: strings.showcase.panels.cost,
        units: 'USD',
        fmt: formatUsd,
        help: panelHelp.cost ?? '',
        harness: 'area-trend-drill',
        range: captureRangeText(costCapture),
        cats: costCapture?.series?.[0]?.dates ?? [],
        series: costSeries,
        returned: costCapture?.returned ?? null,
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
        next: modelDaily,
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
        nodes: [
          ...flowSources.map((name, i) => ({ name, itemStyle: { color: PAL[i % PAL.length] } })),
          ...flowModels.map(name => ({ name })),
        ],
        links: flowRows.map(r => ({
          source: r.source ?? NOT_REPORTED,
          target: r.exact_model ?? NOT_REPORTED,
          value: r.tracked_tokens,
        })),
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
      streams: {
        kind: 'river',
        sig: `streams:${streamRows.length}`,
        title: strings.showcase.panels.streams,
        units: 'tokens',
        help: panelHelp.streams ?? '',
        harness: 'streamgraph',
        range: streamRange,
        points: streamRows.map(r => [r.local_date, r.tracked_tokens, r.exact_model ?? NOT_REPORTED]),
        returned: streamEnvelope?.returned ?? null,
      },
      blocks: {
        kind: 'fields',
        sig: 'blocks:nr',
        title: strings.showcase.panels.blocks,
        units: 'blocks',
        help: panelHelp.blocks ?? '',
        harness: 'rose-drill',
        range: rangeText,
        fields: [{ label: 'block composition', value: NOT_REPORTED, color: T.steelBright }],
      },
      tools: {
        kind: 'fields',
        sig: 'tools:nr',
        title: strings.showcase.panels.tools,
        units: '%',
        help: panelHelp.tools ?? '',
        harness: 'ring-gauge-drill',
        range: rangeText,
        fields: [{ label: 'tool outcomes', value: NOT_REPORTED, color: T.steelBright }],
      },
      hooks: {
        kind: 'fields',
        sig: 'hooks:nr',
        title: strings.showcase.panels.hooks,
        units: 'fires',
        help: panelHelp.hooks ?? '',
        harness: 'metric-drill',
        range: rangeText,
        fields: [{ label: 'hook activity', value: NOT_REPORTED, color: T.steelBright }],
      },
      agents: {
        kind: 'fields',
        sig: 'agents:nr',
        title: strings.showcase.panels.agents,
        units: 'dispatches',
        help: panelHelp.agents ?? '',
        harness: 'row-detail-drill',
        range: rangeText,
        fields: [{ label: 'agent dispatch', value: NOT_REPORTED, color: T.steelBright }],
      },
      projects: {
        kind: 'hbars',
        sig: `projects:${projectRows.length}`,
        title: strings.showcase.panels.projects,
        units: 'tokens',
        help: panelHelp.projects ?? '',
        harness: 'ranked-bar-drill',
        range: rangeText,
        cats: projectRows.map(r => r.project ?? NOT_REPORTED),
        values: projectRows.map(r => r.tracked_tokens ?? null),
        next: projectDaily,
        returned: projectsEnvelope?.returned ?? null,
      },
      ledger: {
        kind: 'table',
        sig: `ledger:${dailyRows.length}`,
        title: strings.showcase.panels.ledger,
        units: 'tokens · events · USD',
        help: panelHelp.ledger ?? '',
        harness: '+ ledger-table',
        range: rangeText,
        returned: dailyEnvelope?.returned ?? null,
        grid: 'minmax(90px,1fr) minmax(90px,1fr) minmax(90px,1fr) minmax(70px,0.7fr) minmax(80px,0.8fr) minmax(90px,1fr)',
        cols: [
          { label: 'detail', align: 'left' },
          { label: 'day', align: 'left' },
          { label: 'tokens', align: 'right' },
          { label: 'events', align: 'right' },
          { label: 'est. cost', align: 'right' },
          { label: 'source', align: 'right' },
        ],
        rows: dailyRows.map((r, idx) => ({
          bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
          stripe: 'none',
          detail: {
            kind: 'fields',
            sig: `ledger:${r.local_date}:${r.source}:${r.provider}:${r.exact_model}:${r.project}`,
            title: r.local_date ?? NOT_REPORTED,
            units: 'tokens · events',
            help: 'Captured usage for this date, source, provider, model and project.',
            harness: 'row-detail-drill · detail',
            fields: [
              { label: 'source', value: r.source ?? NOT_REPORTED, color: T.text },
              { label: 'provider', value: r.provider ?? NOT_REPORTED, color: T.text },
              { label: 'model', value: r.exact_model ?? NOT_REPORTED, color: T.text },
              { label: 'project', value: r.project ?? NOT_REPORTED, color: T.text },
              { label: 'tracked tokens', value: formatTokens(r.tracked_tokens), color: T.text },
              { label: 'events', value: formatCount(r.events), color: T.text },
            ],
          },
          cells: [
            makeCell(r.local_date ?? NOT_REPORTED),
            makeCell(formatTokens(r.tracked_tokens), { align: 'right' }),
            makeCell(formatCount(r.events), { align: 'right', color: T.steelBright }),
            makeCell(formatUsd(r.cost_usd), { align: 'right' }),
            makeCell(r.source ?? NOT_REPORTED, { align: 'right', color: T.steelBright }),
          ],
        })),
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
          { label: 'cache_savings_usd', value: formatUsd(summaryRow?.cache_savings_usd), color: T.text },
          { label: 'cache_read_tokens', value: formatTokens(summaryRow?.cache_read_tokens), color: T.steelBright },
        ],
      },
    }
  }, [
    dailyCapture,
    costCapture,
    flowRows,
    flowEnvelope,
    streamRows,
    streamEnvelope,
    modelRows,
    modelEnvelope,
    calendarRows,
    calendarEnvelope,
    projectRows,
    projectsEnvelope,
    dailyRows,
    dailyEnvelope,
    rangeText,
    summaryRow,
  ])

  const tiles = useMemo<TileItem[]>(() => {
    const peak = calendarRows.find(r => r.is_busiest_day)
    const firstPriced = modelRows.find(r => r.cost_usd != null && r.cost_rank === 1)
    const topProject = projectRows[0]
    const latestDaily = dailyRows[0]

    const tileValues: Record<string, [string, string, string?]> = {
      daily: [dailyCapture?.returned != null ? formatCount(dailyCapture.returned) : NOT_REPORTED, strings.showcase.daily_records],
      cost: [NOT_REPORTED, strings.showcase.cost_unavailable],
      models: [
        firstPriced ? formatUsd(firstPriced.cost_usd) : NOT_REPORTED,
        firstPriced ? (firstPriced.exact_model ?? NOT_REPORTED) : 'model prices not reported',
      ],
      flow: [flowEnvelope?.returned != null ? formatCount(flowEnvelope.returned) : NOT_REPORTED, strings.showcase.flow_records],
      calendar: [
        peak?.busiest_day_tracked_tokens != null ? formatTokens(peak.busiest_day_tracked_tokens) : NOT_REPORTED,
        peak ? `busiest day · ${peak.local_date}` : 'captured calendar unavailable',
      ],
      streams: [streamEnvelope?.returned != null ? formatCount(streamEnvelope.returned) : NOT_REPORTED, strings.showcase.stream_records],
      blocks: [NOT_REPORTED, 'blocks not in capture'],
      tools: [NOT_REPORTED, 'tool outcomes not in capture'],
      hooks: ['', ''],
      agents: [NOT_REPORTED, 'agent dispatches not in capture'],
      projects: [
        topProject?.project ?? NOT_REPORTED,
        topProject?.tracked_tokens != null ? `${formatTokens(topProject.tracked_tokens)} tokens` : NOT_REPORTED,
      ],
      ledger: [
        latestDaily?.tracked_tokens != null ? formatTokens(latestDaily.tracked_tokens) : NOT_REPORTED,
        latestDaily?.local_date ? `latest · ${latestDaily.local_date}` : NOT_REPORTED,
      ],
    }

    const hookNums = [
      { label: 'fires', value: NOT_REPORTED, color: T.text, stripe: '#2A2A3A' },
      { label: 'context', value: NOT_REPORTED, color: T.text, stripe: '#2A2A3A' },
      { label: '▲ blocked', value: NOT_REPORTED, color: T.warn, stripe: T.warn },
      { label: '◆ errors', value: NOT_REPORTED, color: T.critBright, stripe: T.crit },
    ]

    const tileIds = ['daily', 'cost', 'models', 'flow', 'calendar', 'streams', 'blocks', 'tools', 'hooks', 'agents', 'projects', 'ledger']
    return tileIds.map(id => {
      const s = specs[id]
      const v = tileValues[id] ?? [NOT_REPORTED, '']
      const isNew = s.harness.startsWith('+')
      const sourceId = id === 'cost' ? 'costProv' : id
      const isChartKind = !['fields', 'table'].includes(s.kind)
      const ledgerNums = s.kind === 'table'
        ? dailyRows.map(r => ({
            label: `${r.local_date ?? NOT_REPORTED} · ${r.source ?? NOT_REPORTED} · ${r.provider ?? NOT_REPORTED} · ${r.exact_model ?? NOT_REPORTED} · ${r.project ?? NOT_REPORTED}`,
            value: formatTokens(r.tracked_tokens),
            color: T.text,
            stripe: '#2A2A3A',
          }))
        : []
      return {
        id,
        title: s.title.replace(/ · \d+ days$/, ''),
        range: id === 'calendar' ? '13 weeks' : (s.range ?? NOT_REPORTED),
        value: id === 'hooks' ? '' : v[0],
        note: id === 'hooks' ? '' : v[1],
        valueColor: v[2] ?? '#ECE6FF',
        help: s.help,
        example: isExampleCard(sourceId),
        exampleWhy: exampleReason(sourceId),
        hasMini: id !== 'hooks' && isChartKind,
        hasNums: id === 'hooks' || s.kind === 'table',
        nums: id === 'hooks' ? hookNums : ledgerNums,
        harness: isNew ? `${s.harness} (new harness)` : `● ${s.harness}`,
        harnessColor: isNew ? '#C4A8FF' : '#8A8AA8',
        spec: s,
        onInfo: () => onOpenSource(sourceId),
        onOpen: () => onOpenModal(s),
      }
    })
  }, [specs, calendarRows, modelRows, projectRows, dailyRows, dailyCapture, flowEnvelope, streamEnvelope, onOpenSource, onOpenModal])

  const heads = [
    {
      id: 'cost',
      tone: summaryRow?.cost_usd != null ? 'sodium' : 'quiet',
      example: isExampleCard('cost'),
      label: strings.showcase.headings.cost,
      value: summaryRow?.cost_usd != null ? formatUsd(summaryRow.cost_usd) : NOT_REPORTED,
      note: !summaryRow ? NOT_REPORTED : summaryRow.cost_usd == null ? 'needs a price table' : `${summaryRow.priced_models ?? 0} models priced`,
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
      note: !summaryRow ? NOT_REPORTED : summaryRow.cache_savings_usd == null ? 'needs a price table' : 'vs uncached input price',
      help: strings.showcase.head_help.cache,
      onInfo: () => onOpenSource('cache'),
      onOpen: () => onOpenModal(specs.cache),
    },
  ]

  return (
    <>
      <main style={{ padding: '24px 28px 0', display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1560px', width: '100%' }}>
        <PageHeader title={strings.screens.usage.title} description={strings.screens.usage.description} />
        <div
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
            background: 'linear-gradient(160deg, rgba(22,22,31,0.96), rgba(9,9,14,0.97))',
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
              const isOn = !srcOff[entry.name]
              const swatch = isOn ? PAL[idx % PAL.length] : 'var(--cortex-slate)'
              return (
                <button
                  key={entry.name}
                  type="button"
                  className="cortex-chip-bar__chip"
                  aria-pressed={isOn}
                  onClick={() => onToggleSource(entry.name)}
                  style={{ '--chip-swatch': swatch } as CSSProperties}
                >
                  <span className="cortex-chip-bar__swatch" />
                  {entry.name}
                </button>
              )
            })}
          </div>
          <span>project</span>
          <select
            className="cortex-select"
            data-compact="true"
            style={{ width: 'min(20rem, 50%)' }}
            value={project}
            onChange={event => onProject(event.target.value)}
            aria-label="Project"
          >
            {projectOptions.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <span style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
            <span
              className="cortex-badge cortex-tone--frost"
              title="Range sent to the server with every request on this page"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', whiteSpace: 'nowrap' }}
            >
              <span
                aria-hidden="true"
                style={{ width: '6px', height: '6px', borderRadius: 'var(--cortex-radius-pill)', background: 'var(--tone)' }}
              />
              {captureRangeText(dailyCapture)}
            </span>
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px' }}>
          {heads.map(h => (
            <div
              key={h.id}
              className={`cortex-tone--${h.tone}`}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--cortex-space-xs)',
                padding: 'var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-sm) var(--cortex-space-md)',
                minWidth: 0,
                borderRadius: 'var(--cortex-radius-sm)',
                background: 'var(--cortex-void)',
                boxShadow: 'inset 3px 0 0 var(--tone)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>
                  {h.label}
                </span>
                <span style={{ flex: 1 }} />
                {h.example && (
                  <span className="cortex-tag" data-tone="warning" title="No route sends this yet. Value is example data.">
                    example
                  </span>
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
              <span className="cortex-badge cortex-tone--quiet" style={{ alignSelf: 'flex-start' }}>
                {h.note}
              </span>
            </div>
          ))}
        </div>

        <section
          aria-label="Token usage"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            padding: '16px 18px 12px',
            borderRadius: '3px',
            background: 'linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))',
            boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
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
            <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>
              {strings.showcase.hero_meta}
            </span>
            <span style={{ flex: 1 }} />
            {isExampleCard('trend') && (
              <span className="cortex-tag" data-tone="warning" title="No route sends this series yet. Chart shows example data.">
                example
              </span>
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
          <ChartCanvas spec={heroSpec} style={{ height: '300px', minWidth: 0 }} onPointClick={point => onOpenModal(dayModels(point))} />
          <div style={{ display: 'flex', gap: '8px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: 'var(--cortex-steel)' }}>
            {showHarness && <span style={{ color: 'var(--cortex-steel)' }}>● area-trend-drill</span>}
            <span>click a day to see its models</span>
          </div>
        </section>
      </main>
      <DeckSection
        title={strings.showcase.deck.usage.title}
        note={strings.showcase.deck.usage.note}
        tiles={tiles}
        showHarness={showHarness}
      />
    </>
  )
}
