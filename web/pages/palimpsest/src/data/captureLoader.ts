import apiConfig from '../../config/api.legacy.json'
import paths from '../../../../../config/paths.json'
import { selectCapture, type CaptureLocation } from './capture'
import type { AreaId } from './types'

type CapturesMap = Record<string, CaptureLocation>
type RoutesMap = Record<string, { method?: string; path?: string | null; params?: Record<string, string> }>

const captures = apiConfig.captures as CapturesMap
const routes = apiConfig.routes as RoutesMap
const fileCache = new Map<string, Promise<unknown>>()

export const AREA_ROUTES: Record<AreaId, readonly string[]> = {
  usage: [
    'health',
    'usage-summary',
    'usage-daily-state',
    'usage-daily-by-lane',
    'usage-cost-by-provider',
    'usage-cost-by-provider-series',
    'usage-day-models',
    'projects',
    'usage-calendar',
    'usage-flow',
    'usage-models',
    'usage-daily',
    'block-composition',
    'activity-by-agent',
    'agent-sessions',
    'claude-usage-latest',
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
    'claude-token-check-alerts',
  ],
  archive: [
    'health',
    'usage-daily-state',
    'corpus-cortex-sessions',
    'corpus-coverage',
    'claude-token-check-alerts',
  ],
  pipeline: [
    'health',
    'usage-daily-state',
    'adapter-status',
    'collector-status',
    'sweeps',
    'engine-runs',
    'engine-commands',
    'ingest-failures',
    'source-file-changes',
    'source-keys',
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

function fetchCaptureDocument(relativeFile: string): Promise<unknown> {
  const existing = fileCache.get(relativeFile)
  if (existing) return existing
  const fileName = relativeFile.split('/').at(-1)
  const group = fileName?.slice(0, -'.json'.length) as keyof typeof paths.pages.palimpsest.data
  const registered = paths.pages.palimpsest.data[group]
  if (!registered) return Promise.reject(new Error(`No registered base file for ${relativeFile}`))
  const url = new URL('../../../' + registered, window.location.href).href
  const promise = fetch(url, { cache: 'no-store' }).then(response => {
    if (!response.ok) {
      throw new Error(`Capture ${relativeFile} returned HTTP ${response.status}`)
    }
    return response.json()
  })
  promise.catch(() => {
    fileCache.delete(relativeFile)
  })
  fileCache.set(relativeFile, promise)
  return promise
}

export async function loadCaptureRoute(routeId: string): Promise<unknown> {
  const location = captures[routeId]
  if (!location) {
    return { error: { code: 'not_configured', message: `Route ${routeId} has no post_api capture` } }
  }
  const document = await fetchCaptureDocument(location.file)
  return selectCapture(document, location.keys)
}

export function formatRequestLine(routeId: string, project: string): string {
  const route = routes[routeId]
  if (!route) return `route ${routeId} is not in config/api.json`
  if (!route.path) return `no v7 route yet (${routeId} is a mockup-only key)`
  const params = new URLSearchParams()
  const merged = { ...(route.params ?? {}), ...(project !== 'all projects' ? { project } : {}) }
  for (const [key, value] of Object.entries(merged)) {
    if (value != null) params.set(key, value)
  }
  const query = decodeURIComponent(params.toString())
  return `${route.method ?? 'GET'} ${route.path}${query ? '?' + query : ''}`
}
