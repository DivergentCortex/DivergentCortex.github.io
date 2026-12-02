import paths from '../../../../../config/paths.json'
import type { AreaId, Envelope } from './types'

const captures: Record<string, string[]> = paths.pages.telemetry.captures
const dataPaths: Record<string, string> = paths.pages.telemetry.data
const fileCache = new Map<string, Promise<unknown>>()
const requestLines = new Map<string, string>()
const illustrativeRoutes = new Map<string, string>()

/** One history read per metric the view holds, in the order the page draws them. GPU's own temp
 * and power history moved to the GPU page's own route list below - Overview keeps only VRAM, as
 * a glance at what is held, not a second copy of the GPU page's detail. */
export const HISTORY_ROUTES = ['history_vram_mb', 'history_cpu_threads', 'history_memory_mb', 'history_disk_io', 'history_network_mbps'] as const

/** The CPU page's own reads, captured from Netdata. */
const CPU_ROUTES = ['cpu_now', 'cpu_cores', 'history_cpu_threads', 'history_cpu_total', 'history_cpu_time', 'history_cpu_load', 'history_cpu_pressure', 'history_cpu_run_queue', 'history_cpu_events', 'history_cpu_forks'] as const

/** The GPU-detail page's own history reads, beyond the ones Overview already carries. */
const GPU_HISTORY_ROUTES = ['history_gpu_sm_percent', 'history_gpu_mem_ctrl_percent', 'history_gpu_encoder_percent', 'history_gpu_decoder_percent', 'history_pcie_bandwidth', 'history_pcie_bandwidth_percent'] as const

/** The Disk page's own reads: df, du and journal captures, and Netdata's disk I/O. */
const DISK_ROUTES = ['disk_space', 'disk_folders_root', 'disk_folders_home', 'disk_incidents_daily', 'disk_incident_sources',
  'history_disk_daily', 'history_disk_io', 'history_disk_util', 'history_disk_latency', 'history_disk_backlog'] as const

/** The reads behind the header every area shows: CPU, its temperature, RAM, disk, VRAM, GPU temperature and runtimes. */
export const HEADER_ROUTES = ['summary', 'runtimes', 'cpu_now', 'sensors', 'memory', 'disk_now'] as const

/** The routes each area reads, the header's reads first. */
export const AREA_ROUTES: Record<AreaId, readonly string[]> = {
  overview: [...HEADER_ROUTES, 'network', ...HISTORY_ROUTES],
  cpu: [...HEADER_ROUTES, ...CPU_ROUTES],
  disk: [...HEADER_ROUTES, ...DISK_ROUTES],
  gpu: [...HEADER_ROUTES, 'gpu', 'vram', 'vram_processes', 'gpu_spec', 'history_gpu_temp_c', 'history_power_w', 'history_vram_mb', ...GPU_HISTORY_ROUTES],
  thermals: [...HEADER_ROUTES, 'fans', 'fan_history'],
  processes: [...HEADER_ROUTES, 'top_cpu', 'gpu_processes', 'memory_processes', 'vram_processes'],
  lab: [...HEADER_ROUTES, 'llama_server', 'models'],
}

interface CaptureDocument {
  requests?: Record<string, string>
  illustrative?: { note?: string; slices?: string[] }
  [slice: string]: unknown
}

function fetchDocument(group: string): Promise<unknown> {
  const existing = fileCache.get(group)
  if (existing) return existing
  const registered = dataPaths[group]
  if (!registered) return Promise.reject(new Error(`No registered data file for ${group}`))
  const url = new URL('../../../' + registered, window.location.href).href
  const promise = fetch(url, { cache: 'no-store' }).then(response => {
    if (!response.ok) throw new Error(`Data file ${group} returned HTTP ${response.status}`)
    return response.json()
  })
  promise.catch(() => fileCache.delete(group))
  fileCache.set(group, promise)
  return promise
}

/** A route's served envelope from its captured data file, keys and values untouched. */
export async function loadRoute(routeId: string): Promise<Envelope> {
  const location = captures[routeId]
  if (!location) return { error: { code: 'not_configured', message: `Route ${routeId} has no configured capture` } }
  const [group, slice] = location
  const document = (await fetchDocument(group)) as CaptureDocument
  const request = document.requests?.[slice]
  if (typeof request === 'string') requestLines.set(routeId, request)
  if (document.illustrative?.slices?.includes(slice)) illustrativeRoutes.set(routeId, document.illustrative.note ?? 'Illustrative data')
  if (!(slice in document)) throw new Error(`Data file ${group} is missing ${slice}`)
  return document[slice] as Envelope
}

export function requestLine(routeId: string): string | undefined {
  return requestLines.get(routeId)
}

/** The note a fixture carries when it marks this route's slice as hand-written illustrative data, or null. */
export function illustrativeNote(routeId: string): string | null {
  return illustrativeRoutes.get(routeId) ?? null
}
