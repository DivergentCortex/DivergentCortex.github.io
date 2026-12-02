import type { Envelope, SeriesRow } from './types'

/** Default agent port; same-origin if Telemetry and Netdata run on the same box. */
const NETDATA_BASE = 'http://localhost:19999'

interface NetdataChart {
  id: string
  context: string
}

interface NetdataChartsResponse {
  charts: Record<string, NetdataChart>
}

interface NetdataDataResponse {
  labels: string[]
  data: (number | null)[][]
  units?: string
}

let chartsPromise: Promise<NetdataChartsResponse> | null = null

/** The agent's chart catalog, fetched once and reused; cleared on failure so a later call retries. */
function chartsIndex(): Promise<NetdataChartsResponse> {
  if (!chartsPromise) {
    chartsPromise = fetch(`${NETDATA_BASE}/api/v1/charts`).then(response => {
      if (!response.ok) throw new Error(`Netdata charts list returned HTTP ${response.status}`)
      return response.json() as Promise<NetdataChartsResponse>
    })
    chartsPromise.catch(() => {
      chartsPromise = null
    })
  }
  return chartsPromise
}

/** The first chart id serving the given context, discovered from the live agent rather than guessed from a device or interface name. */
async function chartIdForContext(context: string): Promise<string> {
  const index = await chartsIndex()
  const match = Object.values(index.charts).find(chart => chart.context === context)
  if (!match) throw new Error(`Netdata has no chart for context ${context}`)
  return match.id
}

const timeFormat = new Intl.DateTimeFormat('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })

/**
 * A Netdata chart's recent window, served in the same row shape TrendChart already reads.
 * `dimensionLabels` renames a served dimension (Netdata's own short names, e.g. "reads") to the
 * reading name the page shows (e.g. "Read"); an unlisted dimension keeps its Netdata name.
 */
export async function fetchNetdataHistory(context: string, dimensionLabels: Record<string, string> = {}, windowSeconds = 900, points = 30): Promise<Envelope> {
  const chartId = await chartIdForContext(context)
  const url = `${NETDATA_BASE}/api/v1/data?chart=${encodeURIComponent(chartId)}&after=-${windowSeconds}&points=${points}&format=json&group=average`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Netdata data for ${chartId} returned HTTP ${response.status}`)
  const body = await response.json() as NetdataDataResponse
  const dimensions = body.labels.slice(1)
  const sampleClocks = body.data.map(point => timeFormat.format(new Date((point[0] as number) * 1000)))
  const rows: SeriesRow[] = dimensions.map((dimension, index) => {
    const values = body.data.map(point => point[index + 1])
    const latest = values.length ? values[values.length - 1] : null
    return {
      metric: dimensionLabels[dimension] ?? dimension,
      unit: body.units ?? '',
      sample_clocks: sampleClocks,
      values,
      latest_value: latest,
      latest_value_state: 'good',
    }
  })
  return { service_version: 'netdata-live', ok: true, rows, returned: rows.length, available: rows.length, offset: 0, complete: true, next_offset: null }
}
