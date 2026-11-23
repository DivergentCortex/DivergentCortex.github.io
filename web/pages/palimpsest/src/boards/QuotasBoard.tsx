import { useMemo } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import helpConfig from '../../config/help.config.json'
import strings from '../../config/strings.json'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatCount, formatLabel, formatPercent, formatTokens, NOT_REPORTED, PAL, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type {
  CapForensicsDailyRow,
  CapForensicsIntervalRow,
  CapForensicsWeeklyRow,
  CaptureEnvelope,
  ChartOrModalSpec,
  ClaudeLiveLimitRow,
  ClaudeUsageLatestCapture,
  CodexLiveLimitRow,
  ProviderUsageEnvelope,
  QuotaLimitRow,
  TileItem,
} from '../data/types'

const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}
const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

function severityOf(row: QuotaLimitRow): { c: string; f: string } {
  if (row.used_percent == null) return { c: T.steelBright, f: '#7B3FE0' }
  if (row.state === 'capped') return { c: T.critBright, f: T.crit }
  if (row.is_observation_stale || row.state === 'stale' || row.state === 'unknown') return { c: T.warn, f: T.warn }
  return { c: T.text, f: '#7B3FE0' }
}

function comparisonBadge(direction: string | null | undefined): { label: string; tone: string } | undefined {
  if (!direction) return undefined
  if (direction === 'below_inferred') return { label: 'below prior pace', tone: 'ok' }
  if (direction === 'above_inferred') return { label: 'above prior pace', tone: 'warning' }
  if (direction === 'flat') return { label: 'matching prior pace', tone: 'quiet' }
  if (direction === 'reference_building') return { label: 'reference building', tone: 'frost' }
  return { label: formatLabel(direction), tone: 'quiet' }
}

function coverageLabel(state: string | null | undefined): string {
  if (!state) return NOT_REPORTED
  if (state === 'week_reset_in_day') return 'weekly reset that day'
  return formatLabel(state)
}

interface QuotasAreaProps {
  apiData: Record<string, unknown>
  showHarness: boolean
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function QuotasArea({ apiData, showHarness, onOpenSource, onOpenModal }: QuotasAreaProps) {
  const providerEnvelope = apiData['provider-usage-latest'] as ProviderUsageEnvelope | undefined
  const providerRows = useMemo(
    () => (providerEnvelope?.quota_limits && Array.isArray(providerEnvelope.quota_limits.rows) ? providerEnvelope.quota_limits.rows : []),
    [providerEnvelope],
  )
  const liveEnvelope = apiData['claude-rate-limits-live'] as CaptureEnvelope<ClaudeLiveLimitRow> | undefined
  const liveRow = liveEnvelope && !liveEnvelope.error && liveEnvelope.rows ? liveEnvelope.rows[0] : null
  const codexLiveEnvelope = apiData['codex-rate-limits-live'] as CaptureEnvelope<CodexLiveLimitRow> | undefined
  const codexLiveRow = codexLiveEnvelope && !codexLiveEnvelope.error && codexLiveEnvelope.rows ? codexLiveEnvelope.rows[0] : null
  const dailyEnvelope = apiData['cap-forensics-daily'] as CaptureEnvelope<CapForensicsDailyRow> | undefined
  const dailyRows = useMemo(
    () => (dailyEnvelope && Array.isArray(dailyEnvelope.rows) ? dailyEnvelope.rows : []),
    [dailyEnvelope],
  )
  const weeklyEnvelope = apiData['cap-forensics-weekly'] as CaptureEnvelope<CapForensicsWeeklyRow> | undefined
  const weeklyRows = useMemo(
    () => (weeklyEnvelope && Array.isArray(weeklyEnvelope.rows) ? weeklyEnvelope.rows : []),
    [weeklyEnvelope],
  )
  const intervalEnvelope = apiData['cap-forensics-intervals'] as CaptureEnvelope<CapForensicsIntervalRow> | undefined
  const intervalRows = useMemo(
    () => (intervalEnvelope && Array.isArray(intervalEnvelope.rows) ? intervalEnvelope.rows : []),
    [intervalEnvelope],
  )
  const cliUsageCapture = apiData['claude-usage-latest'] as ClaudeUsageLatestCapture | undefined

  const live = {
    five: liveRow?.five_hour_used_percentage != null ? `${liveRow.five_hour_used_percentage}%` : NOT_REPORTED,
    fiveReset: liveRow?.five_hour_resets_at_local ?? NOT_REPORTED,
    seven: liveRow?.seven_day_used_percentage != null ? `${liveRow.seven_day_used_percentage}%` : NOT_REPORTED,
    sevenReset: liveRow?.seven_day_resets_at_local ?? NOT_REPORTED,
    age: liveRow?.sampled_age_seconds != null ? formatAge(liveRow.sampled_age_seconds) : NOT_REPORTED,
  }
  const codexLive = {
    plan: codexLiveRow?.rate_limit_plan_type ?? NOT_REPORTED,
    primary: codexLiveRow?.rate_limit_primary_used_percent != null ? `${codexLiveRow.rate_limit_primary_used_percent}%` : NOT_REPORTED,
    primaryReset: codexLiveRow?.rate_limit_primary_resets_at_local ?? NOT_REPORTED,
    secondary: codexLiveRow?.rate_limit_secondary_used_percent != null ? `${codexLiveRow.rate_limit_secondary_used_percent}%` : NOT_REPORTED,
    secondaryReset: codexLiveRow?.rate_limit_secondary_resets_at_local ?? NOT_REPORTED,
    age: codexLiveRow?.sampled_age_seconds != null ? formatAge(codexLiveRow.sampled_age_seconds) : NOT_REPORTED,
  }

  const openProviderTable = (row: QuotaLimitRow) => {
    const providerName = row.provider ?? NOT_REPORTED
    onOpenModal({
      kind: 'table',
      sig: `pv:${providerName}:${row.bucket_key ?? ''}`,
      title: `${providerName} quota window`,
      units: 'as reported',
      range: 'latest capture',
      help: `Captured quota window reading with used percentage, reset and observation age. Source: ${row.source ?? NOT_REPORTED}.`,
      harness: 'ledger-table',
      grid: 'minmax(160px,1.3fr) minmax(190px,1.15fr) 90px minmax(140px,1fr) minmax(110px,0.8fr)',
      cols: [
        { label: 'window', align: 'left' },
        { label: 'source', align: 'left' },
        { label: 'used', align: 'right' },
        { label: 'reset', align: 'left' },
        { label: 'observed', align: 'left' },
      ],
      rows: [row].map(r => {
        const sv = severityOf(r)
        const ok = r.state === 'open' && !r.is_observation_stale
        return {
          bg: 'rgba(31,31,43,0.35)',
          stripe: `inset 2px 0 0 ${sv.f}`,
          cells: [
            { t: r.bucket_display_name ?? r.bucket_name ?? r.bucket_key ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
            { t: r.source ?? NOT_REPORTED, color: T.steel, align: 'left', bg: 'transparent', pad: '0' },
            { t: formatPercent(r.used_percent), color: sv.c, align: 'right', bg: 'transparent', pad: '0' },
            { t: r.resets_at_local ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
            {
              t: r.observation_age_minutes != null ? `${formatCount(r.observation_age_minutes)}m ago` : NOT_REPORTED,
              color: ok ? T.ok : T.warn,
              align: 'left',
              bg: 'transparent',
              pad: '0',
            },
          ],
        }
      }),
    })
  }

  const tiles = useMemo<TileItem[]>(() => {
    const dailyChrono = [...dailyRows].reverse()
    const latestDaily = dailyRows[0] ?? null
    const latestComparable = latestDaily
    const dailyRange = dailyChrono.length > 0
      ? `${dailyChrono[0].local_date} → ${dailyChrono[dailyChrono.length - 1].local_date}`
      : NOT_REPORTED
    const dailyCompleteNote = dailyEnvelope?.returned != null && dailyEnvelope?.available != null
      ? `${formatCount(dailyEnvelope.returned)} of ${formatCount(dailyEnvelope.available)} days${dailyEnvelope.complete === false ? ' · incomplete' : ''}`
      : NOT_REPORTED

    const capTrendSpec: ChartOrModalSpec = {
      kind: 'area',
      sig: `capTrend:${dailyChrono.length}`,
      title: strings.showcase.panels.capTrend,
      units: '%',
      fmt: formatPercent,
      max: 100,
      help: panelHelp.capTrend ?? '',
      harness: 'area-trend-drill',
      range: dailyRange,
      cats: dailyChrono.map(r => r.local_date),
      series: [
        {
          name: 'week used at end of day',
          color: PAL[0],
          data: dailyChrono.map(r => r.anthropic_week_percent_end ?? null),
        },
        {
          name: 'gain that day',
          color: PAL[2],
          data: dailyChrono.map(r => r.anthropic_week_percent_gain ?? null),
          noFill: true,
          dashed: true,
        },
      ],
      returned: dailyEnvelope?.returned ?? null,
      available: dailyEnvelope?.available ?? null,
      complete: dailyEnvelope?.complete ?? null,
    }

    const weeksSpec: ChartOrModalSpec = {
      kind: 'area',
      sig: `weeks:${dailyChrono.length}`,
      title: strings.showcase.panels.weeks,
      units: '% gain',
      fmt: formatPercent,
      help: panelHelp.weeks ?? '',
      harness: '+ week-compare',
      range: dailyRange,
      cats: dailyChrono.map(r => r.local_date),
      series: [
        {
          name: 'gain that day',
          color: PAL[0],
          data: dailyChrono.map(r => r.anthropic_week_percent_gain ?? null),
        },
        {
          name: 'same weekday last week',
          color: PAL[3],
          data: dailyChrono.map(r => r.prior_anthropic_week_percent_gain ?? null),
          noFill: true,
          dashed: true,
        },
      ],
      returned: dailyEnvelope?.returned ?? null,
      available: dailyEnvelope?.available ?? null,
      complete: dailyEnvelope?.complete ?? null,
    }

    const latestWeek = weeklyRows[0] ?? null
    const weeklyCompleteness = weeklyEnvelope?.returned != null && weeklyEnvelope?.available != null
      ? `${formatCount(weeklyEnvelope.returned)} of ${formatCount(weeklyEnvelope.available)} weeks${weeklyEnvelope.complete === false ? ' · incomplete' : ''}`
      : NOT_REPORTED
    const capacitySpec: ChartOrModalSpec = {
      kind: 'hbars',
      sig: `capacity:${weeklyRows.length}`,
      title: strings.showcase.panels.capacity,
      units: 'tokens',
      fmt: formatTokens,
      help: panelHelp.capacity ?? '',
      harness: '+ dual-axis-timeline',
      range: weeklyCompleteness,
      cats: weeklyRows.map(r => `${r.week_start_local_date} (${formatLabel(r.week_state)})`),
      values: weeklyRows.map(r => (r.implied_week_capacity_tokens != null ? Number(r.implied_week_capacity_tokens) : null)),
      returned: weeklyEnvelope?.returned ?? null,
      available: weeklyEnvelope?.available ?? null,
      complete: weeklyEnvelope?.complete ?? null,
    }

    const latestInterval = intervalRows[0] ?? null
    const intervalCompleteness = intervalEnvelope?.returned != null && intervalEnvelope?.available != null
      ? `${formatCount(intervalEnvelope.returned)} of ${formatCount(intervalEnvelope.available)}${intervalEnvelope.complete === false ? ' · incomplete' : ''}`
      : NOT_REPORTED
    const windowsSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `windows:${intervalRows.length}`,
      title: strings.showcase.panels.windows,
      units: 'intervals',
      help: panelHelp.windows ?? '',
      harness: '+ ledger-table',
      range: intervalCompleteness,
      returned: intervalEnvelope?.returned ?? null,
      available: intervalEnvelope?.available ?? null,
      complete: intervalEnvelope?.complete ?? null,
      grid: 'minmax(86px,0.7fr) minmax(135px,1.2fr) minmax(135px,1.2fr) 70px 80px minmax(110px,1fr) 90px',
      cols: [
        { label: 'detail', align: 'left' },
        { label: 'start_ts_local', align: 'left' },
        { label: 'end_ts_local', align: 'left' },
        { label: 'span_m', align: 'right' },
        { label: 'delta %', align: 'right' },
        { label: 'total_tokens', align: 'right' },
        { label: 'state', align: 'left' },
      ],
      rows: intervalRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
        stripe: r.capture_gap ? `inset 2px 0 0 ${T.warn}` : 'none',
        detail: {
          kind: 'fields',
          sig: `iv:${r.file_generation_id ?? idx}:${r.line_no ?? idx}`,
          title: `${r.start_ts_local ?? NOT_REPORTED} → ${r.end_ts_local ?? NOT_REPORTED}`,
          units: 'capture interval',
          help: 'Served fields from api.claude_cap_forensics_intervals (forensics.json: cap-forensics-intervals).',
          harness: 'row-detail-drill · detail',
          fields: [
            { label: 'start_ts_local', value: r.start_ts_local ?? NOT_REPORTED, color: T.text },
            { label: 'end_ts_local', value: r.end_ts_local ?? NOT_REPORTED, color: T.text },
            { label: 'span_minutes', value: r.span_minutes != null ? String(r.span_minutes) : NOT_REPORTED, color: T.text },
            { label: 'start_week_percent', value: formatPercent(r.start_week_percent), color: T.text },
            { label: 'end_week_percent', value: formatPercent(r.end_week_percent), color: T.text },
            { label: 'week_percent_delta', value: r.week_percent_delta != null ? String(r.week_percent_delta) : NOT_REPORTED, color: T.text },
            { label: 'palimpsest_event_count', value: formatCount(r.palimpsest_event_count), color: T.text },
            { label: 'palimpsest_total_tokens', value: formatTokens(r.palimpsest_total_tokens), color: T.text },
            { label: 'capture_gap', value: r.capture_gap != null ? String(r.capture_gap) : NOT_REPORTED, color: r.capture_gap ? T.warn : T.text },
            { label: 'window_state', value: r.window_state ?? NOT_REPORTED, color: T.steelBright },
          ],
        },
        cells: [
          { t: r.start_ts_local ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.end_ts_local ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.span_minutes != null ? String(r.span_minutes) : NOT_REPORTED, color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
          { t: r.week_percent_delta != null ? String(r.week_percent_delta) : NOT_REPORTED, color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatTokens(r.palimpsest_total_tokens), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.window_state), color: r.capture_gap ? T.warn : T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const cliLatest = cliUsageCapture?.latest ?? null
    const cliItems = Array.isArray(cliUsageCapture?.items) ? cliUsageCapture.items : []
    const cliBehaviors = Array.isArray(cliUsageCapture?.behaviors) ? cliUsageCapture.behaviors : []
    const barItems = cliItems
    const cliUsageSpec: ChartOrModalSpec = {
      kind: 'hbars',
      sig: `cliUsage:${barItems.length}:${cliBehaviors.length}`,
      title: strings.showcase.panels.cliUsage,
      units: '% of requests',
      fmt: formatPercent,
      help: panelHelp.cliUsage ?? '',
      harness: 'ranked-bar-drill',
      range: cliLatest?.captured_ts_local ?? NOT_REPORTED,
      cats: barItems.length > 0
        ? barItems.map(it => `${it.member_name ?? it.member ?? NOT_REPORTED} (${formatLabel(it.dimension)} · window ${it.window_index ?? NOT_REPORTED})`)
        : cliBehaviors.map(b => b.behavior_code ?? b.description ?? NOT_REPORTED),
      values: barItems.length > 0
        ? barItems.map(it => it.percent ?? null)
        : cliBehaviors.map(b => b.percent ?? null),
    }

    const intervalNums = intervalRows.slice(0, 4).map((r, idx) => ({
      label: `${r.end_ts_local ?? `interval-${idx}`} · ${r.span_minutes ?? NOT_REPORTED}m`,
      value: `${formatPercent(r.end_week_percent)} · ${formatLabel(r.window_state)}`,
      color: r.capture_gap ? T.warn : T.text,
      stripe: r.capture_gap ? T.warn : PAL[idx % PAL.length],
    }))

    return [
      {
        id: 'capTrend',
        title: strings.showcase.panels.capTrend,
        range: dailyRange,
        value: latestDaily?.anthropic_week_percent_end != null ? formatPercent(latestDaily.anthropic_week_percent_end) : NOT_REPORTED,
        note: latestDaily ? `week used at end of day ${latestDaily.local_date} · ${coverageLabel(latestDaily.coverage_state)} · ${dailyCompleteNote}` : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: panelHelp.capTrend ?? '',
        example: false,
        exampleWhy: '',
        hasMini: dailyChrono.length > 0,
        hasNums: false,
        nums: [],
        harness: '● area-trend-drill',
        harnessColor: '#8A8AA8',
        spec: capTrendSpec,
        onInfo: () => onOpenSource('capTrend'),
        onOpen: () => onOpenModal(capTrendSpec),
      },
      {
        id: 'weeks',
        title: strings.showcase.panels.weeks,
        range: dailyRange,
        status: comparisonBadge(latestComparable?.comparison_direction),
        value: latestComparable?.anthropic_week_percent_gain != null ? formatPercent(latestComparable.anthropic_week_percent_gain) : NOT_REPORTED,
        note: latestComparable
          ? `gain that day ${latestComparable.local_date} vs same weekday last week ${formatPercent(latestComparable.prior_anthropic_week_percent_gain)} on ${latestComparable.prior_same_weekday_date ?? NOT_REPORTED}`
          : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: panelHelp.weeks ?? '',
        example: false,
        exampleWhy: '',
        hasMini: dailyChrono.length > 0,
        hasNums: false,
        nums: [],
        harness: '+ week-compare (new harness)',
        harnessColor: '#C4A8FF',
        spec: weeksSpec,
        onInfo: () => onOpenSource('weeks'),
        onOpen: () => onOpenModal(weeksSpec),
      },
      {
        id: 'capacity',
        title: strings.showcase.panels.capacity,
        range: weeklyCompleteness,
        value: latestWeek?.implied_week_capacity_tokens != null ? formatTokens(Number(latestWeek.implied_week_capacity_tokens)) : NOT_REPORTED,
        note: latestWeek
          ? `${latestWeek.week_start_local_date} (${formatLabel(latestWeek.week_state)}) · ${weeklyCompleteness}`
          : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: panelHelp.capacity ?? '',
        example: false,
        exampleWhy: '',
        hasMini: weeklyRows.length > 0,
        hasNums: false,
        nums: [],
        harness: '+ dual-axis-timeline (new harness)',
        harnessColor: '#C4A8FF',
        spec: capacitySpec,
        onInfo: () => onOpenSource('capacity'),
        onOpen: () => onOpenModal(capacitySpec),
      },
      {
        id: 'windows',
        title: strings.showcase.panels.windows,
        range: intervalCompleteness,
        value: intervalEnvelope?.returned != null ? formatCount(intervalEnvelope.returned) : NOT_REPORTED,
        note: latestInterval
          ? `of ${formatCount(intervalEnvelope?.available)} intervals · latest ${latestInterval.end_ts_local ?? NOT_REPORTED}`
          : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: panelHelp.windows ?? '',
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: intervalNums.length > 0,
        nums: intervalNums,
        harness: '+ ledger-table (new harness)',
        harnessColor: '#C4A8FF',
        spec: windowsSpec,
        onInfo: () => onOpenSource('windows'),
        onOpen: () => onOpenModal(windowsSpec),
      },
      {
        id: 'cliUsage',
        title: strings.showcase.panels.cliUsage,
        range: cliLatest?.captured_ts_local ?? NOT_REPORTED,
        value: cliLatest?.percent_used_week_all_models != null ? formatPercent(cliLatest.percent_used_week_all_models) : NOT_REPORTED,
        note: cliLatest
          ? `week all models · session ${formatPercent(cliLatest.percent_used_session)} · ${formatLabel(cliLatest.capture_health_status)}`
          : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: panelHelp.cliUsage ?? '',
        example: false,
        exampleWhy: '',
        hasMini: barItems.length > 0 || cliBehaviors.length > 0,
        hasNums: false,
        nums: [],
        harness: '● ranked-bar-drill',
        harnessColor: '#8A8AA8',
        spec: cliUsageSpec,
        onInfo: () => onOpenSource('cliUsage'),
        onOpen: () => onOpenModal(cliUsageSpec),
      },
    ]
  }, [dailyRows, dailyEnvelope, weeklyRows, weeklyEnvelope, intervalRows, intervalEnvelope, cliUsageCapture, onOpenSource, onOpenModal])

  return (
    <>
      <main style={{ padding: '24px 28px 0', display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '1560px', width: '100%' }}>
        <header style={{ display: 'flex', alignItems: 'flex-end', gap: '12px 20px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <PageHeader title={strings.screens.quotas.title} description={strings.screens.quotas.description} />
          </div>
          <button type="button" className="cortex-button" data-slot="button" data-variant="secondary" data-size="small">
            <span className="cortex-button__face">Sync now</span>
          </button>
        </header>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <RecessedWell tone="frost" utilityIcon="evidence" tooltip={wellTips.quota_buckets} ariaLabel={`provider quota buckets · latest reading. ${wellTips.quota_buckets ?? ''}`}>
            <span>provider quota buckets · latest reading</span>
          </RecessedWell>
          <span style={{ flex: 1 }} />
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="quiet"
            data-size="small"
            onClick={() => onOpenSource('providers')}
            aria-label="What this section shows and where it comes from"
          >
            <span className="cortex-button__face">?</span>
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
          {providerRows.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                padding: '12px 14px 14px 16px',
                borderRadius: '3px',
                background: 'linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))',
                boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
              }}
            >
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>{NOT_REPORTED}</span>
            </div>
          ) : (
            providerRows.map((row, idx) => {
              const sv = severityOf(row)
              const edge = sv.f === '#7B3FE0' ? 'rgba(155,107,255,0.25)' : sv.f
              const isOk = row.state === 'open' && !row.is_observation_stale
              const seal = row.state ?? NOT_REPORTED
              const barWidth = row.used_percent != null ? `${row.used_percent}%` : '0%'
              return (
                <div
                  key={`${row.provider ?? 'p'}-${row.source ?? 's'}-${row.bucket_key ?? idx}`}
                  className="palimpsest-provider-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    padding: '12px 14px 14px 16px',
                    borderRadius: '3px',
                    color: 'inherit',
                    background: 'linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))',
                    boxShadow: `0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06), inset 0 2px 0 ${edge}`,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--cortex-space-xs)' }}>
                    <span style={{ flex: '1 1 auto', minWidth: 0, overflowWrap: 'anywhere', fontFamily: 'var(--cortex-font-display)', fontSize: 'var(--cortex-text-heading)', lineHeight: 1.2, color: '#ECE6FF' }}>
                      {row.provider ?? NOT_REPORTED}
                    </span>
                    <RecessedWell
                      tone={isOk ? 'ok' : 'warning'}
                      statusIcon={isOk ? 'working' : 'attention'}
                      iconSize={12}
                      tooltip={wellTips.status}
                      ariaLabel={`${seal}. ${wellTips.status ?? ''}`}
                    >
                      <span>{seal}</span>
                    </RecessedWell>
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="quiet"
                      data-size="small"
                      onClick={() => onOpenSource('providers', { field: 'provider', value: row.provider ?? '' })}
                      aria-label="What this provider card shows"
                    >
                      <span className="cortex-button__face">?</span>
                    </button>
                    <button
                      type="button"
                      className="cortex-button"
                      data-slot="button"
                      data-variant="quiet"
                      data-size="small"
                      onClick={() => openProviderTable(row)}
                    >
                      <span className="cortex-button__face">open</span>
                    </button>
                  </span>
                  <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: 'var(--cortex-steel)' }}>
                    {row.source ?? NOT_REPORTED}{row.group_name ? ` · ${row.group_name}` : ''}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 8px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem' }}>
                      <span style={{ flex: '1 1 130px', minWidth: 0, overflowWrap: 'anywhere', color: '#ADA9C4' }}>
                        {row.bucket_display_name ?? row.bucket_name ?? row.bucket_key ?? NOT_REPORTED}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', flexShrink: 0, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '1rem', fontVariantNumeric: 'tabular-nums', color: sv.c }}>
                          {formatPercent(row.used_percent)}
                        </span>
                        <span style={{ color: 'var(--cortex-steel)' }}>used</span>
                      </span>
                    </span>
                    <span className="cortex-meter">
                      <span className="cortex-meter__fill" style={{ inlineSize: barWidth, background: sv.f }} />
                    </span>
                    <RecessedWell tone="quiet" utilityIcon="session" style={{ alignSelf: 'flex-start' }}>
                      <span>{row.resets_at_local ?? NOT_REPORTED} · {row.observation_age_minutes != null ? `${formatCount(row.observation_age_minutes)}m ago` : NOT_REPORTED}</span>
                    </RecessedWell>
                  </span>
                  <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: '#C4A8FF' }}>detail ›</span>
                </div>
              )
            })
          )}
        </div>
        <div
          className="cortex-well"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--cortex-space-sm) var(--cortex-space-md)',
            flexWrap: 'wrap',
            padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
            fontFamily: 'var(--cortex-font-mono)',
            fontSize: 'var(--cortex-text-label)',
            color: 'var(--cortex-steel)',
          }}
        >
          <span className="cortex-row__title" style={{ fontSize: '0.8125rem' }}>Claude live limits</span>
          <RecessedWell tone="frost" utilityIcon="session" tooltip={wellTips.quota_live}><span>5-hour {live.five}</span></RecessedWell>
          <RecessedWell tone="frost" utilityIcon="dateRange" tooltip={wellTips.quota_live}><span>resets {live.fiveReset}</span></RecessedWell>
          <RecessedWell tone="warning" statusIcon="attention" tooltip={wellTips.quota_live}><span>7-day {live.seven}</span></RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="dateRange" tooltip={wellTips.quota_live}><span>resets {live.sevenReset}</span></RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="session" tooltip={wellTips.quota_live}><span>sampled {live.age}</span></RecessedWell>
          <span style={{ flex: 1 }} />
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="quiet"
            data-size="small"
            onClick={() => onOpenSource('live')}
            aria-label="What these limits are and where they come from"
          >
            <span className="cortex-button__face">?</span>
          </button>
        </div>
        <div
          className="cortex-well"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--cortex-space-sm) var(--cortex-space-md)',
            flexWrap: 'wrap',
            padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
            fontFamily: 'var(--cortex-font-mono)',
            fontSize: 'var(--cortex-text-label)',
            color: 'var(--cortex-steel)',
          }}
        >
          <span className="cortex-row__title" style={{ fontSize: '0.8125rem' }}>Codex live limits</span>
          <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={wellTips.quota_live}><span>plan {codexLive.plan}</span></RecessedWell>
          <RecessedWell tone="frost" utilityIcon="session" tooltip={wellTips.quota_live}><span>primary {codexLive.primary}</span></RecessedWell>
          <RecessedWell tone="frost" utilityIcon="dateRange" tooltip={wellTips.quota_live}><span>resets {codexLive.primaryReset}</span></RecessedWell>
          <RecessedWell tone="warning" statusIcon="attention" tooltip={wellTips.quota_live}><span>secondary {codexLive.secondary}</span></RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="dateRange" tooltip={wellTips.quota_live}><span>resets {codexLive.secondaryReset}</span></RecessedWell>
          <RecessedWell tone="quiet" utilityIcon="session" tooltip={wellTips.quota_live}><span>sampled {codexLive.age}</span></RecessedWell>
          <span style={{ flex: 1 }} />
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="quiet"
            data-size="small"
            onClick={() => onOpenSource('codexLive')}
            aria-label="What Codex live limits show and where they come from"
          >
            <span className="cortex-button__face">?</span>
          </button>
        </div>
      </main>
      <DeckSection
        title={strings.showcase.deck.quotas.title}
        onDeckInfo={() => onOpenSource('deck_quotas')}
        tiles={tiles}
        showHarness={showHarness}
      />
    </>
  )
}
