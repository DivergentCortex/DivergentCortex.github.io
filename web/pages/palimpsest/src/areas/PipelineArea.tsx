import { useMemo, useState } from 'react'
import strings from '../../config/strings.json'
import { formatCount, NOT_REPORTED, T } from '../format'
import { PageHeader } from '../PageHeader'
import type { AdapterStatusRow, CaptureEnvelope, ChartOrModalSpec, HealthCapture, UsageDailyStateRow } from '../types'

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
  const sweepsEnvelope = apiData.sweeps as CaptureEnvelope<Record<string, unknown>> | undefined
  const adapterEngine = adapterRows[0]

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

  const adapterGroups = useMemo(() => {
    return (
      [
        ['tail', 'Tails', 'files read as they grow'],
        ['documents', 'Documents', 'whole files, captured by content hash'],
      ] as const
    ).map(([kind, label, note]) => ({
      kind,
      label,
      note,
      items: adapterRows.filter(r => r.kind === kind),
    }))
  }, [adapterRows])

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
        <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
            <span style={{ fontFamily: 'var(--cortex-font-display)', fontSize: '1.375rem', color: '#ECE6FF' }}>Indexer daemon</span>
            <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.8125rem', color: '#ADA9C4' }}>
              ● {health?.engine_state ?? NOT_REPORTED}
            </span>
          </span>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>
            run {health?.engine_run_id ?? NOT_REPORTED} · updated {health?.last_tick_at ?? NOT_REPORTED} · mode {health?.engine_mode ?? NOT_REPORTED} · processing {health?.adapters_processing ?? NOT_REPORTED}
          </span>
          <span style={{ height: '4px', marginTop: '4px', borderRadius: '999px', background: '#06060C', boxShadow: 'inset 0 1px 2px rgba(6,6,12,0.9)' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {rebuildArmed && (
            <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#FF8FA3' }}>
              Rebuilds every table from source. Click again to start.
            </span>
          )}
          {pipeNote && (
            <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#3DFFB0' }}>
              {pipeNote}
            </span>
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

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
        {counts.map(c => (
          <div
            key={c.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              padding: '12px 16px',
              borderRadius: '3px',
              background: 'linear-gradient(155deg, #06060C, #0E0E16)',
              boxShadow: 'inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)',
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
            <span className="cortex-badge cortex-tone--quiet" style={{ alignSelf: 'flex-start' }}>{c.note}</span>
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

      {adapterGroups.map(group => (
        <section key={group.kind} className="cortex-row-list" aria-label={group.label}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="cortex-row__title">{group.label}</span>
            <span className="cortex-row-bar__line">{group.note}</span>
          </div>
          <div className="cortex-health-grid">
            {group.items.map(r => {
              const tone = (r.failures_since_success ?? 0) > 0 ? 'critical' : r.freshness !== 'current' ? 'warning' : 'ok'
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
                  <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                    <span className="cortex-tag" data-tone={r.adapter_state === 'processing' ? 'violet' : 'quiet'}>
                      {r.adapter_state ?? NOT_REPORTED}
                    </span>
                    <span className="cortex-tag" data-tone="ok">{r.freshness ?? NOT_REPORTED}</span>
                    {r.last_error && (
                      <span className="cortex-tag" data-tone="sodium">
                        last error {(r.last_failure_at ?? '').slice(5, 10) || NOT_REPORTED}
                      </span>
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
      ))}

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
              <span className="cortex-tag" data-tone="warning">example</span>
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
            <span style={{ display: 'flex', alignItems: 'baseline', gap: '10px', flexWrap: 'wrap' }}>
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '1.75rem', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', color: card.color }}>
                {NOT_REPORTED}
              </span>
              <span style={{ fontSize: '0.875rem', color: '#D6D6E6' }}>audit view not captured</span>
            </span>
            <span style={{ display: 'flex', height: '6px', borderRadius: '999px', overflow: 'hidden', background: '#06060C' }} />
            <span style={{ fontSize: '0.8125rem', lineHeight: 1.5, color: '#8A8AA8' }}>
              No post_api audit route provides this breakdown yet.
            </span>
            {showHarness && (
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: '#C4A8FF' }}>+ share-bar</span>
            )}
          </div>
        ))}
      </div>
    </main>
  )
}
