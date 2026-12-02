import paths from '../../../../../config/paths.json'
import { fetchNetdataHistory } from './netdata'
import type { AreaId, Envelope } from './types'

const captures: Record<string, string[]> = paths.pages.telemetry.captures
const dataPaths: Record<string, string> = paths.pages.telemetry.data
const fileCache = new Map<string, Promise<unknown>>()
const requestLines = new Map<string, string>()
const illustrativeRoutes = new Map<string, string>()
const liveRoutesTried = new Set<string>()

/**
 * Routes with a real Netdata chart behind them, by Netdata's own chart id, taken as-is from what
 * Curt's own Netdata dashboard already shows - nothing discovered or guessed. A route here is
 * tried live first; failing that (agent unreachable, chart missing, CORS blocked), it falls
 * through to the illustrative fixture below so the page still renders. `labels` renames Netdata's
 * own dimension names to the reading names the page already shows for this route.
 */
const LIVE_ROUTES: Record<string, { chart: string; labels: Record<string, string> }> = {
  history_disk_mb_s: { chart: 'disk.io', labels: { reads: 'Read', writes: 'Write' } },
  history_pcie_bandwidth: { chart: 'nvidia_smi.pci_bandwidth', labels: {} },
}

/** One history read per metric the view holds, in the order the page draws them. GPU's own temp
 * and power history moved to the GPU page's own route list below - Overview keeps only VRAM, as
 * a glance at what is held, not a second copy of the GPU page's detail. */
export const HISTORY_ROUTES = ['history_vram_mb', 'history_cpu_percent', 'history_memory_mb', 'history_disk_mb_s', 'history_network_mbps'] as const

/** The GPU-detail page's own history reads, beyond the ones Overview already carries. */
const GPU_HISTORY_ROUTES = ['history_gpu_sm_percent', 'history_gpu_mem_ctrl_percent', 'history_gpu_encoder_percent', 'history_gpu_decoder_percent', 'history_pcie_bandwidth', 'history_pcie_bandwidth_percent'] as const

/** The routes each area reads. The header reads summary and runtimes on every area. */
export const AREA_ROUTES: Record<AreaId, readonly string[]> = {
  overview: ['summary', 'runtimes', 'cpu', 'cpu_threads', 'sensors', 'top_cpu', 'memory', 'memory_processes', 'bottleneck', 'disk', 'network', ...HISTORY_ROUTES],
  gpu: ['summary', 'runtimes', 'gpu', 'vram', 'vram_processes', 'gpu_spec', 'history_gpu_temp_c', 'history_power_w', 'history_vram_mb', ...GPU_HISTORY_ROUTES],
  thermals: ['summary', 'runtimes', 'sensors', 'fans', 'fan_history'],
  processes: ['summary', 'runtimes', 'top_cpu', 'gpu_processes', 'memory_processes', 'vram_processes'],
  lab: ['summary', 'runtimes', 'llama_server', 'models'],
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

/** Whether this route's last load came from a live Netdata read rather than the illustrative fixture. */
export function isLiveRoute(routeId: string): boolean {
  return liveRoutesTried.has(routeId)
}

/** A route's served envelope: a live Netdata read when one is registered and reachable, otherwise its fixture, keys and values untouched. */
export async function loadRoute(routeId: string): Promise<Envelope> {
  const live = LIVE_ROUTES[routeId]
  if (live) {
    try {
      const envelope = await fetchNetdataHistory(live.chart, live.labels)
      liveRoutesTried.add(routeId)
      return envelope
    } catch {
      liveRoutesTried.delete(routeId)
      // Netdata unreachable, chart missing, or CORS blocked: fall through to the fixture below.
    }
  }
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
