import paths from '../../../../config/paths.json' with { type: 'json' }
import range from '../config/showcase-range.json' with { type: 'json' }

const captureFiles: Readonly<Partial<Record<string, string>>> = paths.pages.palimpsest.data
const documents = new Map<string, Promise<Record<string, unknown>>>()

function fixture(origin: string, file: string): Promise<Record<string, unknown>> {
  const url = new URL(`/${file}`, origin).href
  const loaded = documents.get(url)
  if (loaded) return loaded
  const pending = fetch(url).then(response => {
    if (!response.ok) throw new Error('The Palimpsest showcase fixture is unavailable.')
    return response.json() as Promise<Record<string, unknown>>
  }).catch(error => { documents.delete(url); throw error })
  documents.set(url, pending)
  return pending
}

function member(value: unknown, key: string | null): unknown {
  return key && value && typeof value === 'object' && Object.hasOwn(value, key)
    ? (value as Record<string, unknown>)[key] : undefined
}

const rangeTotals = new Set(['summary', 'projects', 'models', 'flow', 'flow-nodes', 'day-models',
  'daily-by-lane', 'daily-by-lane-series', 'cost-by-provider', 'cost-by-provider-series'])

/** The rows a request's limit asks for, in the envelope the API sends: how many came back and where the next ones start.
 *  A new object, so the captured response other reads share stays whole. */
function page(response: unknown, limit: number): unknown {
  if (!response || typeof response !== 'object' || !('rows' in response) || !Array.isArray(response.rows)) return response
  if (!limit || response.rows.length <= limit) return response
  return { ...response, rows: response.rows.slice(0, limit), returned: limit, complete: false, next_offset: limit }
}

/** The rows of one source, as the API serves them for source=. The capture holds only the newest rows of every source
 *  together, so how many the source has in all is not known here. */
function ofSource(response: unknown, source: string | null): unknown {
  if (!source || !response || typeof response !== 'object' || !('rows' in response) || !Array.isArray(response.rows)) return response
  const rows = (response.rows as { source?: string }[]).filter(row => row.source === source)
  return { ...response, rows, returned: rows.length, available: null, next_offset: null }
}

export async function readPalimpsestShowcase(url: URL): Promise<unknown> {
  const prefix = '/upstream/palimpsest/api/'
  const family = url.pathname.slice(prefix.length)
  const file = Object.hasOwn(captureFiles, family) ? captureFiles[family] : undefined
  if (!url.pathname.startsWith(prefix) || !file) throw new Error('This Palimpsest request has no demo response.')
  const view = url.searchParams.get('view') ?? (family === 'health' ? 'health' : '')
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  const project = url.searchParams.get('project')
  const data = await fixture(url.origin, file)
  let response: unknown = data[view]
  if (family === 'cli') response = member(response, url.searchParams.get('source'))
  if (family === 'usage') {
    const singleDay = view === 'day-models' && from !== null && from === to
    if (!singleDay && rangeTotals.has(view) && (from !== null && from !== range.from || to !== null && to !== range.to)) {
      throw new Error(`This demo records usage from ${range.from} to ${range.to}.`)
    }
    if (project && view !== 'project-daily') {
      throw new Error('This demo has all-fleet totals. Open the project in Projects to see its captured daily usage.')
    }
    if (view === 'project-daily') {
      const scope = url.searchParams.get('scope')
      const key = scope === 'project' && project ? 'project:' + project : scope
      response = member(data['project-daily-by-scope'], key)
    }
    if (singleDay || view === 'day-models-by-date') {
      response = member(data['day-models-by-date'], singleDay ? from : url.searchParams.get('date') ?? url.searchParams.get('local_date'))
    }
  }
  if (family === 'agent' && view === 'activity-by-agent' && project) {
    throw new Error('This demo has fleet-wide agent activity only.')
  }
  if (response === undefined) throw new Error('This Palimpsest request has no demo response.')
  if (family === 'operations' && view === 'source-file-changes') response = ofSource(response, url.searchParams.get('source'))
  return page(response, Number(url.searchParams.get('limit')))
}
