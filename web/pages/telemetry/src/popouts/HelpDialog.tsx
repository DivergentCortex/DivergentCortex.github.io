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
}

const HELP = helpConfig as unknown as Record<string, HelpEntry>

/** A card's help: the Foundation source dialog, fed from help.config.json and the route's first served row. */
export function HelpDialog({ helpId, apiData, onClose }: { helpId: string | null; apiData: ApiData; onClose: () => void }) {
  const entry = helpId ? HELP[helpId] : undefined
  if (!entry) return null
  const sample = firstRow(apiData, entry.route)
  const note = illustrativeNote(entry.route)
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
      request={requestLine(entry.route)}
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
