import { dehydrate, QueryClient, type QueryFunction, type QueryKey } from '@tanstack/react-query'
import { prerenderRoute } from '@/core/runtime/prerender'
import { fetchResponse } from '@/core/runtime/useApiRows'
import '../../area_registry'
import { axonRequest } from '../../pages/axon/data/useAxonView'
import { request as engramRequest, type Collection, type Envelope } from '../../pages/engram/features/library/api'
import { SETTINGS_KEY } from '../../pages/engram/features/settings/api'
import { agentActivityRequest, COMMON_REQUESTS } from '../../pages/palimpsest/data/liveRequests'
import { USAGE_RANGE_ROUTES, usageRangeRequest } from '../../pages/palimpsest/data/usageRequests'
import showcaseRange from '../../pages/palimpsest/config/showcase-range.json'
import { synapseRequest, type ServedProject } from '../../pages/synapse/data/liveApi'
import { OPERATOR_SESSION_PATH } from '../../pages/synapse/boards/OperatorSession'
import paths from '../../../config/paths.json'

const ORIGIN = 'http://127.0.0.1'
const AXON_VIEWS = ['headline', 'by-outcome', 'by-family', 'by-tool', 'daily', 'manifests', 'script-effect-paths', 'script-runs'] as const
const NOOP_SIGNAL = new AbortController().signal

async function seedQuery<T>(client: QueryClient, queryKey: QueryKey, queryFn: QueryFunction<T>): Promise<T> {
  try {
    return await client.fetchQuery({ queryKey, queryFn })
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error)
    throw new Error(`SSR seed query failed for key=${JSON.stringify(queryKey)}: ${detail}`)
  }
}

async function findSharedLibrary(signal: AbortSignal): Promise<Collection | null> {
  const page = await engramRequest<Envelope<Collection> & { shared_library: Collection | null }>('/api/collections?limit=1', signal)
  return page.shared_library ?? null
}

function prefetchApi(client: QueryClient, path: string) {
  return seedQuery(client, ['api-response', path], ({ signal }) => fetchResponse(path, signal))
}

async function seedEngram(route: string, client: QueryClient): Promise<void> {
  await Promise.all([
    seedQuery(client, ['engram', 'collections', 0], ({ signal }) => engramRequest('/api/collections?offset=0', signal)),
    seedQuery(client, ['engram', 'health'], ({ signal }) => engramRequest('/api/health', signal)),
    seedQuery(client, ['engram', 'shared-library'], ({ signal }) => findSharedLibrary(signal)),
  ])
  const shared = client.getQueryData<Collection | null>(['engram', 'shared-library'])
  const runsPromise = shared?.collection_id != null
    ? seedQuery(
      client,
      ['engram', 'index-run', shared.collection_id],
      ({ signal }) => engramRequest(`/api/collections/${shared.collection_id}/index-runs`, signal),
    )
    : Promise.resolve()

  if (route === '/engram') {
    await Promise.all([
      runsPromise,
      seedQuery(client, ['engram', 'knowledge-audit'], ({ signal }) => engramRequest('/api/knowledge-audit', signal)),
      seedQuery(client, ['engram', 'entities', 'overview'], ({ signal }) => engramRequest('/api/entities?limit=8', signal)),
      seedQuery(client, ['engram', 'overview', 'processing'], ({ signal }) => engramRequest('/api/processing?limit=5', signal)),
      seedQuery(client, ['engram', 'retrieval', 'quality'], ({ signal }) => engramRequest('/api/retrieval/quality', signal)),
      seedQuery(client, ['engram', 'retrieval', 'problems'], ({ signal }) => engramRequest('/api/retrieval/problems?status=open&limit=25', signal)),
    ])
  } else if (route === '/engram/library') {
    await Promise.all([
      runsPromise,
      shared?.collection_id != null
        ? seedQuery(
          client,
          ['engram', 'documents', shared.collection_id, 0],
          ({ signal }) => engramRequest(`/api/collections/${shared.collection_id}/documents?offset=0`, signal),
        )
        : Promise.resolve(),
    ])
  } else if (route === '/engram/knowledge') {
    await Promise.all([
      seedQuery(client, ['engram', 'entities', '', 'all', 0], ({ signal }) => engramRequest('/api/entities?limit=25&offset=0', signal)),
      seedQuery(client, ['engram', 'knowledge-audit'], ({ signal }) => engramRequest('/api/knowledge-audit', signal)),
      seedQuery(client, ['engram', 'retrieval', 'quality'], ({ signal }) => engramRequest('/api/retrieval/quality', signal)),
      seedQuery(client, ['engram', 'retrieval', 'problems'], ({ signal }) => engramRequest('/api/retrieval/problems?status=open&limit=25', signal)),
    ])
  } else if (route === '/engram/relationships') {
    await Promise.all([
      seedQuery(client, ['engram', 'relationships', 'totals', 'all'], async ({ signal }) => {
        const readBasis = (basis?: 'observed' | 'inferred') => {
          const params = new URLSearchParams({ limit: '1' })
          if (basis) params.set('basis', basis)
          return engramRequest<Envelope<unknown>>(`/api/relationships?${params}`, signal)
        }
        const [every, observed, inferred] = await Promise.all([readBasis(), readBasis('observed'), readBasis('inferred')])
        return { every: every.available, observed: observed.available, inferred: inferred.available }
      }),
      seedQuery(client, ['engram', 'relationships', { relation: '', query: '', basis: 'any', collection: 'all' }, 0], ({ signal }) => engramRequest('/api/relationships?limit=25&offset=0', signal)),
    ])
  } else if (route === '/engram/processing') {
    await Promise.all([
      runsPromise,
      seedQuery(
        client,
        ['engram', 'processing', 'all', 0, 0, 0],
        ({ signal }) => engramRequest('/api/processing?limit=50&offset=0&retries_limit=50&retries_offset=0&failures_limit=50&failures_offset=0', signal),
      ),
      seedQuery(client, ['engram', 'shared-library', 'processing'], ({ signal }) => findSharedLibrary(signal)),
    ])
  } else if (route === '/engram/audit') {
    await Promise.all([
      runsPromise,
      seedQuery(client, ['engram', 'knowledge-audit'], ({ signal }) => engramRequest('/api/knowledge-audit', signal)),
    ])
  } else if (route === '/engram/settings') {
    await seedQuery(client, [...SETTINGS_KEY], ({ signal }) => engramRequest('/api/settings', signal))
  }
  await runsPromise
}

async function seedRouteQueries(route: string, client: QueryClient): Promise<boolean> {
  if (route === '/axon') {
    await Promise.all(AXON_VIEWS.map((view) => prefetchApi(client, axonRequest(view))))
    return true
  }
  if (route === '/myelindrite') {
    await Promise.all([
      prefetchApi(client, OPERATOR_SESSION_PATH),
      prefetchApi(client, synapseRequest('projects', 'list')),
      prefetchApi(client, synapseRequest('agents', 'roster', { project_path: null, activity_group: null, only_online: true, page_size: 100 })),
      prefetchApi(client, synapseRequest('fleet', 'terminal-frames', { project_path: null })),
      prefetchApi(client, synapseRequest('fleet', 'terminal-inventory', undefined)),
      prefetchApi(client, synapseRequest('fleet', 'terminal-history', { project_path: null, limit: 8 })),
      prefetchApi(client, synapseRequest('fleet', 'terminal-panes', { project_path: null })),
      prefetchApi(client, synapseRequest('fleet', 'summary', { project_path: null })),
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
  if (route === '/synapse') {
    const projectsPath = synapseRequest('projects', 'list')
    await Promise.all([
      prefetchApi(client, OPERATOR_SESSION_PATH),
      prefetchApi(client, '/upstream/synapse/api/synapse/fleet?view=health'),
      prefetchApi(client, projectsPath),
      prefetchApi(client, synapseRequest('thread', 'messages', { project_path: null, page: undefined, page_size: 100, response_requested: undefined })),
    ])
    const registry = client.getQueryData<{ projects?: readonly ServedProject[] }>(['api-response', projectsPath])
    const online = (registry?.projects ?? []).filter((project) => (project.active_agents ?? 0) > 0)
    await Promise.all(online.map((project) =>
      prefetchApi(client, synapseRequest('agents', 'roster', { project_path: project.project_path, only_online: true, page_size: 100 })),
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
  if (route === '/engram' || route.startsWith('/engram/')) {
    await seedEngram(route, client)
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
