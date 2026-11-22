import { useMemo } from 'react'
import { StatusIcon } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import helpConfig from '../../config/help.config.json'
import strings from '../../config/strings.json'
import { DeckSection } from '../controls/DeckSection'
import { formatAge, formatPercent, NOT_REPORTED, T } from '../format/format'
import { PageHeader } from '../PageHeader'
import type { CaptureEnvelope, ChartOrModalSpec, ClaudeLiveLimitRow, ProviderUsageRow, TileItem } from '../data/types'

const panelHelp = (helpConfig as unknown as { $panel_descriptions?: Record<string, string> }).$panel_descriptions ?? {}

function severityOf(row: ProviderUsageRow): { c: string; f: string } {
  if (row.used_percent == null) return { c: T.steelBright, f: '#7B3FE0' }
  if (row.is_capped) return { c: T.critBright, f: T.crit }
  if (row.parse_status !== 'ok') return { c: T.warn, f: T.warn }
  return { c: T.text, f: '#7B3FE0' }
}

interface QuotasAreaProps {
  apiData: Record<string, unknown>
  showHarness: boolean
  onOpenSource: (sourceId: string, match?: { field: string; value: string }) => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

export function QuotasArea({ apiData, showHarness, onOpenSource, onOpenModal }: QuotasAreaProps) {
  const providerEnvelope = apiData['provider-usage-latest'] as CaptureEnvelope<ProviderUsageRow> | undefined
  const providerRows = useMemo(
    () => (providerEnvelope && Array.isArray(providerEnvelope.rows) ? providerEnvelope.rows : []),
    [providerEnvelope],
  )
  const liveEnvelope = apiData['claude-rate-limits-live'] as CaptureEnvelope<ClaudeLiveLimitRow> | undefined
  const liveRow = liveEnvelope && !liveEnvelope.error && liveEnvelope.rows ? liveEnvelope.rows[0] : null

  const live = {
    five: liveRow?.five_hour_used_percentage != null ? `${liveRow.five_hour_used_percentage}%` : NOT_REPORTED,
    fiveReset: liveRow?.five_hour_resets_at_local ?? NOT_REPORTED,
    seven: liveRow?.seven_day_used_percentage != null ? `${liveRow.seven_day_used_percentage}%` : NOT_REPORTED,
    sevenReset: liveRow?.seven_day_resets_at_local ?? NOT_REPORTED,
    age: liveRow?.sampled_age_seconds != null ? formatAge(liveRow.sampled_age_seconds) : NOT_REPORTED,
  }

  const openProviderTable = (row: ProviderUsageRow) => {
    const providerName = row.provider ?? NOT_REPORTED
    onOpenModal({
      kind: 'table',
      sig: `pv:${providerName}:${row.bucket_key ?? ''}`,
      title: `${providerName} quota window`,
      units: 'as reported',
      range: 'latest capture',
      help: `Captured quota window reading with used percentage, reset and capture age. Source: ${row.source ?? NOT_REPORTED}.`,
      harness: 'ledger-table',
      grid: 'minmax(160px,1.3fr) minmax(190px,1.15fr) 90px minmax(140px,1fr) minmax(110px,0.8fr)',
      cols: [
        { label: 'window', align: 'left' },
        { label: 'source', align: 'left' },
        { label: 'used', align: 'right' },
        { label: 'reset', align: 'left' },
        { label: 'captured', align: 'left' },
      ],
      rows: [row].map(r => {
        const sv = severityOf(r)
        const ok = r.parse_status === 'ok'
        return {
          bg: 'rgba(31,31,43,0.35)',
          stripe: `inset 2px 0 0 ${sv.f}`,
          cells: [
            { t: r.bucket_name ?? r.bucket_key ?? NOT_REPORTED, color: T.text, align: 'left', bg: 'transparent', pad: '0' },
            { t: r.source ?? NOT_REPORTED, color: T.steel, align: 'left', bg: 'transparent', pad: '0' },
            { t: formatPercent(r.used_percent), color: sv.c, align: 'right', bg: 'transparent', pad: '0' },
            { t: r.resets_at_local ?? NOT_REPORTED, color: T.steelBright, align: 'left', bg: 'transparent', pad: '0' },
            {
              t: r.captured_age_seconds != null ? formatAge(r.captured_age_seconds) : NOT_REPORTED,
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
    const definitions: Array<{ id: string; range: string; harness: string }> = [
      { id: 'capTrend', range: '30 days', harness: 'area-trend-drill' },
      { id: 'weeks', range: '4 weeks', harness: '+ week-compare' },
      { id: 'capacity', range: '14 days · hourly', harness: '+ dual-axis-timeline' },
      { id: 'windows', range: '14 days', harness: '+ ledger-table' },
      { id: 'cliUsage', range: '7 days', harness: 'ranked-bar-drill' },
    ]
    return definitions.map(def => {
      const title = strings.showcase.panels[def.id as keyof typeof strings.showcase.panels] ?? def.id
      const isNew = def.harness.startsWith('+')
      const spec: ChartOrModalSpec = {
        kind: 'fields',
        sig: `quota:${def.id}`,
        title,
        units: 'captured',
        range: def.range,
        help: panelHelp[def.id] ?? '',
        harness: def.harness,
        fields: [{ label: title, value: NOT_REPORTED, color: T.steelBright }],
      }
      return {
        id: def.id,
        title,
        range: def.range,
        value: NOT_REPORTED,
        note: 'capture view not bound',
        valueColor: '#ECE6FF',
        help: panelHelp[def.id] ?? '',
        example: true,
        exampleWhy: 'No matching capture series for this panel yet.',
        hasMini: false,
        hasNums: false,
        nums: [],
        harness: isNew ? `${def.harness} (new harness)` : `● ${def.harness}`,
        harnessColor: isNew ? '#C4A8FF' : '#8A8AA8',
        spec,
        onInfo: () => onOpenSource(def.id),
        onOpen: () => onOpenModal(spec),
      }
    })
  }, [onOpenSource, onOpenModal])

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
          <span className="cortex-badge cortex-tone--frost">provider quota buckets · latest reading</span>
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
              const isOk = row.parse_status === 'ok'
              const seal = row.is_capped ? 'capped' : isOk ? 'open' : row.parse_status ?? NOT_REPORTED
              const sealBg = row.is_capped || !isOk ? '#31250B' : '#0A2E20'
              const sealFg = row.is_capped || !isOk ? T.warn : T.ok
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
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', padding: '0 8px', borderRadius: '999px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', whiteSpace: 'nowrap', background: sealBg, color: sealFg }}>
                      <span aria-hidden="true"><StatusIcon status={row.is_capped || !isOk ? 'attention' : 'working'} size={12} /></span>{seal}
                    </span>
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
                  <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: '#8A8AA8' }}>
                    {row.source ?? NOT_REPORTED}{row.plan_type ? ` · ${row.plan_type}` : ''}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: '4px 8px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem' }}>
                      <span style={{ flex: '1 1 130px', minWidth: 0, overflowWrap: 'anywhere', color: '#ADA9C4' }}>
                        {row.bucket_name ?? row.bucket_key ?? NOT_REPORTED}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', flexShrink: 0, marginLeft: 'auto', whiteSpace: 'nowrap' }}>
                        <span style={{ fontSize: '1rem', fontVariantNumeric: 'tabular-nums', color: sv.c }}>
                          {formatPercent(row.used_percent)}
                        </span>
                        <span style={{ color: 'var(--cortex-steel)' }}>used</span>
                      </span>
                    </span>
                    <span style={{ height: '4px', borderRadius: '999px', overflow: 'hidden', background: '#06060C', boxShadow: 'inset 0 1px 2px rgba(6,6,12,0.9)' }}>
                      <span style={{ display: 'block', height: '4px', borderRadius: '999px', width: barWidth, background: sv.f }} />
                    </span>
                    <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: 'var(--cortex-steel)' }}>
                      {row.resets_at_local ?? NOT_REPORTED} · {row.captured_age_seconds != null ? formatAge(row.captured_age_seconds) : NOT_REPORTED}
                    </span>
                  </span>
                  <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem', color: '#C4A8FF' }}>detail ›</span>
                </div>
              )
            })
          )}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px 16px',
            flexWrap: 'wrap',
            padding: '10px 14px',
            borderRadius: '3px',
            background: 'linear-gradient(155deg, #06060C, #0E0E16)',
            boxShadow: 'inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)',
            fontFamily: 'var(--cortex-font-mono)',
            fontSize: '0.75rem',
            color: '#8A8AA8',
          }}
        >
          <span className="cortex-row__title" style={{ fontSize: '0.8125rem' }}>Claude live limits</span>
          <span className="cortex-badge cortex-tone--frost">5-hour {live.five}</span>
          <span className="cortex-badge cortex-tone--frost">resets {live.fiveReset}</span>
          <span className="cortex-badge cortex-tone--warning">7-day {live.seven}</span>
          <span className="cortex-badge cortex-tone--quiet">resets {live.sevenReset}</span>
          <span className="cortex-badge cortex-tone--quiet">sampled {live.age}</span>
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
      </main>
      <DeckSection
        title={strings.showcase.deck.quotas.title}
        note={strings.showcase.deck.quotas.note}
        tiles={tiles}
        showHarness={showHarness}
      />
    </>
  )
}
