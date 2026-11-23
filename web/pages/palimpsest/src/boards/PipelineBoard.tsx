import { useMemo, useState } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import helpConfig from '../../config/help.config.json'
import strings from '../../config/strings.json'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatCount, formatLabel, NOT_REPORTED, PAL, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type {
  AdapterStatusRow,
  CaptureEnvelope,
  ChartOrModalSpec,
  CollectorStatusRow,
  EngineCommandRow,
  HealthCapture,
  IngestFailureRow,
  SweepRow,
  TileItem,
  UsageDailyStateRow,
} from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

interface PipelineAreaProps {
  apiData: Record<string, unknown>
  showHarness: boolean
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

const AUDIT_CARDS = [
  { id: 'attr', title: 'Project attribution', color: T.ok, action: 'Recompute all attribution' },
  { id: 'titles', title: 'Title quality', color: T.warn, action: 'Recompute command titles' },
  { id: 'subagent', title: 'Subagent metadata', color: T.warn, action: 'Backfill subagent names' },
  { id: 'fresh', title: 'Index freshness', color: T.steelBright, action: 'Reindex older sessions' },
] as const

export function PipelineArea({ apiData, showHarness, onOpenSource, onOpenModal }: PipelineAreaProps) {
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
  const sweepRows = useMemo(
    () => (sweepsEnvelope && Array.isArray(sweepsEnvelope.rows) ? sweepsEnvelope.rows : []),
    [sweepsEnvelope],
  )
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
  const failureEnvelope = apiData['ingest-failures'] as CaptureEnvelope<IngestFailureRow> | undefined
  const failureRows = useMemo(
    () => (failureEnvelope && Array.isArray(failureEnvelope.rows) ? failureEnvelope.rows : []),
    [failureEnvelope],
  )
  const adapterEngine = adapterRows[0]

  const opsTiles = useMemo<TileItem[]>(() => {
    const collectorSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `collectors:${collectorRows.length}`,
      title: 'Collectors',
      units: 'collectors',
      range: 'latest status',
      help: 'Served rows from api.collector_status (operations.json: collector-status).',
      harness: '+ ledger-table',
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
        bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
        stripe: r.collector_state === 'failing' ? `inset 2px 0 0 ${T.crit}` : 'none',
        cells: [
          { t: r.collector, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatLabel(r.kind), color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.collector_state ?? NOT_REPORTED, color: r.collector_state === 'ok' ? T.ok : T.warn, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.freshness ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.since_capture_seconds != null ? formatAge(r.since_capture_seconds) : NOT_REPORTED, color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.consecutive_failures), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const sweepsSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `sweeps:${sweepRows.length}`,
      title: 'Sweeps',
      units: 'sweeps',
      range: sweepsEnvelope?.returned != null && sweepsEnvelope?.available != null
        ? `${formatCount(sweepsEnvelope.returned)} of ${formatCount(sweepsEnvelope.available)}${sweepsEnvelope.complete === false ? ' · incomplete' : ''}`
        : 'recent',
      help: 'Served rows from api.sweeps (operations.json: sweeps).',
      harness: '+ ledger-table',
      returned: sweepsEnvelope?.returned ?? null,
      available: sweepsEnvelope?.available ?? null,
      complete: sweepsEnvelope?.complete ?? null,
      grid: 'minmax(120px,1.2fr) 95px 90px 80px 80px 80px',
      cols: [
        { label: 'source', align: 'left' },
        { label: 'trigger', align: 'left' },
        { label: 'state', align: 'left' },
        { label: 'files', align: 'right' },
        { label: 'rows', align: 'right' },
        { label: 'failed', align: 'right' },
      ],
      rows: sweepRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
        stripe: r.sweep_state === 'failed' ? `inset 2px 0 0 ${T.crit}` : 'none',
        cells: [
          { t: r.source ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.trigger ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.sweep_state ?? NOT_REPORTED, color: r.sweep_state === 'completed' ? T.ok : T.warn, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatCount(r.files_done), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.rows_inserted), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
          { t: formatCount(r.files_failed), color: T.steelBright, align: 'right', bg: 'transparent', pad: '0' },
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
      help: 'Served rows from api.engine_commands (operations.json: engine-commands).',
      harness: '+ ledger-table',
      returned: commandEnvelope?.returned ?? null,
      available: commandEnvelope?.available ?? null,
      complete: commandEnvelope?.complete ?? null,
      grid: 'minmax(110px,1fr) minmax(110px,1fr) 90px minmax(140px,1.2fr) 80px',
      cols: [
        { label: 'command', align: 'left' },
        { label: 'source', align: 'left' },
        { label: 'state', align: 'left' },
        { label: 'requested_at', align: 'left' },
        { label: 'rows', align: 'right' },
      ],
      rows: commandRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
        stripe: 'none',
        cells: [
          { t: r.command ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.source ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.command_state ?? NOT_REPORTED, color: r.command_state === 'completed' ? T.ok : T.warn, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.requested_at ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: formatCount(r.rows_inserted), color: T.text, align: 'right', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    const failuresSpec: ChartOrModalSpec = {
      kind: 'table',
      sig: `failures:${failureRows.length}`,
      title: 'Ingest failures',
      units: 'failures',
      range: failureEnvelope?.returned != null && failureEnvelope?.available != null
        ? `${formatCount(failureEnvelope.returned)} of ${formatCount(failureEnvelope.available)}${failureEnvelope.complete === false ? ' · incomplete' : ''}`
        : 'recent',
      help: 'Served rows from api.ingest_failures (operations.json: ingest-failures).',
      harness: '+ ledger-table',
      returned: failureEnvelope?.returned ?? null,
      available: failureEnvelope?.available ?? null,
      complete: failureEnvelope?.complete ?? null,
      grid: '95px minmax(140px,1fr) minmax(200px,2fr)',
      cols: [
        { label: 'source', align: 'left' },
        { label: 'failed_at', align: 'left' },
        { label: 'reason', align: 'left' },
      ],
      rows: failureRows.map((r, idx) => ({
        bg: idx % 2 ? 'transparent' : 'rgba(31,31,43,0.35)',
        stripe: `inset 2px 0 0 ${T.warn}`,
        cells: [
          { t: r.source ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.failed_at ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
          { t: r.reason ?? NOT_REPORTED, color: T.warn, align: 'left', bg: 'transparent', pad: '0' },
        ],
      })),
    }

    return [
      {
        id: 'collectors',
        title: 'Collectors',
        range: collectorEnvelope?.returned != null ? `${formatCount(collectorEnvelope.returned)} collectors` : NOT_REPORTED,
        value: collectorEnvelope?.available != null ? formatCount(collectorEnvelope.available) : NOT_REPORTED,
        note: collectorRows[0] ? `latest ${collectorRows[0].collector} · ${collectorRows[0].collector_state ?? NOT_REPORTED}` : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: collectorSpec.help,
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: collectorRows.length > 0,
        nums: collectorRows.slice(0, 4).map((r, idx) => ({
          label: `${r.collector} (${formatLabel(r.kind)})`,
          value: `${r.collector_state ?? NOT_REPORTED} · ${r.freshness ?? NOT_REPORTED}`,
          color: r.collector_state === 'ok' ? T.ok : T.warn,
          stripe: PAL[idx % PAL.length],
        })),
        harness: '+ ledger-table (new harness)',
        harnessColor: '#C4A8FF',
        spec: collectorSpec,
        onInfo: () => onOpenSource('collectors'),
        onOpen: () => onOpenModal(collectorSpec),
      },
      {
        id: 'sweeps',
        title: 'Sweeps',
        range: sweepsSpec.range ?? NOT_REPORTED,
        value: sweepsEnvelope?.available != null ? formatCount(sweepsEnvelope.available) : NOT_REPORTED,
        note: sweepRows[0] ? `latest ${sweepRows[0].source ?? NOT_REPORTED} · ${sweepRows[0].sweep_state ?? NOT_REPORTED}` : NOT_REPORTED,
        valueColor: '#ECE6FF',
        help: sweepsSpec.help,
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: sweepRows.length > 0,
        nums: sweepRows.slice(0, 4).map((r, idx) => ({
          label: `${r.source ?? NOT_REPORTED} · ${r.trigger ?? NOT_REPORTED}`,
          value: `${r.sweep_state ?? NOT_REPORTED} · ${formatCount(r.rows_inserted)} rows`,
          color: r.sweep_state === 'completed' ? T.ok : T.warn,
          stripe: PAL[idx % PAL.length],
        })),
        harness: '+ ledger-table (new harness)',
        harnessColor: '#C4A8FF',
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
        valueColor: '#ECE6FF',
        help: commandsSpec.help,
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: commandRows.length > 0,
        nums: commandRows.slice(0, 4).map((r, idx) => ({
          label: `${r.command ?? NOT_REPORTED} · ${r.source ?? NOT_REPORTED}`,
          value: r.command_state ?? NOT_REPORTED,
          color: r.command_state === 'completed' ? T.ok : T.warn,
          stripe: PAL[idx % PAL.length],
        })),
        harness: '+ ledger-table (new harness)',
        harnessColor: '#C4A8FF',
        spec: commandsSpec,
        onInfo: () => onOpenSource('commands'),
        onOpen: () => onOpenModal(commandsSpec),
      },
      {
        id: 'failures',
        title: 'Ingest failures',
        range: failuresSpec.range ?? NOT_REPORTED,
        value: failureEnvelope?.available != null ? formatCount(failureEnvelope.available) : NOT_REPORTED,
        note: failureRows[0] ? `latest ${failureRows[0].source ?? NOT_REPORTED} · ${failureRows[0].failed_at ?? NOT_REPORTED}` : 'no failures recorded',
        valueColor: '#ECE6FF',
        help: failuresSpec.help,
        example: false,
        exampleWhy: '',
        hasMini: false,
        hasNums: failureRows.length > 0,
        nums: failureRows.slice(0, 4).map((r) => ({
          label: `${r.source ?? NOT_REPORTED} · ${r.failed_at ?? NOT_REPORTED}`,
          value: r.reason ?? NOT_REPORTED,
          color: T.warn,
          stripe: T.warn,
        })),
        harness: '+ ledger-table (new harness)',
        harnessColor: '#C4A8FF',
        spec: failuresSpec,
        onInfo: () => onOpenSource('failures'),
        onOpen: () => onOpenModal(failuresSpec),
      },
    ]
  }, [collectorRows, collectorEnvelope, sweepRows, sweepsEnvelope, commandRows, commandEnvelope, failureRows, failureEnvelope, onOpenSource, onOpenModal])

  const counts = [
    {
      id: 'count_conversations',
      label: 'open generations',
      value: health?.open_generations != null ? formatCount(health.open_generations) : NOT_REPORTED,
      note: health?.database ?? NOT_REPORTED,
    },
    {
      id: 'count_message_blocks',
      label: 'usage rows',
      value: dailyState?.usage_rows != null ? formatCount(dailyState.usage_rows) : NOT_REPORTED,
      note: dailyState?.store_state ?? NOT_REPORTED,
    },
    {
      id: 'count_usage_events',
      label: 'adapters',
      value: adapterEnvelope?.available != null ? formatCount(adapterEnvelope.available) : NOT_REPORTED,
      note: adapterEngine?.engine_state ? `engine ${adapterEngine.engine_state}` : NOT_REPORTED,
    },
    {
      id: 'count_usage_snapshots',
      label: 'sweeps',
      value: sweepsEnvelope?.available != null ? formatCount(sweepsEnvelope.available) : NOT_REPORTED,
      note: 'recorded sweeps',
    },
  ]

  const adapterLine = adapterEnvelope && !adapterEnvelope.error
    ? `${adapterEnvelope.returned ?? NOT_REPORTED} adapters · engine ${adapterEngine?.engine_state ?? NOT_REPORTED} · run ${adapterEngine?.engine_run_id ?? NOT_REPORTED}`
    : 'adapter data not reported'

  const openAdapterDetail = (r: AdapterStatusRow) => {
    onOpenModal({
      kind: 'fields',
      sig: `ad:${r.source}`,
      title: r.source,
      units: r.kind,
      range: r.roots && r.roots.length > 0 ? r.roots.join(' · ') : 'read from captured documents',
      harness: 'row-detail-drill',
      help: 'From GET /api/adapter/status. A last error with no failures since the last success is history, not a current fault.',
      fields: [
        { label: 'state', value: r.adapter_state ?? NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'freshness', value: r.freshness ?? NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'done', value: r.percent_done != null ? `${r.percent_done}%` : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'files', value: `${r.files_done ?? NOT_REPORTED} of ${r.files_discovered ?? NOT_REPORTED}`, color: 'var(--cortex-text-primary)' },
        { label: 'indexed lines', value: r.indexed_lines == null ? NOT_REPORTED : formatCount(r.indexed_lines), color: 'var(--cortex-text-primary)' },
        { label: 'changes, 24h', value: r.changes_24h != null ? String(r.changes_24h) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'new keys', value: r.new_keys != null ? String(r.new_keys) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'missing keys', value: r.missing_keys != null ? String(r.missing_keys) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'failures since success', value: r.failures_since_success != null ? String(r.failures_since_success) : NOT_REPORTED, color: 'var(--cortex-text-primary)' },
        { label: 'last error', value: r.last_error || 'none', color: 'var(--cortex-text-primary)' },
        { label: 'last failure', value: r.last_failure_at || 'none', color: 'var(--cortex-text-primary)' },
        { label: 'reading now', value: r.current_file_path || 'nothing', color: 'var(--cortex-text-primary)' },
      ],
    })
  }

  return (
    <main style={{ padding: '24px 28px 48px', display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1560px', width: '100%' }}>
      <PageHeader title={strings.screens.pipeline.title} description={strings.screens.pipeline.description} />
      <section
        aria-label="Indexer daemon"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px 20px',
          flexWrap: 'wrap',
          padding: '14px 18px',
          borderRadius: '3px',
          background: 'linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))',
          boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
        }}
      >
        <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
            <span style={{ fontFamily: 'var(--cortex-font-display)', fontSize: 'var(--cortex-text-heading)', color: 'var(--cortex-panel-ink)' }}>Indexer daemon</span>
            <RecessedWell tone={health?.engine_state === 'running' ? 'ok' : 'quiet'} statusIcon={health?.engine_state === 'running' ? 'working' : 'idle'}>
              <span>{health?.engine_state ?? NOT_REPORTED}</span>
            </RecessedWell>
          </span>
          <RecessedWell tone="quiet" utilityIcon="session" style={{ alignSelf: 'flex-start' }}>
            <span>run {health?.engine_run_id ?? NOT_REPORTED} · updated {health?.last_tick_at ?? NOT_REPORTED} · mode {health?.engine_mode ?? NOT_REPORTED} · processing {health?.adapters_processing ?? NOT_REPORTED}</span>
          </RecessedWell>
          <span className="cortex-meter" style={{ marginTop: 'var(--cortex-space-xs)' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
          {rebuildArmed && (
            <RecessedWell tone="critical" statusIcon="attention" role="alert">
              <span>Rebuilds every table from source. Click again to start.</span>
            </RecessedWell>
          )}
          {pipeNote && (
            <RecessedWell tone="ok" statusIcon="completed" role="status">
              <span>{pipeNote}</span>
            </RecessedWell>
          )}
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="primary"
            data-size="small"
            onClick={() => { setPipeNote('Index pass queued.'); setRebuildArmed(false) }}
          >
            <span className="cortex-button__face">Trigger index pass</span>
          </button>
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="consequential"
            data-size="small"
            onClick={() => {
              if (rebuildArmed) {
                setRebuildArmed(false)
                setPipeNote('Full rebuild queued.')
              } else {
                setRebuildArmed(true)
                setPipeNote('')
              }
            }}
          >
            <span className="cortex-button__face">{rebuildArmed ? 'Confirm full rebuild' : 'Full rebuild'}</span>
          </button>
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--cortex-space-sm)' }}>
        {counts.map(c => (
          <div
            key={c.id}
            className="cortex-well"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--cortex-space-xs)',
              padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
              <span style={{ flex: 1, fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>
                {c.label}
              </span>
              <button
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                onClick={() => onOpenSource(c.id)}
                aria-label="Where this count comes from"
              >
                <span className="cortex-button__face">?</span>
              </button>
            </span>
            <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '1.5rem', lineHeight: 1.25, fontVariantNumeric: 'tabular-nums', color: 'var(--cortex-data-frost)' }}>
              {c.value}
            </span>
            <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={wellTips.kpi_caption} style={{ alignSelf: 'flex-start' }}>
              <span>{c.note}</span>
            </RecessedWell>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', color: 'var(--cortex-panel-ink)' }}>
          {strings.showcase.sections.adapters}
        </h2>
        <span className="cortex-row-bar__line">{adapterLine}</span>
        <span style={{ flex: 1 }} />
        <button
          type="button"
          className="cortex-button"
          data-slot="button"
          data-variant="quiet"
          data-size="small"
          onClick={() => onOpenSource('adapters')}
          aria-label="What this section shows and where it comes from"
        >
          <span className="cortex-button__face">?</span>
        </button>
      </div>

      <section className="cortex-row-list" aria-label="Source adapters">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="cortex-row__title">Tails</span>
          <span className="cortex-row-bar__line">files read as they grow</span>
          <span className="cortex-row__title">Documents</span>
          <span className="cortex-row-bar__line">whole files, captured by content hash</span>
        </div>
        <div className="cortex-health-grid">
          {adapterRows.map(r => {
            const tone = r.adapter_state === 'failing' ? 'critical' : r.freshness !== 'current' ? 'warning' : 'ok'
            const pctText = r.percent_done != null ? `${r.percent_done}%` : NOT_REPORTED
            const filesText = r.files_done != null && r.files_discovered != null
              ? `${formatCount(r.files_done)} / ${formatCount(r.files_discovered)} files`
              : NOT_REPORTED
            return (
              <div key={r.source} className="cortex-health" data-tone={tone}>
                <span className="cortex-health__top">
                  <span className="cortex-health__light" aria-hidden="true" />
                  <span className="cortex-health__label">{r.source}</span>
                  <span style={{ flex: 1 }} />
                  <button
                    type="button"
                    className="cortex-button"
                    data-slot="button"
                    data-variant="quiet"
                    data-size="small"
                    onClick={() => onOpenSource('adapterTile', { field: 'source', value: r.source })}
                    aria-label="What this adapter tile shows"
                  >
                    <span className="cortex-button__face">?</span>
                  </button>
                </span>
                <span className="cortex-health__value" style={{ fontSize: '1.125rem' }}>{pctText}</span>
                <span className="cortex-meter" role="meter" aria-label={`${r.source} sweep progress`}>
                  <span className="cortex-meter__fill" style={{ inlineSize: r.percent_done != null ? `${r.percent_done}%` : '0%' }} />
                </span>
                <span className="cortex-health__note">{filesText}</span>
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)' }}>
                  <RecessedWell tone="quiet"><span>{formatLabel(r.kind)}</span></RecessedWell>
                  <RecessedWell tone={r.adapter_state === 'processing' ? 'violet' : 'quiet'}>
                    <span>{r.adapter_state ?? NOT_REPORTED}</span>
                  </RecessedWell>
                  <RecessedWell tone={r.freshness == null ? 'quiet' : r.freshness === 'current' ? 'ok' : 'warning'}>
                    <span>{r.freshness ?? NOT_REPORTED}</span>
                  </RecessedWell>
                  {r.last_error && (
                    <RecessedWell
                      tone="sodium"
                      statusIcon="attention"
                      tooltip={`last error ${r.last_failure_at ?? NOT_REPORTED}: ${r.last_error}`}
                      style={{ minWidth: 0, maxWidth: '100%' }}
                    >
                      <span style={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        last error {r.last_failure_at ?? NOT_REPORTED}
                      </span>
                    </RecessedWell>
                  )}
                  <span style={{ flex: 1 }} />
                  <button
                    type="button"
                    className="cortex-button"
                    data-slot="button"
                    data-variant="quiet"
                    data-size="small"
                    onClick={() => openAdapterDetail(r)}
                    title={`${r.source}: open details`}
                  >
                    <span className="cortex-button__face">open</span>
                  </button>
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <DeckSection
        title="Operations evidence"
        onDeckInfo={() => onOpenSource('deck_pipeline')}
        tiles={opsTiles}
        showHarness={showHarness}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <h2 style={{ margin: '4px 0 0', fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', color: '#ECE6FF' }}>
          {strings.showcase.sections.audit}
        </h2>
        <span style={{ flex: 1 }} />
        <button
          type="button"
          className="cortex-button"
          data-slot="button"
          data-variant="quiet"
          data-size="small"
          onClick={() => onOpenSource('audit')}
          aria-label="What this section shows and where it comes from"
        >
          <span className="cortex-button__face">?</span>
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
        {AUDIT_CARDS.map(card => (
          <div
            key={card.id}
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
            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-xs)' }}>
              <span style={{ flex: 1, fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: '#ADA9C4' }}>
                {card.title}
              </span>
              <RecessedWell tone="warning" statusIcon="attention"><span>example</span></RecessedWell>
              <button
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                onClick={() => onOpenSource(`audit_${card.id}`)}
                aria-label="What this audit shows and how it is counted"
              >
                <span className="cortex-button__face">?</span>
              </button>
              <button
                type="button"
                className="cortex-button"
                data-slot="button"
                data-variant="quiet"
                data-size="small"
                onClick={() =>
                  onOpenModal({
                    kind: 'fields',
                    sig: `au:${card.id}`,
                    title: `${card.title} · issue queue`,
                    units: 'conversations',
                    range: NOT_REPORTED,
                    help: 'No audit route exists in the captured post_api set.',
                    harness: '+ ledger-table',
                    fields: [{ label: card.title, value: NOT_REPORTED, color: card.color }],
                    action: {
                      label: card.action,
                      confirm: 'Rewrites stored metadata for every row in this queue. Click again to run.',
                      done: `${card.action} queued.`,
                    },
                  })
                }
              >
                <span className="cortex-button__face">open</span>
              </button>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '1.75rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', color: card.color }}>
                {NOT_REPORTED}
              </span>
              <RecessedWell tone="quiet" utilityIcon="evidence"><span>audit view not captured</span></RecessedWell>
            </span>
            <span className="cortex-meter" />
            <RecessedWell tone="quiet" utilityIcon="evidence" style={{ alignSelf: 'flex-start' }}>
              <span>No post_api audit route provides this breakdown yet.</span>
            </RecessedWell>
            {showHarness && (
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-threshold-bloom)' }}>+ share-bar</span>
            )}
          </div>
        ))}
      </div>
    </main>
  )
}
