import type { Envelope, SeriesRow } from './types'

/** Default agent port; same-origin if Telemetry and Netdata run on the same box. */
const NETDATA_BASE = 'http://localhost:19999'

interface NetdataDataResponse {
  labels: string[]
  data: (number | null)[][]
  units?: string
}

const timeFormat = new Intl.DateTimeFormat('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })

/**
 * A Netdata chart's recent window, served in the same row shape TrendChart already reads. One
 * direct read against `chart`, Netdata's own id for it (e.g. "disk.io") - no catalog lookup, no
 * chart list, nothing of Netdata's own beyond this one data pull. `dimensionLabels` renames a
 * served dimension (Netdata's own short name, e.g. "reads") to the reading name the page already
 * shows for it (e.g. "Read"); an unlisted dimension keeps its Netdata name.
 */
export async function fetchNetdataHistory(chart: string, dimensionLabels: Record<string, string> = {}, windowSeconds = 900, points = 30): Promise<Envelope> {
  const url = `${NETDATA_BASE}/api/v1/data?chart=${encodeURIComponent(chart)}&after=-${windowSeconds}&points=${points}&format=json&group=average`
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Netdata data for ${chart} returned HTTP ${response.status}`)
  const body = await response.json() as NetdataDataResponse
  if (!body.labels || !body.data) throw new Error(`Netdata has no chart "${chart}"`)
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
