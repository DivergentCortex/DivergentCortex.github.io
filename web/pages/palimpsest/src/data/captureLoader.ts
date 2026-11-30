import paths from '../../../../../config/paths.json'
import { selectCapture } from './capture'
import type { AreaId } from './types'

const captures: Record<string, string[]> = paths.pages.palimpsest.captures
const dataPaths: Record<string, string> = paths.pages.palimpsest.data
const fileCache = new Map<string, Promise<unknown>>()
const requestLines = new Map<string, string>()

export const AREA_ROUTES: Record<AreaId, readonly string[]> = {
  usage: [
    'health',
    'usage-summary',
    'usage-daily-state',
    'usage-daily-by-lane',
    'usage-daily-by-lane-series',
    'usage-cost-by-provider',
    'usage-cost-by-provider-series',
    'usage-day-models',
    'usage-day-models-by-date',
    'projects',
    'usage-project-daily-by-scope',
    'usage-calendar',
    'usage-flow',
    'usage-models',
    'usage-daily',
    'block-composition',
    'activity-by-agent',
    'agent-sessions',
    'claude-usage-latest',
    'claude-alerts',
    'claude-token-check-alerts',
  ],
  quotas: [
    'health',
    'usage-daily-state',
    'provider-usage-latest',
    'claude-rate-limits-live',
    'codex-rate-limits-live',
    'claude-session-windows',
    'cap-forensics-daily',
    'cap-forensics-weekly',
    'cap-forensics-intervals',
    'quota-capture-gaps',
    'claude-usage-latest',
    'claude-alerts',
    'claude-token-check-alerts',
  ],
  archive: [
    'health',
    'usage-daily-state',
    'corpus-cortex-sessions',
    'corpus-coverage',
    'claude-alerts',
    'claude-token-check-alerts',
  ],
  pipeline: [
    'health',
    'usage-daily-state',
    'adapter-status',
    'import-runs',
    'collector-status',
    'sweeps',
    'engine-runs',
    'engine-commands',
    'ingest-failures',
    'source-file-changes',
    'source-keys',
    'sweeps-summary',
    'ingest-failures-summary',
    'audit-session-agent-binding',
    'audit-session-agent-binding-totals',
    'audit-title-coverage',
    'audit-subagent-metadata',
    'claude-alerts',
    'claude-token-check-alerts',
  ],
  system: [
    'health',
    'usage-daily-state',
    'component-health',
    'claude-alerts',
    'claude-token-check-alerts',
    'engine-runs',
  ],
}

function fetchCaptureDocument(group: string): Promise<unknown> {
  const existing = fileCache.get(group)
  if (existing) return existing
  const registered = dataPaths[group]
  if (!registered) return Promise.reject(new Error(`No registered base file for ${group}`))
  const url = new URL('../../../' + registered, window.location.href).href
  const promise = fetch(url, { cache: 'no-store' }).then(response => {
    if (!response.ok) {
      throw new Error(`Capture ${group} returned HTTP ${response.status}`)
    }
    return response.json()
  })
  promise.catch(() => {
    fileCache.delete(group)
  })
  fileCache.set(group, promise)
  return promise
}

const illustrativeRoutes = new Map<string, string>()

/** The note a config file carries when it marks this route's slice as hand-edited illustrative data, or null. */
export function illustrativeNote(routeId: string): string | null {
  return illustrativeRoutes.get(routeId) ?? null
}

export async function loadCaptureRoute(routeId: string): Promise<unknown> {
  const location = captures[routeId]
  if (!location) {
    return { error: { code: 'not_configured', message: `Route ${routeId} has no configured capture` } }
  }
  const [group, ...keys] = location
  const document = await fetchCaptureDocument(group)
  if (document && typeof document === 'object' && 'requests' in document) {
    let request: unknown = document.requests
    for (const key of keys) {
      if (!request || typeof request !== 'object' || !(key in request)) {
        request = undefined
        break
      }
      request = (request as Record<string, unknown>)[key]
    }
    if (typeof request === 'string') requestLines.set(routeId, `GET ${request}`)
  }
  const marker = document && typeof document === 'object' ? (document as { illustrative?: { note?: string, slices?: string[] } }).illustrative : undefined
  if (marker?.slices?.includes(keys[0])) illustrativeRoutes.set(routeId, marker.note ?? 'Illustrative data')
  return selectCapture(document, keys)
}

export function formatRequestLine(routeId: string, _project: string): string {
  return requestLines.get(routeId) ?? `Request for ${routeId} not reported`
}
