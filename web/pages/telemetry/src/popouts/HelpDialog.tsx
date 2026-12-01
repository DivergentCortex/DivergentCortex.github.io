import { SourceDialog, type SourceValue } from '@/core/components/SourceDialog'
import helpConfig from '@telemetry/help'
import { illustrativeNote, requestLine } from '../data/load'
import { firstRow, NOT_REPORTED } from '../data/served'
import type { ApiData } from '../data/types'

interface HelpEntry {
  route: string
  sql_view: string
  shows: string
  read: string
  fields: Record<string, string>
  filters: string
  freshness: string
  caveats: string[]
  /** The request shape of a help that covers several reads, and those reads. */
  request?: string
  reads?: string[]
}

const HELP = helpConfig as unknown as Record<string, HelpEntry>

/** A card's help: the Foundation source dialog, fed from help.config.json and the served row the card draws. */
export function HelpDialog({ helpId, route, apiData, onClose }: { helpId: string | null; route?: string; apiData: ApiData; onClose: () => void }) {
  const entry = helpId ? HELP[helpId] : undefined
  if (!entry) return null
  // A history card names its own read. A section whose help covers several reads has no one served row.
  const served = route ?? entry.route
  const sample = firstRow(apiData, served)
  const note = (route ? [route] : entry.reads ?? [entry.route]).map(illustrativeNote).find(found => found != null) ?? null
  const fields = Object.entries(entry.fields).map(([name, meaning]) => ({
    name,
    meaning,
    value: (sample?.[name] ?? null) as SourceValue,
  }))
  return (
    <SourceDialog
      title={entry.route}
      tag={note ? { label: 'illustrative', tone: 'violet' } : { label: 'captured', tone: 'ok' }}
      shows={entry.shows}
      read={entry.read}
      request={requestLine(served) ?? entry.request}
      sqlView={entry.sql_view}
      fields={fields}
      served={sample !== null}
      filters={entry.filters}
      freshness={entry.freshness}
      caveats={note ? [...entry.caveats, note] : entry.caveats}
      notReported={NOT_REPORTED}
      onClose={onClose}
    />
  )
}
