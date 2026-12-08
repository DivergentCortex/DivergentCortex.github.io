import { SourceDialog, type SourceValue } from '@/core/components/SourceDialog'
import helpConfig from '../config/help.config.json'
import type { Route } from '../data/netdata'
import { firstRow, NOT_REPORTED } from '../data/served'
import type { ApiData } from '../data/types'
import type { TelemetryRoute } from '../data/routes'

interface HelpEntry {
  route: string
  sql_view: string | null
  shows: string
  read: string
  fields: Record<string, string>
  /** Where the live source serves a field under another name or unit: its live name and meaning. */
  live_fields?: Record<string, [string, string]>
  /** The same for an AMD card, whose video memory Netdata serves in bytes. */
  amd_fields?: Record<string, [string, string]>
  filters: string
  freshness: string
  caveats: string[]
  /** The request shape of a help that covers several reads, and those reads. */
  request?: string
  reads?: string[]
}

const HELP = helpConfig as unknown as Record<string, HelpEntry>

/** A card's help: the Foundation source dialog, fed from help.config.json and the served row the card draws. */
export function HelpDialog({ helpId, route, apiData, definitions, requestPath, onClose }: {
  helpId: string | null
  route?: string
  apiData: ApiData
  definitions: Partial<Record<TelemetryRoute, Route>>
  requestPath: (path: string) => string
  onClose: () => void
}) {
  const entry = helpId ? HELP[helpId] : undefined
  if (!entry) return null
  // A history card names its own read. A section whose help covers several reads has no one served row.
  const served = route ?? entry.route
  const sample = firstRow(apiData, served)
  const showcase = Boolean(import.meta.env.VITE_SHOWCASE)
  const paths = [...new Set((route ? [route] : entry.reads ?? [entry.route]).flatMap(id => definitions[id as TelemetryRoute]?.paths ?? []))].map(requestPath)
  const definition = definitions[served as TelemetryRoute]
  const processRanking = definition && 'processMetric' in definition
  const renamed = showcase ? undefined : sample && 'vram_total_bytes' in sample ? entry.amd_fields : entry.live_fields
  const fields = Object.entries(entry.fields).map(([field, described]) => {
    const [name, meaning] = renamed?.[field] ?? [field, described]
    return { name, meaning, value: (sample?.[name] ?? null) as SourceValue }
  })
  return (
    <SourceDialog
      title={entry.route}
      tag={showcase && !apiData[served]?.error ? { label: 'Showcase snapshot', tone: 'frost' } : paths.length && !apiData[served]?.error ? { label: 'Netdata live', tone: 'ok' } : { label: 'Provider unavailable', tone: 'warning' }}
      shows={entry.shows}
      read={showcase ? 'Archived sample readings with machine and process identifiers replaced.' : processRanking ? entry.read : paths.length ? 'Live Netdata chart dimensions for this host.' : 'No verified live endpoint provides this reading.'}
      request={showcase ? requestPath('') : paths.length ? paths.join(' · ') : undefined}
      sqlView={null}
      fields={fields}
      served={sample !== null}
      filters={entry.filters}
      freshness={showcase ? 'Fixed snapshot for the showcase.' : processRanking ? entry.freshness : paths.length ? 'Refetched while the board is open.' : 'Unavailable'}
      caveats={apiData[served]?.error ? [apiData[served]!.error!.message] : []}
      notReported={NOT_REPORTED}
      onClose={onClose}
    />
  )
}
