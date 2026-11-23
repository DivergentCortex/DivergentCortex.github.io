import { useEffect } from 'react'
import helpConfig from '../../config/help.config.json'
import { SourceDialog as SharedSourceDialog, type SourceField, type SourceValue } from '../../../../../foundation/frontend/src/core/components/SourceDialog'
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

function MissingEntryDialog({ sourceId, onClose }: { sourceId: string; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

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

/** The card's served row: the same capture the card draws from; the dialog picks it, it never computes it. */
function servedRow(sourceId: string, routeId: string, match: { field: string; value: string } | null | undefined, apiData: Record<string, unknown>): Record<string, unknown> | null {
  const envelope = (apiData[routeId] as CaptureEnvelope<Record<string, unknown>> | undefined) ?? undefined
  const rows = Array.isArray(envelope?.rows) ? envelope.rows : []
  const sameRowCard = ['cost', 'cache', 'tokens', 'events', 'range'].includes(sourceId) && routeId === 'usage-summary'
  if (sourceId === 'claudeUsage' && routeId === 'claude-usage-latest') {
    const latest = (envelope as unknown as { latest?: Record<string, unknown> } | undefined)?.latest
    return latest ?? null
  }
  if (sourceId === 'calendar' && routeId === 'usage-calendar') return rows.find(r => Boolean(r.is_busiest_day)) ?? null
  if (
    ['flow', 'models', 'daily', 'costProv'].includes(sourceId) &&
    ['usage-flow', 'usage-models', 'usage-daily-by-lane', 'usage-cost-by-provider'].includes(routeId)
  ) return rows[0] ?? null
  if (sameRowCard) return rows[0] ?? null
  if (match) return rows.find(r => String(r[match.field] ?? '') === match.value) ?? rows[0] ?? null
  if (rows.length > 0) return rows[0]
  if (envelope && !envelope.rows && typeof envelope === 'object') return envelope as unknown as Record<string, unknown>
  return null
}

export function SourceDialog({ sourceId, match, project, apiData, onClose }: SourceDialogProps) {
  if (!sourceId) return null

  const entry = showcaseCards[sourceId]
  if (!entry) return <MissingEntryDialog sourceId={sourceId} onClose={onClose} />

  const routeId = entry.route ?? ''
  const row = servedRow(sourceId, routeId, match, apiData)
  const fields: SourceField[] = (entry.fields ?? [])
    .map(item => (typeof item === 'string' ? { name: item, meaning: '' } : { name: item.name, meaning: item.meaning ?? '' }))
    .map(item => ({ ...item, value: row && item.name in row ? (row[item.name] ?? null) as SourceValue : null }))

  const caveats = [...(entry.caveats ?? []), ...(entry.open ? [entry.open] : [])]
  const isLive = entry.status === 'live'
  const routeWired = isLive && entry.wired !== false
  const statusLabel = dialogText[isLive ? (entry.wired === false ? 'route_unwired' : 'route_available') : 'route_proposed'] ?? ''
  const title = (entry.title ?? sourceId) + (match ? ' · ' + match.value : '')

  return (
    <SharedSourceDialog
      title={title}
      tag={{ label: statusLabel, tone: routeWired ? 'ok' : 'warning' }}
      shows={entry.shows ?? ''}
      read={entry.read ?? ''}
      request={routeId ? formatRequestLine(routeId, project) : undefined}
      sqlView={entry.sql_view}
      fields={fields}
      served
      filters={entry.filters ?? 'None.'}
      formula={entry.formula ?? ''}
      freshness={entry.freshness ?? ''}
      caveats={caveats}
      foot={dialogText[routeWired ? 'reported_footer' : 'example_footer'] ?? ''}
      notReported={NOT_REPORTED}
      onClose={onClose}
    />
  )
}
