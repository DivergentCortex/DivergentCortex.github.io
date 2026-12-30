import { dehydrate, QueryClient, type QueryFunction, type QueryKey } from '@tanstack/react-query'
import { prerenderRoute } from '@/core/runtime/prerender'
import { fetchResponse } from '@/core/runtime/useApiRows'
import '../../area_registry'
import { awlwriteRequest } from '../../pages/awlwrite/data/useAwlwriteView'
import { agentActivityRequest, COMMON_REQUESTS } from '../../pages/palimpsest/data/liveRequests'
import { USAGE_RANGE_ROUTES, usageRangeRequest } from '../../pages/palimpsest/data/usageRequests'
import showcaseRange from '../../pages/palimpsest/config/showcase-range.json'
import { linchmootRequest, type ServedProject } from '../../pages/linchmoot/data/liveApi'
import { OPERATOR_SESSION_PATH } from '../../pages/linchmoot/boards/OperatorSession'
import paths from '../../../config/paths.json'

const ORIGIN = 'http://127.0.0.1'
const AWLWRITE_VIEWS = ['headline', 'by-outcome', 'by-family', 'by-tool', 'daily', 'manifests', 'script-effect-paths', 'script-runs'] as const
const NOOP_SIGNAL = new AbortController().signal

async function seedQuery<T>(client: QueryClient, queryKey: QueryKey, queryFn: QueryFunction<T>): Promise<T> {
  try {
    return await client.fetchQuery({ queryKey, queryFn })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new Error(`SSR seed query failed for key=${JSON.stringify(queryKey)}: ${detail}`)
  }
}

function prefetchApi(client: QueryClient, path: string) {
  return seedQuery(client, ['api-response', path], ({ signal }) => fetchResponse(path, signal))
}

async function seedRouteQueries(route: string, client: QueryClient): Promise<boolean> {
  if (route === '/awlwrite') {
    await Promise.all(AWLWRITE_VIEWS.map((view) => prefetchApi(client, awlwriteRequest(view))))
    return true
  }
  if (route === '/myelindrite') {
    await Promise.all([
      prefetchApi(client, OPERATOR_SESSION_PATH),
      prefetchApi(client, linchmootRequest('projects', 'list')),
      prefetchApi(client, linchmootRequest('agents', 'roster', { project_path: null, activity_group: null, only_online: true, page_size: 100 })),
      prefetchApi(client, linchmootRequest('fleet', 'terminal-frames', { project_path: null })),
      prefetchApi(client, linchmootRequest('fleet', 'terminal-inventory', undefined)),
      prefetchApi(client, linchmootRequest('fleet', 'terminal-history', { project_path: null, limit: 8 })),
      prefetchApi(client, linchmootRequest('fleet', 'terminal-panes', { project_path: null })),
      prefetchApi(client, linchmootRequest('fleet', 'summary', { project_path: null })),
    ])
    return true
  }
  if (route === '/telemetry') {
    const captureUrl = new URL(`/${paths.pages.telemetry.data.showcase}`, ORIGIN).href
    await seedQuery(client, ['showcase-telemetry'], async () => {
      const response = await fetch(captureUrl, { signal: NOOP_SIGNAL })
      if (!response.ok) throw new Error(`Telemetry showcase capture unavailable during prerender (status ${response.status} at ${captureUrl}).`)
      return response.json() as Promise<Record<string, unknown>>
    })
    return true
  }
  if (route === '/linchmoot') {
    const projectsPath = linchmootRequest('projects', 'list')
    await Promise.all([
      prefetchApi(client, OPERATOR_SESSION_PATH),
      prefetchApi(client, '/upstream/linchmoot/api/linchmoot/fleet?view=health'),
      prefetchApi(client, projectsPath),
      prefetchApi(client, linchmootRequest('thread', 'messages', { project_path: null, page: undefined, page_size: 100, response_requested: undefined })),
    ])
    const registry = client.getQueryData<{ projects?: readonly ServedProject[] }>(['api-response', projectsPath])
    const online = (registry?.projects ?? []).filter((project) => (project.active_agents ?? 0) > 0)
    await Promise.all(online.map((project) =>
      prefetchApi(client, linchmootRequest('agents', 'roster', { project_path: project.project_path, only_online: true, page_size: 100 })),
    ))
    return true
  }
  if (route === '/palimpsest') {
    const range = { from: showcaseRange.from, to: showcaseRange.to }
    const common = [
      COMMON_REQUESTS.health,
      COMMON_REQUESTS['usage-daily-state'],
      COMMON_REQUESTS['claude-alerts'],
      COMMON_REQUESTS['claude-token-check-alerts'],
      COMMON_REQUESTS['cap-forensics-weekly'],
      COMMON_REQUESTS['claude-usage-latest'],
      agentActivityRequest({}),
      `/upstream/palimpsest/api/forensics?${new URLSearchParams({ view: 'block-composition', from: range.from, to: range.to })}`,
      `/upstream/palimpsest/api/usage?${new URLSearchParams({ view: 'projects', from: range.from, to: range.to })}`,
      `/upstream/palimpsest/api/usage?${new URLSearchParams({ view: 'daily-by-lane-series', from: range.from, to: range.to })}`,
      `/upstream/palimpsest/api/usage?${new URLSearchParams({ view: 'models', from: range.from, to: range.to })}`,
      ...USAGE_RANGE_ROUTES.map((item) => usageRangeRequest(item, range)),
    ]
    await Promise.all([...new Set(common)].map((path) => prefetchApi(client, path)))
    return true
  }
  return false
}

export interface PrerenderResult {
  html: string
  dehydratedState?: unknown
}

/**
 * Draws a showcase route into HTML, pre-seeding TanStack Query for workspace demos so
 * the initial HTML already carries finished figures, tables and controls.
 */
export async function prerenderShowcaseRoute(path: string): Promise<PrerenderResult> {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
  const seeded = await seedRouteQueries(path, client)
  if (seeded) {
    for (const query of client.getQueryCache().getAll()) {
      if (query.state.status !== 'success' || query.state.data === undefined) {
        const detail = query.state.error instanceof Error ? query.state.error.message : String(query.state.error ?? 'missing data')
        throw new Error(`SSR seed check failed on route ${path} for key=${JSON.stringify(query.queryKey)} status=${query.state.status}: ${detail}`)
      }
    }
  }
  const html = await prerenderRoute(path, client)
  return seeded ? { html, dehydratedState: dehydrate(client) } : { html }
}
