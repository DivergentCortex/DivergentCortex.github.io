import { useMemo } from 'react'
import { Button } from '@/core/components/Button'
import { Meter } from '@/core/components/Meter'
import { RecessedWell } from '@/core/components/RecessedWell'
import { LimitGauge, LimitGauges } from '@/core/components/LimitGauge'
import { DataCard } from '@/core/components/DataCard'
import { DataCardEvidenceRow } from '@/core/components/DataCardRows'
import { ProviderQuotaCard } from '@/core/components/ProviderQuotaCard'
import { StateValue, servedValueState, valueStateInk } from '@/core/components/StateValue'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import helpConfig from '@palimpsest/help'
import strings from '@palimpsest/strings'
import { DeckSection } from '../controls/DeckSection'
import { claudeUsageBehaviorRows, claudeUsageItemRows } from '../controls/claudeUsageBreakdown'
import { formatAge, formatAgeMinutes, formatCount, formatLabel, formatPercent, formatTokens, NOT_REPORTED, PAL, ROW_STRIPE, T } from '../format/format'
import { PageHeader } from '@/core/components/PageHeader'
import { displayLabel, rawNameTip, type LabelMap } from '@/core/format/labels'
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

/** The meter fill for an open bucket and for one with no reading. */
const UNREAD_FILL = 'var(--cortex-threshold-intense)'

function severityOf(row: QuotaLimitRow): { c: string; f: string } {
  if (row.used_percent == null) return { c: T.steelBright, f: UNREAD_FILL }
  if (row.state === 'capped') return { c: T.critBright, f: T.crit }
  if (row.is_observation_stale || row.state === 'stale' || row.state === 'unknown') return { c: T.warn, f: T.warn }
  return { c: T.text, f: UNREAD_FILL }
}

const WELL_TONE_FOR_STATE: Record<string, string> = { ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical', info: 'frost', missing: 'quiet' }

/** The served comparison as a badge: the label from the Foundation label map, the tone from the served band. */
function comparisonBadge(row: CapForensicsDailyRow | null): { label: string; tone: string } | undefined {
  if (!row?.comparison_direction) return undefined
  const state = servedValueState(row.comparison_direction_value_state)
  return { label: displayLabel(LABELS, row.comparison_direction), tone: state ? WELL_TONE_FOR_STATE[state] : 'quiet' }
}

function coverageLabel(state: string | null | undefined): string {
  if (!state) return NOT_REPORTED
  if (state === 'week_reset_in_day') return 'weekly reset that day'
  return formatLabel(state)
}

interface QuotasAreaProps {
  apiData: Record<string, unknown>
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

const LABELS: LabelMap = (strings as unknown as { labels?: LabelMap }).labels ?? {}

export function QuotasArea({ apiData, onOpenSource, onOpenModal }: QuotasAreaProps) {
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
  const primaryRows = useMemo(() => providerRows.filter(row => row.is_primary_bucket === true), [providerRows])
  const codexWhamRow = providerRows.find(row => row.source === 'codex_wham_usage') ?? null
  // The provider's other buckets whose served state is capped: the card face names them under its primary reading.
  const cappedOthers = (primary: (typeof providerRows)[number]) =>
    providerRows.filter(row => row.provider === primary.provider && row.is_primary_bucket !== true && row.state === 'capped')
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
    age: codexLiveRow?.sampled_age_seconds != null ? formatAge(codexLiveRow.sampled_age_seconds) : NOT_REPORTED,
  }

  const openProviderTable = (row: QuotaLimitRow) => {
    const providerName = row.provider ?? NOT_REPORTED
    onOpenModal({
      kind: 'table',
      sig: `pv:${providerName}`,
      title: `${providerName} quota buckets`,
      units: 'as reported',
      range: 'latest capture',
      help: `Every captured quota bucket for ${providerName}, with used percentage, reset and observation age.`,
      harness: 'ledger-table',
      grid: 'minmax(160px,1.3fr) minmax(190px,1.15fr) 70px 90px minmax(140px,1fr) minmax(110px,0.8fr)',
      cols: [
        { label: 'window', align: 'left' },
        { label: 'source', align: 'left' },
        { label: 'on card', align: 'left' },
        { label: 'used', align: 'right' },
        { label: 'reset', align: 'left' },
        { label: 'sampled', align: 'left' },
      ],
      rows: providerRows.filter(r => r.provider === row.provider).map(r => {
        const sv = severityOf(r)
        const ok = r.state === 'open' && !r.is_observation_stale
        return {
          bg: ROW_STRIPE,
          stripe: `inset 2px 0 0 ${sv.f}`,
          cells: [
            { t: displayLabel(LABELS, r.bucket_display_name ?? r.bucket_name ?? r.bucket_key), tip: rawNameTip(LABELS, r.bucket_display_name ?? r.bucket_name ?? r.bucket_key), color: T.text, align: 'left', bg: 'transparent', pad: '0' },
            { t: displayLabel(LABELS, r.source), tip: rawNameTip(LABELS, r.source), provider: r.source, color: T.steel, align: 'left', bg: 'transparent', pad: '0' },
            { t: r.is_primary_bucket === true ? 'card face' : r.is_primary_bucket === false ? 'list only' : NOT_REPORTED, color: r.is_primary_bucket === true ? T.text : T.steel, align: 'left', bg: 'transparent', pad: '0' },
            { t: formatPercent(r.used_percent), color: valueStateInk[servedValueState(r.value_state) ?? 'info'], align: 'right', bg: 'transparent', pad: '0' },
            { t: r.resets_at_local ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
            {
              t: formatAgeMinutes(r.observation_age_minutes),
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
    const dailyStart = dailyEnvelope?.range_start_local_date ?? null
    const dailyRange = dailyChrono.length > 0
      ? `${dailyStart ?? dailyChrono[0].local_date} → ${dailyChrono[dailyChrono.length - 1].local_date}`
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
      rangeStart: dailyStart,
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
      rangeStart: dailyStart,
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
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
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
    const cliItems = claudeUsageItemRows(cliUsageCapture)
    const cliBehaviors = claudeUsageBehaviorRows(cliUsageCapture)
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
        valueState: servedValueState(latestDaily?.anthropic_week_percent_end_value_state),
        note: latestDaily ? `week used at end of day ${latestDaily.local_date} · ${coverageLabel(latestDaily.coverage_state)} · ${dailyCompleteNote}` : NOT_REPORTED,
        help: panelHelp.capTrend ?? '',
        example: false,
        exampleWhy: '',
        hasMini: dailyChrono.length > 0,
        hasNums: false,
        nums: [],
        spec: capTrendSpec,
        onInfo: () => onOpenSource('capTrend'),
        onOpen: () => onOpenModal(capTrendSpec),
      },
      {
        id: 'weeks',
        title: strings.showcase.panels.weeks,
        range: dailyRange,
        status: comparisonBadge(latestComparable),
        value: latestComparable?.anthropic_week_percent_gain != null ? formatPercent(latestComparable.anthropic_week_percent_gain) : NOT_REPORTED,
        valueState: servedValueState(latestComparable?.anthropic_week_percent_gain_value_state),
        note: latestComparable
          ? `gain that day ${latestComparable.local_date} vs ${latestComparable.palimpsest_reference_cap_gain != null ? formatPercent(Number(latestComparable.palimpsest_reference_cap_gain)) : NOT_REPORTED} inferred from tokens · same weekday last week ${formatPercent(latestComparable.prior_anthropic_week_percent_gain)} on ${latestComparable.prior_same_weekday_date ?? NOT_REPORTED}`
          : NOT_REPORTED,
        help: panelHelp.weeks ?? '',
        example: false,
        exampleWhy: '',
        hasMini: dailyChrono.length > 0,
        hasNums: false,
        nums: [],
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
        help: panelHelp.capacity ?? '',
        example: false,
        exampleWhy: '',
        hasMini: weeklyRows.length > 0,
        hasNums: false,
        nums: [],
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
        help: panelHelp.windows ?? '',
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: intervalNums.length > 0,
        nums: intervalNums,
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
        help: panelHelp.cliUsage ?? '',
        example: false,
        exampleWhy: '',
        hasMini: barItems.length > 0 || cliBehaviors.length > 0,
        hasNums: false,
        nums: [],
        spec: cliUsageSpec,
        onInfo: () => onOpenSource('cliUsage'),
        onOpen: () => onOpenModal(cliUsageSpec),
      },
    ]
  }, [dailyRows, dailyEnvelope, weeklyRows, weeklyEnvelope, intervalRows, intervalEnvelope, cliUsageCapture, onOpenSource, onOpenModal])

  return (
    <Page>
      <PageHeader title={strings.screens.quotas.title} description={strings.screens.quotas.description}
        actions={<Button variant="secondary" size="small">Sync now</Button>} />
      <PageSection title="Provider quota buckets" onInfo={() => onOpenSource('providers')}
        meta={<RecessedWell tone="frost" utilityIcon="evidence" tooltip={wellTips.quota_buckets} ariaLabel={`latest reading. ${wellTips.quota_buckets ?? ''}`}>
          <span>latest reading</span>
        </RecessedWell>}>
        <BalancedCardGrid>
          {primaryRows.length === 0 ? (
            <DataCard title="Provider quota buckets" onInfo={() => onOpenSource('providers')}>
              <DataCardEvidenceRow><RecessedWell tone="quiet" utilityIcon="evidence"><span>{NOT_REPORTED}</span></RecessedWell></DataCardEvidenceRow>
            </DataCard>
          ) : (
            primaryRows.map((row, idx) => {
              const sv = severityOf(row)
              const edge = sv.f === UNREAD_FILL ? 'color-mix(in srgb, var(--cortex-threshold-luminous) 25%, transparent)' : sv.f
              const seal = row.state ?? NOT_REPORTED
              const bucket = displayLabel(LABELS, row.bucket_display_name ?? row.bucket_name ?? row.bucket_key)
              return (
                <ProviderQuotaCard
                  key={`${row.provider ?? 'p'}-${row.source ?? 's'}-${row.bucket_key ?? idx}`}
                  title={row.provider ?? NOT_REPORTED}
                  statusLabel={`${seal}${row.is_observation_stale && seal !== 'stale' ? ' · stale' : ''}`}
                  onInfo={() => onOpenSource('providers', { field: 'provider', value: row.provider ?? '' })}
                  onOpen={() => openProviderTable(row)}
                  source={<>{displayLabel(LABELS, row.source)}{row.group_name ? ` · ${row.group_name}` : ''}</>}
                  bucket={bucket}
                  value={formatPercent(row.used_percent)} unit="used" edgeColor={edge} valueState={servedValueState(row.value_state)}
                  meter={<Meter percent={row.used_percent} valueState={servedValueState(row.value_state)} fillColor={sv.f} label={bucket} />}
                  reset={<RecessedWell tone="quiet" utilityIcon="session">
                    <span>{row.resets_at_local ?? NOT_REPORTED} · sampled {formatAgeMinutes(row.observation_age_minutes)}</span>
                  </RecessedWell>}
                  secondary={cappedOthers(row).map(other => {
                    const name = displayLabel(LABELS, other.bucket_display_name ?? other.bucket_name ?? other.bucket_key)
                    const line = `${name} · ${other.state} · ${formatPercent(other.used_percent)} · resets ${other.resets_at_local ?? NOT_REPORTED}`
                    return (
                      <RecessedWell key={`${other.source ?? 's'}-${other.bucket_key ?? 'b'}`} tone="quiet" valueState={servedValueState(other.value_state)} statusIcon="attention" tooltip={rawNameTip(LABELS, other.bucket_display_name ?? other.bucket_name ?? other.bucket_key)} ariaLabel={line}>
                        <span>{line}</span>
                      </RecessedWell>
                    )
                  })}
                />
              )
            })
          )}
        </BalancedCardGrid>
      </PageSection>
      <BalancedCardGrid>
        <BalancedCardGridItem size="wide">
          <DataCard title="Claude live limits" provider="claude" onInfo={() => onOpenSource('live')}>
            <LimitGauges>
              <LimitGauge label="5-hour" percent={liveRow?.five_hour_used_percentage} display={live.five}
                valueState={servedValueState(liveRow?.five_hour_value_state)} notes={[`resets ${live.fiveReset}`, `sampled ${live.age}`]} />
              <LimitGauge label="7-day" percent={liveRow?.seven_day_used_percentage} display={live.seven}
                valueState={servedValueState(liveRow?.seven_day_value_state)} notes={[`resets ${live.sevenReset}`, `sampled ${live.age}`]} />
            </LimitGauges>
          </DataCard>
        </BalancedCardGridItem>
        <BalancedCardGridItem size="wide">
          <DataCard title="Codex live limits" provider="codex" onInfo={() => onOpenSource('codexLive')}>
            <DataCardEvidenceRow>
              <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={wellTips.quota_live}><span>plan {codexLive.plan}</span></RecessedWell>
            </DataCardEvidenceRow>
            <LimitGauges>
              <LimitGauge label="primary" percent={codexLiveRow?.rate_limit_primary_used_percent} display={codexLive.primary}
                valueState={servedValueState(codexLiveRow?.rate_limit_primary_value_state)} notes={[`resets ${codexLive.primaryReset}`, `sampled ${codexLive.age}`]} />
              <LimitGauge label={displayLabel(LABELS, codexWhamRow?.source ?? 'codex_wham_usage')} percent={codexWhamRow?.used_percent} display={formatPercent(codexWhamRow?.used_percent)}
                valueState={servedValueState(codexWhamRow?.value_state)}
                notes={[`resets ${codexWhamRow?.resets_at_local ?? NOT_REPORTED}`, `sampled ${formatAgeMinutes(codexWhamRow?.observation_age_minutes)}`]} />
            </LimitGauges>
          </DataCard>
        </BalancedCardGridItem>
      </BalancedCardGrid>
      <DeckSection
        title={strings.showcase.deck.quotas.title}
        onDeckInfo={() => onOpenSource('deck_quotas')}
        tiles={tiles}
      />
    </Page>
  )
}
