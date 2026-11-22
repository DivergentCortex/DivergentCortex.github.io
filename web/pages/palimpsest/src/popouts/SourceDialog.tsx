import { useEffect } from 'react'
import helpConfig from '../../config/help.config.json'
import { formatRequestLine } from '../data/captureLoader'
import { NOT_REPORTED } from '../format/format'
import type { CaptureEnvelope } from '../data/types'

interface ShowcaseCardHelp {
  title?: string
  status?: string
  wired?: boolean
  route?: string
  sql_view?: string | null
  shows?: string
  read?: string
  filters?: string
  formula?: string
  freshness?: string
  caveats?: string[]
  open?: string
  fields?: Array<string | { name: string; meaning?: string }>
}

const showcaseCards = (helpConfig as unknown as { $showcase_cards?: Record<string, ShowcaseCardHelp> }).$showcase_cards ?? {}
const dialogText = (helpConfig as unknown as { $dialog?: Record<string, string> }).$dialog ?? {}

interface SourceDialogProps {
  sourceId: string | null
  match?: { field: string; value: string } | null
  project: string
  apiData: Record<string, unknown>
  onClose: () => void
}

function showValue(value: unknown): string {
  if (value == null) return NOT_REPORTED
  if (typeof value === 'object') return JSON.stringify(value).slice(0, 80)
  return String(value)
}

export function SourceDialog({ sourceId, match, project, apiData, onClose }: SourceDialogProps) {
  useEffect(() => {
    if (!sourceId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [sourceId, onClose])

  if (!sourceId) return null

  const entry = showcaseCards[sourceId]
  if (!entry) {
    return (
      <>
        <div className="cortex-dialog-overlay" onClick={onClose} />
        <div
          className="cortex-dialog"
          role="dialog"
          aria-modal="true"
          aria-label="Where this number comes from"
          style={{
            inset: 'auto',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(760px, calc(100vw - 32px))',
            maxHeight: 'calc(100dvh - 48px)',
          }}
        >
          <div className="cortex-dialog-heading">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap', minWidth: 0 }}>
              <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400 }}>{sourceId}</h2>
              <span className="cortex-tag" data-tone="critical">no source entry</span>
            </div>
            <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" onClick={onClose} aria-label="Close">
              <span className="cortex-button__face">close</span>
            </button>
          </div>
          <p style={{ margin: 0, color: 'var(--cortex-text-primary)' }}>Help is not configured for this card.</p>
        </div>
      </>
    )
  }

  const routeId = entry.route ?? ''
  const envelope = (apiData[routeId] as CaptureEnvelope<Record<string, unknown>> | undefined) ?? undefined
  const rows = Array.isArray(envelope?.rows) ? envelope.rows : []
  const sameRowCard = ['cost', 'cache', 'tokens', 'events', 'range'].includes(sourceId) && routeId === 'usage-summary'
  let row: Record<string, unknown> | null = null
  if (sourceId === 'calendar' && routeId === 'usage-calendar') {
    row = rows.find(r => Boolean(r.is_busiest_day)) ?? null
  } else if (
    ['flow', 'streams', 'models', 'daily', 'costProv'].includes(sourceId) &&
    ['usage-flow', 'usage-model-streams', 'usage-models', 'usage-daily-by-lane', 'usage-cost-by-provider'].includes(routeId)
  ) {
    row = rows[0] ?? null
  } else if (sameRowCard) {
    row = rows[0] ?? null
  } else if (match) {
    row = rows.find(r => String(r[match.field] ?? '') === match.value) ?? rows[0] ?? null
  } else if (rows.length > 0) {
    row = rows[0]
  } else if (envelope && !envelope.rows && typeof envelope === 'object') {
    row = envelope as unknown as Record<string, unknown>
  }

  const fields = (entry.fields ?? [])
    .map(item => (typeof item === 'string' ? { name: item, meaning: '' } : { name: item.name, meaning: item.meaning ?? '' }))
    .map(item => ({
      name: item.name,
      meaning: item.meaning,
      value: row && item.name in row ? '= ' + showValue(row[item.name]) : '= ' + NOT_REPORTED,
    }))

  const caveats = [...(entry.caveats ?? []), ...(entry.open ? [entry.open] : [])]
  const isLive = entry.status === 'live'
  const statusLabel = dialogText[isLive ? (entry.wired === false ? 'route_unwired' : 'route_available') : 'route_proposed'] ?? ''
  const tone = isLive && entry.wired !== false ? 'ok' : 'warning'
  const footer = dialogText[isLive && entry.wired !== false ? 'reported_footer' : 'example_footer'] ?? ''
  const title = (entry.title ?? sourceId) + (match ? ' · ' + match.value : '')
  const requestText = routeId ? formatRequestLine(routeId, project) : NOT_REPORTED

  return (
    <>
      <div className="cortex-dialog-overlay" onClick={onClose} />
      <div
        className="cortex-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Where this number comes from"
        style={{
          inset: 'auto',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 'min(760px, calc(100vw - 32px))',
          maxHeight: 'calc(100dvh - 48px)',
        }}
      >
        <div className="cortex-dialog-heading">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap', minWidth: 0 }}>
            <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400 }}>{title}</h2>
            <span className="cortex-tag" data-tone={tone}>{statusLabel}</span>
          </div>
          <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" onClick={onClose} aria-label="Close">
            <span className="cortex-button__face">close</span>
          </button>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(110px, auto) minmax(0, 1fr)',
            gap: 'var(--cortex-space-sm) var(--cortex-space-md)',
            alignItems: 'start',
            fontSize: '0.875rem',
          }}
        >
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>what it shows</span>
          <p style={{ margin: 0, color: 'var(--cortex-text-primary)', textWrap: 'pretty' }}>{entry.shows ?? ''}</p>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>how to read it</span>
          <p style={{ margin: 0, color: 'var(--cortex-text-primary)', textWrap: 'pretty' }}>{entry.read ?? ''}</p>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>request</span>
          <code style={{ fontFamily: 'var(--cortex-font-mono)', color: 'var(--cortex-data-frost)', overflowWrap: 'anywhere' }}>{requestText}</code>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>sql view</span>
          <code style={{ fontFamily: 'var(--cortex-font-mono)', color: 'var(--cortex-threshold-bloom)' }}>{entry.sql_view ?? NOT_REPORTED}</code>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>fields</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
            {fields.map(f => (
              <div key={f.name} style={{ display: 'flex', gap: 'var(--cortex-space-sm)', alignItems: 'baseline', flexWrap: 'wrap' }}>
                <span className="cortex-badge cortex-tone--violet">{f.name}</span>
                <span style={{ color: 'var(--cortex-steel-bright)', fontSize: '0.8125rem' }}>{f.meaning}</span>
                <code style={{ fontFamily: 'var(--cortex-font-mono)', color: 'var(--cortex-data-frost)', fontVariantNumeric: 'tabular-nums' }}>{f.value}</code>
              </div>
            ))}
          </div>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>filters</span>
          <p style={{ margin: 0, color: 'var(--cortex-text-primary)', textWrap: 'pretty' }}>{entry.filters ?? 'None.'}</p>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>calculation</span>
          <p
            style={{
              margin: 0,
              padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
              borderRadius: 'var(--cortex-radius-sm)',
              background: 'var(--cortex-void)',
              fontFamily: 'var(--cortex-font-mono)',
              fontSize: '0.8125rem',
              lineHeight: 1.6,
              color: 'var(--cortex-text-primary)',
              textWrap: 'pretty',
            }}
          >
            {entry.formula ?? ''}
          </p>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>freshness</span>
          <code style={{ fontFamily: 'var(--cortex-font-mono)', color: 'var(--cortex-text-primary)' }}>{entry.freshness ?? ''}</code>
          {caveats.length > 0 && (
            <>
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-status-warning)' }}>known issues</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
                {caveats.map((caveat, index) => (
                  <span key={`${sourceId}-caveat-${index}`} className="cortex-tag" data-tone="warning" style={{ whiteSpace: 'normal', alignSelf: 'flex-start' }}>
                    {caveat}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
        <p style={{ margin: 0, fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: 'var(--cortex-steel-bright)' }}>{footer}</p>
      </div>
    </>
  )
}
