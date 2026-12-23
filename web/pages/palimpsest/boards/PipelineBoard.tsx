import { useMemo, useState } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Page, PageSection } from '@/core/layout/Page'
import { Card } from '@/core/components/Surface'
import { Meter } from '@/core/components/Meter'
import { Button } from '@/core/components/Button'
import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { servedValueState, valueStateInk } from '@/core/components/StateValue'
import { DataCardEvidenceRow, DataCardReadingRow } from '@/core/components/DataCardRows'
import { displayLabel, type LabelMap } from '@/core/format/labels'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ContentState } from '@/core/components/ContentState'
import { ServedTable, type ServedTableColumn, type ServedTableRow } from '@/core/components/ServedTable'
import helpConfig from '../config/help.config.json'
import strings from '../config/page-text.json'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatCount, formatLabel, formatLocalTimestamp, NOT_REPORTED, PAL, ROW_STRIPE, T } from '../format/format'
import { PageHeader } from '@/core/components/PageHeader'
import type {
  AdapterStatusRow,
  AuditBindingRow,
  AuditBindingTotalsRow,
  AuditSubagentRow,
  AuditTitleCoverageRow,
  CaptureEnvelope,
  ChartOrModalSpec,
  CollectorStatusRow,
  EngineCommandRow,
  HealthCapture,
  IngestFailureSummaryRow,
  SweepRow,
  SweepSummaryRow,
  TileItem,
  UsageDailyStateRow,
} from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

interface PipelineAreaProps {
  apiData: Record<string, unknown>
  /** Reads still in flight, keyed like apiData; a section shows a loader until its reads arrive. */
  pending: Readonly<Record<string, boolean | undefined>>
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

interface AuditCard {
  id: string
  title: string
  /** The served reading, or NOT_REPORTED when no captured slice serves this card. */
  reading: string
  /** The well beside the reading. */
  note: string
  /** Served facts under the reading, one well each. */
  facts: Array<{ text: string; tone: 'quiet' | 'ok' | 'warning' }>
  /** Served rows laid out in aligned columns, for a card whose facts share one shape. */
  table?: { columns: readonly ServedTableColumn[]; grid: string; rows: ServedTableRow<never>[] }
  /** Why the card shows no served value, when it has none. */
  missing?: string
  spec: ChartOrModalSpec
}

const LABELS: LabelMap = (strings as unknown as { labels?: LabelMap }).labels ?? {}
const NO_AUDIT_ROUTE = 'Palimpsest does not serve this audit breakdown.'

/** An envelope's rows, or none when the slice was not captured. */
function envelopeRows<R>(envelope: CaptureEnvelope<R> | undefined): R[] {
  return envelope && Array.isArray(envelope.rows) ? envelope.rows : []
}

/** The returned-of-available line for a served envelope. */
function envelopeRange<R>(envelope: CaptureEnvelope<R> | undefined, fallback: string): string {
  return envelope?.returned != null && envelope?.available != null
    ? `${formatCount(envelope.returned)} of ${formatCount(envelope.available)}${envelope.complete === false ? ' · incomplete' : ''}`
    : fallback
}

const servedFlag = (v: boolean | null | undefined, yes: string, no: string) => (v == null ? NOT_REPORTED : v ? yes : no)

const FAILED_STATES: readonly string[] = ['failed', 'failing', 'orphaned']

const OPERATIONS_ROUTES = [
  'collector-status', 'sweeps-summary', 'engine-commands', 'ingest-failures-summary',
  'sweeps-summary-preview', 'engine-commands-preview', 'ingest-failures-summary-preview',
]
const AUDIT_ROUTES = [
  'audit-session-agent-binding', 'audit-session-agent-binding-totals', 'audit-title-coverage', 'audit-subagent-metadata',
]

/** A routine served state reads quiet; only a state that needs a person's eye takes amber or red. */
function stateInk(state: string | null | undefined, routine: string): string {
  if (state == null) return T.steel
  if (state === routine) return T.steelBright
  return FAILED_STATES.includes(state) ? T.crit : T.warn
}

/** The well tone for a served state: the routine word is quiet, failed words are critical, any other word is a warning. */
function stateTone(state: string | null | undefined, routine: string): 'quiet' | 'warning' | 'critical' {
  if (state == null || state === routine) return 'quiet'
  return FAILED_STATES.includes(state) ? 'critical' : 'warning'
}

export function PipelineArea({ apiData, pending, onOpenSource, onOpenModal }: PipelineAreaProps) {
  const [rebuildArmed, setRebuildArmed] = useState(false)
  const [pipeNote, setPipeNote] = useState('')

  const health = apiData.health as HealthCapture | undefined
  const dailyStateEnvelope = apiData['usage-daily-state'] as CaptureEnvelope<UsageDailyStateRow> | undefined
  const dailyState = dailyStateEnvelope?.rows?.[0] ?? null
  const adapterEnvelope = apiData['adapter-status'] as CaptureEnvelope<AdapterStatusRow> | undefined
  const adapterRows = useMemo(
    () => (adapterEnvelope && Array.isArray(adapterEnvelope.rows) ? adapterEnvelope.rows : []),
    [adapterEnvelope],
  )
  const sweepsEnvelope = apiData.sweeps as CaptureEnvelope<SweepRow> | undefined
  const sweepSummaryEnvelope = apiData['sweeps-summary'] as CaptureEnvelope<SweepSummaryRow> | undefined
  const sweepSummaryRows = useMemo(() => envelopeRows(sweepSummaryEnvelope), [sweepSummaryEnvelope])
  const collectorEnvelope = apiData['collector-status'] as CaptureEnvelope<CollectorStatusRow> | undefined
  const collectorRows = useMemo(
    () => (collectorEnvelope && Array.isArray(collectorEnvelope.rows) ? collectorEnvelope.rows : []),
    [collectorEnvelope],
  )
  const commandEnvelope = apiData['engine-commands'] as CaptureEnvelope<EngineCommandRow> | undefined
  const commandRows = useMemo(
    () => (commandEnvelope && Array.isArray(commandEnvelope.rows) ? commandEnvelope.rows : []),
    [commandEnvelope],
  )
  const failureEnvelope = apiData['ingest-failures-summary'] as CaptureEnvelope<IngestFailureSummaryRow> | undefined
  const failureRows = useMemo(() => envelopeRows(failureEnvelope), [failureEnvelope])
  const sweepPreviewEnvelope = apiData['sweeps-summary-preview'] as CaptureEnvelope<SweepSummaryRow> | undefined
  const commandPreviewEnvelope = apiData['engine-commands-preview'] as CaptureEnvelope<EngineCommandRow> | undefined
  const failurePreviewEnvelope = apiData['ingest-failures-summary-preview'] as CaptureEnvelope<IngestFailureSummaryRow> | undefined
  const bindingEnvelope = apiData['audit-session-agent-binding'] as CaptureEnvelope<AuditBindingRow> | undefined
  const bindingTotalsEnvelope = apiData['audit-session-agent-binding-totals'] as CaptureEnvelope<AuditBindingTotalsRow> | undefined
  const titleEnvelope = apiData['audit-title-coverage'] as CaptureEnvelope<AuditTitleCoverageRow> | undefined
  const subagentEnvelope = apiData['audit-subagent-metadata'] as CaptureEnvelope<AuditSubagentRow> | undefined
  const adapterEngine = adapterRows[0]
  // The served lifecycle field places sources in the active and Legacy imports sections.
  const activeAdapterRows = useMemo(() => adapterRows.filter(r => r.lifecycle_state !== 'legacy'), [adapterRows])
  const legacyAdapterRows = useMemo(() => adapterRows.filter(r => r.lifecycle_state === 'legacy'), [adapterRows])
  const titleRowsAll = useMemo(() => envelopeRows(titleEnvelope), [titleEnvelope])
  const titleBySource = useMemo(() => new Map(titleRowsAll.map(r => [r.source ?? '', r])), [titleRowsAll])

  const opsTiles = useMemo<TileItem[]>(() => {
    const collectorSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `collectors:${collectorRows.length}`,
      title: 'Collectors',
      units: 'collectors',
      range: 'latest status',
      help: 'Each collector, its current state, how fresh its data is and how many runs have failed in a row.',
      returned: collectorEnvelope?.returned ?? null,
      available: collectorEnvelope?.available ?? null,
      complete: collectorEnvelope?.complete ?? null,
      grid: 'minmax(150px,1.4fr) 90px 90px 90px 90px 80px',
      cols: [
        { label: 'collector', align: 'left' },
        { label: 'kind', align: 'left' },
        { label: 'state', align: 'left' },
        { label: 'freshness', align: 'left' },
        { label: 'captured', align: 'right' },
        { label: 'failures', align: 'right' },
      ],
      rows: collectorRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: r.collector_state === 'failing' ? `inset 2px 0 0 ${T.crit}` : 'none',
        cells: [
          { t: formatLabel(r.collector), provider: r.collector, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.kind), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.collector_state), color: stateInk(r.collector_state, 'ok'), align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.freshness), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.since_capture_seconds != null ? formatAge(r.since_capture_seconds) : NOT_REPORTED, color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.consecutive_failures), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const sweepsSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `sweeps-summary:${sweepSummaryRows.length}`,
      title: 'Sweeps',
      units: 'sources',
      range: envelopeRange(sweepSummaryEnvelope, 'last 24 hours'),
      help: 'One row per source and sweep type, counted over the last 24 hours.',
      returned: sweepSummaryEnvelope?.returned ?? null,
      available: sweepSummaryEnvelope?.available ?? null,
      complete: sweepSummaryEnvelope?.complete ?? null,
      grid: 'minmax(120px,1.2fr) 80px 95px 80px 80px 80px 80px',
      cols: [
        { label: 'source', align: 'left' },
        { label: 'type', align: 'left' },
        { label: 'last sweep', align: 'left' },
        { label: 'sweeps (24h)', align: 'right' },
        { label: 'failed (24h)', align: 'right' },
        { label: 'stalled now', align: 'right' },
        { label: 'rows added (24h)', align: 'right' },
      ],
      rows: sweepSummaryRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: r.last_sweep_state === 'failed' ? `inset 2px 0 0 ${T.crit}` : 'none',
        cells: [
          { t: formatLabel(r.source), provider: r.source, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.kind), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.last_sweep_state ?? NOT_REPORTED, color: stateInk(r.last_sweep_state, 'completed'), align: 'left', bg: 'transparent', pad: '0' },
          { t: formatCount(r.sweeps_24h), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.failed_24h), color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.stalled_now), color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.rows_inserted_24h), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const commandsSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `commands:${commandRows.length}`,
      title: 'Engine commands',
      units: 'commands',
      range: commandEnvelope?.returned != null && commandEnvelope?.available != null
        ? `${formatCount(commandEnvelope.returned)} of ${formatCount(commandEnvelope.available)}${commandEnvelope.complete === false ? ' · incomplete' : ''}`
        : 'recent',
      help: 'Recent commands sent to the collection engine and how each one ended.',
      returned: commandEnvelope?.returned ?? null,
      available: commandEnvelope?.available ?? null,
      complete: commandEnvelope?.complete ?? null,
      grid: '70px minmax(110px,1fr) minmax(110px,1fr) 90px minmax(140px,1.2fr) minmax(140px,1.2fr) 80px',
      cols: [
        { label: 'id', align: 'right' },
        { label: 'command', align: 'left' },
        { label: 'source', align: 'left' },
        { label: 'state', align: 'left' },
        { label: 'requested', align: 'left' },
        { label: 'finished', align: 'left' },
        { label: 'rows', align: 'right' },
      ],
      rows: commandRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: 'none',
        cells: [
          { t: r.command_id != null ? String(r.command_id) : NOT_REPORTED, color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
          { t: r.command ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.source), provider: r.source, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.command_state ?? NOT_REPORTED, color: stateInk(r.command_state, 'completed'), align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLocalTimestamp(r.requested_at), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLocalTimestamp(r.finished_at), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatCount(r.rows_inserted), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const failuresSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `failures-summary:${failureRows.length}`,
      title: 'Ingest failures',
      units: 'reasons',
      range: envelopeRange(failureEnvelope, 'by source and reason'),
      help: 'One row per source and failure reason. File paths are removed from the reason.',
      returned: failureEnvelope?.returned ?? null,
      available: failureEnvelope?.available ?? null,
      complete: failureEnvelope?.complete ?? null,
      grid: '95px 90px 80px 80px 80px minmax(140px,1fr) minmax(200px,2fr)',
      cols: [
        { label: 'source', align: 'left' },
        { label: 'reason type', align: 'left' },
        { label: 'all failures', align: 'right' },
        { label: 'failures (24h)', align: 'right' },
        { label: 'files affected', align: 'right' },
        { label: 'last failed', align: 'left' },
        { label: 'reason', align: 'left' },
      ],
      rows: failureRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: `inset 2px 0 0 ${valueStateInk[servedValueState(r.failures_24h_value_state) ?? 'missing']}`,
        cells: [
          { t: formatLabel(r.source), provider: r.source, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.reason_kind), color: valueStateInk[servedValueState(r.failures_24h_value_state) ?? 'missing'], align: 'left', bg: 'transparent', pad: '0' },
          { t: formatCount(r.failures_total), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.failures_24h), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.files_affected), color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatLocalTimestamp(r.last_failed_at), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.reason_pattern ?? NOT_REPORTED, color: valueStateInk[servedValueState(r.failures_24h_value_state) ?? 'missing'], align: 'left', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    return [
      {
        id: 'collectors',
        title: 'Collectors',
        range: collectorEnvelope?.returned != null ? `${formatCount(collectorEnvelope.returned)} collectors` : NOT_REPORTED,
        value: collectorEnvelope?.available != null ? formatCount(collectorEnvelope.available) : NOT_REPORTED,
        note: collectorRows[0] ? `latest ${formatLabel(collectorRows[0].collector)} · ${formatLabel(collectorRows[0].collector_state)}` : NOT_REPORTED,
        help: collectorSpec.help,
        hasMini: false,
        hasNums: collectorRows.length > 0,
        numsTotal: collectorEnvelope?.available ?? null,
        nums: collectorRows.map((r, idx) => ({
          label: `${formatLabel(r.collector)} (${formatLabel(r.kind)})`,
          provider: r.collector,
          value: `${formatLabel(r.collector_state)} · ${formatLabel(r.freshness)}`,
          color: stateInk(r.collector_state, 'ok'),
          stripe: PAL[idx % PAL.length],
        })),
        spec: collectorSpec,
        onInfo: () => onOpenSource('collectors'),
        onOpen: () => onOpenModal(collectorSpec),
      },
      {
        id: 'sweeps',
        title: displayLabel(LABELS, 'sweeps-summary'),
        range: sweepsSpec.range ?? NOT_REPORTED,
        value: sweepSummaryEnvelope?.available != null ? formatCount(sweepSummaryEnvelope.available) : NOT_REPORTED,
        note: 'source and kind rows · last 24 hours',
        help: sweepsSpec.help,
        hasMini: false,
        hasNums: envelopeRows(sweepPreviewEnvelope).length > 0,
        numsTotal: sweepPreviewEnvelope?.available ?? null,
        nums: envelopeRows(sweepPreviewEnvelope).map((r, idx) => ({
          label: `${formatLabel(r.source)} · ${formatLabel(r.kind)}`,
          provider: r.source,
          value: `${formatLabel(r.last_sweep_state)} · ${formatCount(r.sweeps_24h)} sweeps 24h`,
          color: stateInk(r.last_sweep_state, 'completed'),
          stripe: PAL[idx % PAL.length],
        })),
        spec: sweepsSpec,
        onInfo: () => onOpenSource('audit'),
        onOpen: () => onOpenModal(sweepsSpec),
      },
      {
        id: 'commands',
        title: 'Engine commands',
        range: commandsSpec.range ?? NOT_REPORTED,
        value: commandEnvelope?.available != null ? formatCount(commandEnvelope.available) : NOT_REPORTED,
        note: commandRows[0] ? `latest ${commandRows[0].command ?? NOT_REPORTED} · ${commandRows[0].command_state ?? NOT_REPORTED}` : 'no queued commands',
        help: commandsSpec.help,
        hasMini: false,
        hasNums: envelopeRows(commandPreviewEnvelope).length > 0,
        numsTotal: commandPreviewEnvelope?.available ?? null,
        nums: envelopeRows(commandPreviewEnvelope).map((r, idx) => ({
          label: `#${r.command_id ?? NOT_REPORTED} ${formatLabel(r.command)} · ${formatLabel(r.source)}`,
          provider: r.source,
          value: `${r.command_state ?? NOT_REPORTED} · finished ${formatLocalTimestamp(r.finished_at)}`,
          color: stateInk(r.command_state, 'completed'),
          stripe: PAL[idx % PAL.length],
        })),
        spec: commandsSpec,
        onInfo: () => onOpenSource('commands'),
        onOpen: () => onOpenModal(commandsSpec),
      },
      {
        id: 'failures',
        title: 'Ingest failures',
        range: failuresSpec.range ?? NOT_REPORTED,
        value: failureEnvelope?.available != null ? formatCount(failureEnvelope.available) : NOT_REPORTED,
        note: failureEnvelope ? 'source and reason rows' : 'failure summary unavailable',
        help: failuresSpec.help,
        hasMini: false,
        hasNums: envelopeRows(failurePreviewEnvelope).length > 0,
        numsTotal: failurePreviewEnvelope?.available ?? null,
        nums: envelopeRows(failurePreviewEnvelope).map((r) => ({
          label: `${formatLabel(r.source)} · ${formatLabel(r.reason_kind)}`,
          provider: r.source,
          value: `last ${formatAge(r.last_failed_age_seconds)} · ${formatCount(r.failures_24h)} in 24h · ${formatCount(r.failures_total)} total`,
          color: valueStateInk[servedValueState(r.failures_24h_value_state) ?? 'missing'],
          stripe: valueStateInk[servedValueState(r.failures_24h_value_state) ?? 'missing'],
        })),
        spec: failuresSpec,
        onInfo: () => onOpenSource('failures'),
        onOpen: () => onOpenModal(failuresSpec),
      },
    ]
  }, [collectorRows, collectorEnvelope, sweepSummaryRows, sweepSummaryEnvelope, sweepPreviewEnvelope, commandRows, commandEnvelope, commandPreviewEnvelope, failureRows, failureEnvelope, failurePreviewEnvelope, onOpenSource, onOpenModal])

  const auditCards = useMemo<AuditCard[]>(() => {
    const bindingRows = envelopeRows(bindingEnvelope)
    const bindingTotals = envelopeRows(bindingTotalsEnvelope)[0]
    const titleRows = envelopeRows(titleEnvelope)
    const subagent = envelopeRows(subagentEnvelope)[0]
    const left = (t: string | null | undefined, color: string = T.text) => ({ t: t ?? NOT_REPORTED, color, align: 'left' as const, bg: 'transparent', pad: '0' })
    const right = (v: number | null | undefined, color: string = T.text) => ({ t: formatCount(v), color, align: 'right' as const, bg: 'transparent', pad: '0' })

    const bindingSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `audit-binding:${bindingRows.length}`,
      title: 'Session-to-agent binding',
      units: 'sessions',
      range: envelopeRange(bindingEnvelope, NOT_REPORTED),
      help: 'How many sessions are linked to an agent, by provider, link state and link method.',
      returned: bindingEnvelope?.returned ?? null,
      available: bindingEnvelope?.available ?? null,
      complete: bindingEnvelope?.complete ?? null,
      grid: '90px 100px minmax(160px,1.6fr) 80px 90px',
      cols: [
        { label: 'provider', align: 'left' },
        { label: 'link state', align: 'left' },
        { label: 'link method', align: 'left' },
        { label: 'sessions', align: 'right' },
        { label: 'sessions that disagree', align: 'right' },
      ],
      rows: bindingRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: r.is_linked === false ? `inset 2px 0 0 ${T.warn}` : 'none',
        cells: [
          { ...left(r.provider), provider: r.provider ?? undefined },
          left(r.binding_state, r.is_linked ? T.ok : T.warn),
          left(formatLabel(r.binding_method), T.steelBright),
          right(r.sessions),
          right(r.sessions_with_disagreement, T.steelBright),
        ],
      })),
    }

    const titleSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `audit-titles:${titleRows.length}`,
      title: 'Title coverage',
      units: 'conversations',
      range: envelopeRange(titleEnvelope, NOT_REPORTED),
      help: 'How many conversations have titles, for each source.',
      returned: titleEnvelope?.returned ?? null,
      available: titleEnvelope?.available ?? null,
      complete: titleEnvelope?.complete ?? null,
      grid: 'minmax(120px,1.2fr) 110px 90px 90px 90px 80px',
      cols: [
        { label: 'source', align: 'left' },
        { label: 'supplies titles', align: 'left' },
        { label: 'conversations', align: 'right' },
        { label: 'titled', align: 'right' },
        { label: 'untitled', align: 'right' },
        { label: 'titled share', align: 'right' },
      ],
      rows: titleRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : ROW_STRIPE,
        stripe: r.source_supplies_titles === false ? `inset 2px 0 0 ${T.warn}` : 'none',
        cells: [
          { ...left(formatLabel(r.source)), provider: r.source ?? undefined },
          left(servedFlag(r.source_supplies_titles, 'supplies titles', 'no titles'), r.source_supplies_titles ? T.ok : T.warn),
          right(r.conversations),
          right(r.titled_conversations),
          right(r.untitled_conversations, T.steelBright),
          { t: r.titled_share ?? NOT_REPORTED, color: T.steelBright, align: 'right' as const, bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const subagentSpec: ChartOrModalSpec = {
      kind: 'fields',
      sig: 'audit-subagent',
      title: 'Subagent metadata',
      units: 'sessions',
      range: subagent?.newest_sampled_at ? `sampled ${formatLocalTimestamp(subagent.newest_sampled_at)}` : NOT_REPORTED,
      help: 'Subagent sessions and how many of them have a name.',
      fields: [
        { label: 'Sessions checked', value: formatCount(subagent?.cohort_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Subagent sessions', value: formatCount(subagent?.subagent_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Named', value: formatCount(subagent?.named_subagent_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Unnamed', value: formatCount(subagent?.unnamed_subagent_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Not subagents', value: formatCount(subagent?.excluded_non_subagent_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Not classified', value: formatCount(subagent?.unclassified_sessions), color: 'var(--cortex-text-primary)' },
        { label: 'Classification complete', value: servedFlag(subagent?.is_classification_complete, 'yes', 'no'), color: 'var(--cortex-text-primary)' },
        { label: 'Subagents not covered', value: formatCount(subagent?.uncovered_subagent_sessions), color: 'var(--cortex-text-primary)' },
      ],
      action: {
        label: 'Backfill subagent names',
        confirm: 'This action is unavailable and will not be sent.',
        done: 'Backfill subagent names was not sent.',
        unavailable: true,
      },
    }

    const freshSpec: ChartOrModalSpec = {
      kind: 'fields',
      sig: 'audit-fresh',
      title: 'Index freshness · issue queue',
      units: 'conversations',
      range: NOT_REPORTED,
      help: 'This check is not available yet.',
      fields: [{ label: 'Index freshness', value: NOT_REPORTED, color: T.steelBright }],
      action: {
        label: 'Reindex older sessions',
        confirm: 'This action is unavailable and will not be sent.',
        done: 'Reindex older sessions was not sent.',
        unavailable: true,
      },
    }

    return [
      {
        id: 'attr',
        title: 'Session-to-agent binding',
        reading: bindingTotals ? `${formatCount(bindingTotals.linked_sessions)} of ${formatCount(bindingTotals.sessions_total)}` : NOT_REPORTED,
        note: bindingTotals ? `sessions linked · share ${bindingTotals.linked_share ?? NOT_REPORTED}` : 'binding totals unavailable',
        facts: bindingTotals
          ? [
              { text: `${formatCount(bindingTotals.unresolved_sessions)} unresolved`, tone: 'warning' as const },
              { text: `${formatCount(bindingTotals.bound_sessions)} bound · ${formatCount(bindingTotals.reconstructed_sessions)} reconstructed`, tone: 'quiet' as const },
              { text: `${formatCount(bindingTotals.sessions_with_disagreement)} with disagreement`, tone: 'quiet' as const },
            ]
          : [],
        missing: bindingTotals ? undefined : NO_AUDIT_ROUTE,
        spec: bindingSpec,
      },
      {
        id: 'titles',
        title: 'Title coverage',
        reading: titleEnvelope?.available != null ? formatCount(titleEnvelope.available) : NOT_REPORTED,
        note: titleEnvelope ? 'corpus sources · retired ones under Legacy imports' : 'title coverage unavailable',
        // Every served source, so sources with no titles are flagged too. Counts are api.audit_title_coverage's own; Archive fallback names never enter them.
        // A source that serves no titles is a capability gap, not a count: it reads as muted text where the count would be.
        facts: [],
        table: {
          columns: [{ label: displayLabel(LABELS, 'source') }, { label: displayLabel(LABELS, 'untitled_conversations'), align: 'right' }, { label: displayLabel(LABELS, 'conversations'), align: 'right' }],
          grid: 'minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 0.8fr)',
          rows: titleRows.filter(r => r.lifecycle_state !== 'legacy').map(r => ({
            cells: [
              { t: formatLabel(r.source), provider: r.source, align: 'left' as const, bg: 'transparent', pad: '0' },
              r.source_supplies_titles === false
                ? { t: 'titles not served', color: T.steel, align: 'right' as const, bg: 'transparent', pad: '0', tip: 'This source does not supply titles, so there is no untitled count.' }
                : { t: formatCount(r.untitled_conversations), color: T.text, align: 'right' as const, bg: 'transparent', pad: '0' },
              { t: formatCount(r.conversations), color: T.steelBright, align: 'right' as const, bg: 'transparent', pad: '0' },
            ],
          })),
        },
        missing: titleEnvelope ? undefined : NO_AUDIT_ROUTE,
        spec: titleSpec,
      },
      {
        id: 'subagent',
        title: 'Subagent metadata',
        reading: subagent ? formatCount(subagent.subagent_sessions) : NOT_REPORTED,
        note: subagent ? `subagent sessions of ${formatCount(subagent.cohort_sessions)} sampled` : 'subagent audit unavailable',
        facts: subagent
          ? [
              { text: `${formatCount(subagent.unclassified_sessions)} unclassified`, tone: 'warning' as const },
              { text: `classification ${servedFlag(subagent.is_classification_complete, 'complete', 'incomplete')}`, tone: subagent.is_classification_complete ? 'ok' as const : 'warning' as const },
              { text: `${formatCount(subagent.uncovered_subagent_sessions)} outside the sample`, tone: 'quiet' as const },
            ]
          : [],
        missing: subagent ? undefined : NO_AUDIT_ROUTE,
        spec: subagentSpec,
      },
      {
        id: 'fresh',
        title: 'Index freshness',
        reading: NOT_REPORTED,
        note: 'audit view unavailable',
        facts: [],
        missing: NO_AUDIT_ROUTE,
        spec: freshSpec,
      },
    ]
  }, [bindingEnvelope, bindingTotalsEnvelope, titleEnvelope, subagentEnvelope])

  const counts = [
    {
      id: 'count_conversations',
      loading: Boolean(pending.health),
      label: 'tracked files',
      value: health?.open_generations != null ? formatCount(health.open_generations) : NOT_REPORTED,
      note: 'files being followed now',
    },
    {
      id: 'count_message_blocks',
      loading: Boolean(pending['usage-daily-state']),
      label: displayLabel(LABELS, 'usage_rows'),
      value: dailyState?.usage_rows != null ? formatCount(dailyState.usage_rows) : NOT_REPORTED,
      note: dailyState?.store_state ?? NOT_REPORTED,
    },
    {
      id: 'count_usage_events',
      loading: Boolean(pending['adapter-status']),
      label: 'sources',
      value: adapterEnvelope?.available != null ? formatCount(adapterEnvelope.available) : NOT_REPORTED,
      note: adapterEngine?.engine_state ? `engine ${adapterEngine.engine_state}` : NOT_REPORTED,
    },
    {
      id: 'count_usage_snapshots',
      loading: Boolean(pending.sweeps),
      label: displayLabel(LABELS, 'sweeps'),
      value: sweepsEnvelope?.available != null ? formatCount(sweepsEnvelope.available) : NOT_REPORTED,
      note: 'every sweep run on record',
    },
  ]

  const adapterLine = adapterEnvelope && !adapterEnvelope.error
    ? `${adapterEnvelope.returned ?? NOT_REPORTED} sources · engine ${adapterEngine?.engine_state ?? NOT_REPORTED} · run ${adapterEngine?.engine_run_id ?? NOT_REPORTED}`
    : pending['adapter-status'] ? 'loading sources' : 'source data not reported'

  const openAdapterDetail = (r: AdapterStatusRow) => {
    onOpenModal({
      kind: 'fields',
      sig: `ad:${r.source}`,
      title: formatLabel(r.source),
      units: r.kind,
      range: r.roots && r.roots.length > 0 ? r.roots.join(' · ') : 'read from captured documents',
      help: 'How this source is being read, and whether its last error is resolved or still failing.',
      fields: [
        { label: 'state', value: r.adapter_state ?? NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'freshness', value: r.freshness ?? NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'done', value: r.percent_done != null ? `${r.percent_done}%` : NOT_REPORTED, color: valueStateInk[r.percent_done == null ? 'missing' : servedValueState(r.value_state) ?? 'info'] },
        { label: 'files', value: `${r.files_done ?? NOT_REPORTED} of ${r.files_discovered ?? NOT_REPORTED}`, color: 'var(--cortex-text-primary)' },
        { label: 'indexed lines', value: r.indexed_lines == null ? NOT_REPORTED : formatCount(r.indexed_lines), color: 'var(--cortex-text-primary)' },
        { label: 'changes, 24h', value: r.changes_24h != null ? String(r.changes_24h) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'new keys', value: r.new_keys != null ? String(r.new_keys) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'missing keys', value: r.missing_keys != null ? String(r.missing_keys) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'failures since success', value: r.failures_since_success != null ? String(r.failures_since_success) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'last error state', value: r.last_error_state ? formatLabel(r.last_error_state) : 'none', color: valueStateInk[servedValueState(r.last_error_value_state) ?? (r.last_error_state ? 'missing' : 'info')] },
        { label: 'last error', value: r.last_error || 'none', color: 'var(--cortex-text-primary)' },
        { label: 'last failure', value: r.last_failure_at ? formatLocalTimestamp(r.last_failure_at) : 'none', color: 'var(--cortex-text-primary)' },
        { label: 'reading now', value: r.current_file_path || 'nothing', color: 'var(--cortex-text-primary)' },
      ],
    })
  }

  return (
    <Page>
      <PageHeader title={strings.screens.pipeline.title} description={strings.screens.pipeline.description} />
      <Card
        aria-label="Collection engine"
        title="Collection engine"
        actions={<>
          <Button variant="primary" size="small"
            onClick={() => { setPipeNote('Index pass was not sent.'); setRebuildArmed(false) }}>
            Trigger index pass
          </Button>
          <Button variant="consequential" size="small"
            onClick={() => {
              if (rebuildArmed) {
                setRebuildArmed(false)
                setPipeNote('Full rebuild was not sent.')
              } else {
                setRebuildArmed(true)
                setPipeNote('')
              }
            }}>
            {rebuildArmed ? 'Confirm full rebuild' : 'Full rebuild'}
          </Button>
        </>}
      >
        <DataCardEvidenceRow>
          {pending.health ? <ContentState status="loading" /> : <>
            <RecessedWell tone={health?.engine_state === 'running' ? 'ok' : 'quiet'} statusIcon={health?.engine_state === 'running' ? 'working' : 'idle'}>
              <span>{health?.engine_state ?? NOT_REPORTED}</span>
            </RecessedWell>
            <RecessedWell tone="quiet" utilityIcon="session">
              <span>run {health?.engine_run_id ?? NOT_REPORTED} · updated {formatLocalTimestamp(health?.last_tick_at)} · mode {health?.engine_mode ?? NOT_REPORTED} · processing {health?.adapters_processing ?? NOT_REPORTED}</span>
            </RecessedWell>
          </>}
          {rebuildArmed && (
            <RecessedWell tone="critical" statusIcon="attention" role="alert">
              <span>Rebuilds all stored data from the source files. Click again to start.</span>
            </RecessedWell>
          )}
          {pipeNote && (
            <RecessedWell tone="warning" statusIcon="attention" role="status">
              <span>{pipeNote}</span>
            </RecessedWell>
          )}
        </DataCardEvidenceRow>
      </Card>

      <BalancedCardGrid>
        {counts.map(c => (
          <BalancedCardGridItem key={c.id} size="compact">
            <DataCard title={c.label} onInfo={() => onOpenSource(c.id)}>
              {c.loading ? <ContentState status="loading" /> : (
                <DataCardReadingRow>
                  <DataCardReading>{c.value}</DataCardReading>
                  <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={wellTips.kpi_caption}>
                    <span>{c.note}</span>
                  </RecessedWell>
                </DataCardReadingRow>
              )}
            </DataCard>
          </BalancedCardGridItem>
        ))}
      </BalancedCardGrid>

      <PageSection
        title={strings.showcase.sections.adapters}
        onInfo={() => onOpenSource('adapters')}
        meta={<>
          <RecessedWell tone="frost" utilityIcon="evidence"><span>{adapterLine}</span></RecessedWell>
          <RecessedWell tone="quiet"><span>tails · files read as they grow</span></RecessedWell>
          <RecessedWell tone="quiet"><span>documents · whole files, captured when their content changes</span></RecessedWell>
        </>}
      >
        <BalancedCardGrid>
          {activeAdapterRows.map(r => {
            const pctText = r.percent_done != null ? `${r.percent_done}%` : NOT_REPORTED
            const filesText = r.files_done != null && r.files_discovered != null
              ? `${formatCount(r.files_done)} / ${formatCount(r.files_discovered)} files`
              : NOT_REPORTED
            return (
              <BalancedCardGridItem key={r.source}>
                <DataCard
                  title={formatLabel(r.source)}
                  provider={r.source}
                  onInfo={() => onOpenSource('adapterTile', { field: 'source', value: r.source })}
                  onOpen={() => openAdapterDetail(r)}
                >
                  <DataCardEvidenceRow>
                    <RecessedWell valueState={servedValueState(r.freshness_value_state)} tone={stateTone(r.freshness, 'current')}>
                      {r.freshness ?? null}
                    </RecessedWell>
                    <RecessedWell tone="quiet"><span>{formatLabel(r.kind)}</span></RecessedWell>
                    <RecessedWell tone={r.adapter_state === 'processing' ? 'violet' : stateTone(r.adapter_state, 'idle')}>
                      <span>{r.adapter_state ?? NOT_REPORTED}</span>
                    </RecessedWell>
                    {r.last_error_state && (
                      <RecessedWell valueState={servedValueState(r.last_error_value_state)}
                        tooltip={`${formatLabel(r.last_error_state)} · last error at ${formatLocalTimestamp(r.last_failure_at)}${r.last_error ? `: ${r.last_error}` : ''}`}>
                        {`${formatLabel(r.last_error_state)} · last error ${formatAge(r.last_failure_age_seconds)}`}
                      </RecessedWell>
                    )}
                  </DataCardEvidenceRow>
                  <DataCardReadingRow>
                    <DataCardReading valueState={servedValueState(r.value_state)}>{pctText}</DataCardReading>
                    <RecessedWell tone="quiet" utilityIcon="coverage"><span>{filesText}</span></RecessedWell>
                  </DataCardReadingRow>
                  <Meter percent={r.percent_done} valueState={servedValueState(r.value_state)} label={`${formatLabel(r.source)} sweep progress`} />
                </DataCard>
              </BalancedCardGridItem>
            )
          })}
        </BalancedCardGrid>
      </PageSection>

      <PageSection
        title={strings.showcase.sections.legacy}
        onInfo={() => onOpenSource('legacy')}
        meta={<RecessedWell tone="quiet" utilityIcon="evidence"><span>retired one-time sources · scheduled ingest off · records stay searchable in Archive</span></RecessedWell>}
      >
        <BalancedCardGrid>
          {legacyAdapterRows.map(r => {
            const titles = titleBySource.get(r.source)
            const titleNote = !titles
              ? 'title coverage not reported'
              : titles.source_supplies_titles === false
                ? `${formatCount(titles.conversations)} conversations · source supplies no titles`
                : `titled of ${formatCount(titles.conversations)} conversations`
            return (
              <BalancedCardGridItem key={r.source}>
                <DataCard
                  title={formatLabel(r.source)}
                  provider={r.source}
                  onInfo={() => onOpenSource('legacy', { field: 'source', value: r.source })}
                  onOpen={() => openAdapterDetail(r)}
                >
                  <DataCardEvidenceRow>
                    <RecessedWell tone="quiet" statusIcon="idle"><span>{displayLabel(LABELS, r.lifecycle_state ?? NOT_REPORTED)}</span></RecessedWell>
                    <RecessedWell tone="quiet"><span>{formatLabel(r.kind)}</span></RecessedWell>
                    <RecessedWell tone="quiet" utilityIcon="dateRange"><span>last ingest {formatLocalTimestamp(r.last_ingest_at)}</span></RecessedWell>
                  </DataCardEvidenceRow>
                  <DataCardReadingRow>
                    <DataCardReading valueState={servedValueState(titles?.titled_share_value_state)}>
                      {titles?.source_supplies_titles === false ? 'no titles' : formatCount(titles?.titled_conversations)}
                    </DataCardReading>
                    <RecessedWell tone="quiet" utilityIcon="coverage"><span>{titleNote}</span></RecessedWell>
                  </DataCardReadingRow>
                </DataCard>
              </BalancedCardGridItem>
            )
          })}
          <BalancedCardGridItem key="run-import">
            <DataCard title="Run import" onInfo={() => onOpenSource('runImport')}>
              <RecessedWell tone="quiet" valueState="missing"><span>On-demand import status is unavailable</span></RecessedWell>
              <DataCardEvidenceRow>
                <Button variant="primary" size="small" disabled title="Imports start in Palimpsest.">
                  Run import
                </Button>
                <RecessedWell tone="quiet" statusIcon="idle"><span>Imports start in Palimpsest</span></RecessedWell>
              </DataCardEvidenceRow>
            </DataCard>
          </BalancedCardGridItem>
        </BalancedCardGrid>
      </PageSection>

      {OPERATIONS_ROUTES.some(r => pending[r]) ? (
        <PageSection title="Operations evidence" onInfo={() => onOpenSource('deck_pipeline')}>
          <ContentState status="loading" />
        </PageSection>
      ) : (
        <DeckSection
          title="Operations evidence"
          onDeckInfo={() => onOpenSource('deck_pipeline')}
          tiles={opsTiles}
        />
      )}

      <PageSection title={strings.showcase.sections.audit} onInfo={() => onOpenSource('audit')}>
        {AUDIT_ROUTES.some(r => pending[r]) ? <ContentState status="loading" /> : <BalancedCardGrid>
          {auditCards.map(card => (
            <BalancedCardGridItem key={card.id}>
              <DataCard
                title={card.title}
                onInfo={() => onOpenSource(`audit_${card.id}`)}
                onOpen={() => onOpenModal(card.spec)}
              >
                <DataCardReadingRow>
                  <DataCardReading>{card.reading}</DataCardReading>
                  <RecessedWell tone="quiet" utilityIcon="evidence"><span>{card.note}</span></RecessedWell>
                </DataCardReadingRow>
                {card.table && card.table.rows.length > 0 && (
                  <ServedTable label={card.title} columns={card.table.columns} grid={card.table.grid}
                    rows={card.table.rows} rowKey={i => `${card.id}-${i}`} />
                )}
                {card.facts.length > 0 && (
                  <DataCardEvidenceRow>
                    {card.facts.map(f => (
                      <RecessedWell key={f.text} tone={f.tone}><span>{f.text}</span></RecessedWell>
                    ))}
                  </DataCardEvidenceRow>
                )}
              </DataCard>
            </BalancedCardGridItem>
          ))}
        </BalancedCardGrid>}
      </PageSection>
    </Page>
  )
}
