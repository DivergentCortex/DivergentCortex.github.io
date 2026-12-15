import helpConfig from '../config/help.config.json'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Dialog } from '@/core/components/Dialog'
import { SourceDialog as SharedSourceDialog, type SourceField, type SourceValue } from '@/core/components/SourceDialog'
import { formatRequestLine } from '../data/liveRequests'
import { NOT_REPORTED } from '../format/format'
import type { CaptureEnvelope } from '../data/types'
import type { UsageRange } from '../data/usageRequests'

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
  range?: UsageRange
  apiData: Record<string, unknown>
  pendingRoutes?: Readonly<Record<string, boolean>>
  onClose: () => void
}

function MissingEntryDialog({ sourceId, onClose }: { sourceId: string; onClose: () => void }) {
  return (
    <Dialog open onClose={onClose} title={sourceId}
      titleAccessory={<RecessedWell tone="critical">no source entry</RecessedWell>}
      description="Help is not configured for this card.">
      {null}
    </Dialog>
  )
}

/** The card's served row: the same live response the card draws from; the dialog picks it, it never computes it. */
function servedRow(sourceId: string, routeId: string, match: { field: string; value: string } | null | undefined, apiData: Record<string, unknown>): Record<string, unknown> | null {
  const envelope = (apiData[routeId] as CaptureEnvelope<Record<string, unknown>> | undefined) ?? undefined
  const rows = Array.isArray(envelope?.rows) ? envelope.rows : []
  const sameRowCard = ['cost', 'cache', 'tokens', 'events', 'range'].includes(sourceId) && routeId === 'usage-summary'
  if (sourceId === 'claudeUsage' && routeId === 'claude-usage-latest') {
    const latest = (envelope as unknown as { latest?: Record<string, unknown> } | undefined)?.latest
    return latest ?? null
  }
  if (match && !(sourceId === 'providers' && routeId === 'provider-usage-latest')) {
    return rows.find(r => String(r[match.field] ?? '') === match.value) ?? null
  }
  if (sourceId === 'calendar' && routeId === 'usage-calendar') return rows.find(r => Boolean(r.is_busiest_day)) ?? null
  if (
    ['flow', 'models', 'daily', 'costProv'].includes(sourceId) &&
    ['usage-flow', 'usage-models', 'usage-daily-by-lane', 'usage-cost-by-provider'].includes(routeId)
  ) return rows[0] ?? null
  if (sameRowCard) return rows[0] ?? null
  if (sourceId === 'providers' && routeId === 'provider-usage-latest') {
    // The provider card draws its served primary bucket from quota_limits; the dialog shows that same row.
    const limits = (envelope as unknown as { quota_limits?: { rows?: Record<string, unknown>[] } } | undefined)?.quota_limits?.rows ?? []
    return limits.find(r => String(r.provider ?? '') === (match?.value ?? '') && r.is_primary_bucket === true) ?? null
  }
  if (rows.length > 0) return rows[0]
  if (envelope && !envelope.rows && typeof envelope === 'object') return envelope as unknown as Record<string, unknown>
  return null
}

export function SourceDialog({ sourceId, match, project, range, apiData, pendingRoutes, onClose }: SourceDialogProps) {
  if (!sourceId) return null

  const entry = showcaseCards[sourceId]
  if (!entry) return <MissingEntryDialog sourceId={sourceId} onClose={onClose} />

  const routeId = entry.route ?? ''
  const row = servedRow(sourceId, routeId, match, apiData)
  const fields: SourceField[] = (entry.fields ?? [])
    .map(item => (typeof item === 'string' ? { name: item, meaning: '' } : { name: item.name, meaning: item.meaning ?? '' }))
    .map(item => ({ ...item, value: row && item.name in row ? row[item.name] as SourceValue : undefined }))

  const caveats = [...(entry.caveats ?? []), ...(entry.open ? [entry.open] : [])]
  const request = routeId ? formatRequestLine(routeId, project, range) : undefined
  const routeWired = Boolean(request)
  const statusLabel = routeWired ? 'Live Palimpsest' : 'Unavailable'
  const title = (entry.title ?? sourceId) + (match ? ' · ' + match.value : '')
  // The section help covers every provider card, so it has no one served row to show.
  const sectionOnly = sourceId === 'providers' && !match

  return (
    <SharedSourceDialog
      title={title}
      tag={{ label: statusLabel, tone: routeWired ? 'ok' : 'warning' }}
      shows={entry.shows ?? ''}
      read={entry.read ?? ''}
      request={request}
      sqlView={entry.sql_view}
      fields={fields}
      served={!sectionOnly}
      loading={pendingRoutes?.[routeId] === true}
      filters={entry.filters ?? 'None.'}
      formula={entry.formula ?? ''}
      freshness={entry.freshness ?? ''}
      caveats={caveats}
      foot={routeWired ? dialogText.reported_footer ?? '' : undefined}
      notReported={NOT_REPORTED}
      onClose={onClose}
    />
  )
}
