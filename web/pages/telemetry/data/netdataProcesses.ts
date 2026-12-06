import type { Envelope } from './types'

export const PROCESSES_PATH = '/upstream/telemetry/api/v1/function?function=processes'

export interface NetdataProcessResponse {
  columns?: Record<string, { index: number }>
  data?: readonly (readonly unknown[])[]
  status?: number
  errorMessage?: string
}

const TOP_PROCESS_COUNT = 10

/** Netdata's live process function returns one table. Its column indexes may vary by installation. */
export function rankedProcesses(response: NetdataProcessResponse | undefined, metric: 'CPU' | 'Resident'): Envelope {
  const pidIndex = response?.columns?.PID?.index
  const nameIndex = response?.columns?.Cmd?.index
  const metricIndex = response?.columns?.[metric]?.index
  if (response?.status && response.status !== 200 || !Array.isArray(response?.data)
    || typeof pidIndex !== 'number' || typeof nameIndex !== 'number' || typeof metricIndex !== 'number') {
    return { error: { code: 'netdata_processes_unavailable',
      message: response?.errorMessage ?? `Netdata did not return live process readings for ${metric === 'CPU' ? 'CPU' : 'resident memory'}.` } }
  }
  const processes = response.data.flatMap(row => {
    if (!Array.isArray(row)) return []
    const pid: unknown = row[pidIndex]
    const name: unknown = row[nameIndex]
    const value: unknown = row[metricIndex]
    if (typeof pid !== 'number' || !Number.isSafeInteger(pid) || pid < 1 || typeof name !== 'string'
      || typeof value !== 'number' || !Number.isFinite(value) || value < 0) return []
    return [{ PID: pid, Cmd: name, [metric]: value, chartLabel: `${name} (${pid})`, value }]
  })
  return { rows: processes.sort((left, right) => right.value - left.value || left.PID - right.PID).slice(0, TOP_PROCESS_COUNT) }
}
