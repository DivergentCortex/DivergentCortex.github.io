import helpConfig from '../config/help.config.json'
import { SourceDialog, type SourceField, type SourceValue } from '@/core/components/SourceDialog'
import type { AgentPerformanceResponse } from './types'
import { linchmootRequest } from '../data/liveApi'

interface EfficiencyFieldHelp {
  name: string
  meaning: string
}

interface EfficiencyHelpEntry {
  title: string
  status: string
  route: string
  sql_view: string | null
  shows: string
  read: string
  filters: string
  formula: string
  freshness: string
  caveats: string[]
  fields: EfficiencyFieldHelp[]
}

const entry = (helpConfig as unknown as { efficiency: EfficiencyHelpEntry }).efficiency

/** The efficiency card's help: configured text and the first served row, rendered by the shared Foundation dialog. */
export function EfficiencyHelp({ performance, project, onClose }: { performance: AgentPerformanceResponse | null; project: string | null; onClose: () => void }) {
  const row = performance?.items[0] ?? null
  const served = row as unknown as Record<string, SourceValue> | null
  const fields: SourceField[] = entry.fields.map(field => ({
    name: field.name,
    meaning: field.meaning,
    value: served !== null && Object.prototype.hasOwnProperty.call(served, field.name) ? served[field.name] ?? null : null,
  }))
  return <SourceDialog
    title={entry.title}
    tag={{ label: entry.status, tone: 'warning' }}
    shows={entry.shows}
    read={entry.read}
    request={`GET ${linchmootRequest('agents', 'performance', { project_path: project })}`}
    sqlView={entry.sql_view}
    fields={fields}
    served={performance !== null}
    filters={entry.filters}
    formula={entry.formula}
    freshness={entry.freshness}
    caveats={entry.caveats}
    notReported="not reported"
    onClose={onClose}
  />
}
