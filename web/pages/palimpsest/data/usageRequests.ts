export interface UsageRange {
  from: string
  to: string
  project?: string
  sources?: readonly string[] | null
  providers?: readonly string[] | null
  lanes?: readonly string[] | null
  models?: readonly string[] | null
}

/** Forward shared Usage filters unchanged: omitted arrays mean unfiltered, empty arrays mean zero rows. */
export function appendUsageFilters(
  query: URLSearchParams,
  filters?: Pick<UsageRange, 'project' | 'sources' | 'providers' | 'lanes' | 'models'>,
) {
  if (!filters) return
  if (filters.project) query.set('project', filters.project)
  if (filters.sources != null) query.set('sources', filters.sources.join(','))
  if (filters.providers != null) query.set('providers', filters.providers.join(','))
  if (filters.lanes != null) query.set('lanes', filters.lanes.join(','))
  if (filters.models != null) query.set('models', filters.models.join(','))
}

const USAGE_VIEWS = {
  'usage-summary': 'summary',
  'usage-daily-by-lane': 'daily-by-lane',
  'usage-daily-by-lane-series': 'daily-by-lane-series',
  'usage-cost-by-provider': 'cost-by-provider',
  'usage-cost-by-provider-series': 'cost-by-provider-series',
  'usage-day-models': 'day-models',
  'usage-flow': 'flow',
  'usage-flow-nodes': 'flow-nodes',
  'usage-models': 'models',
} as const

export type UsageRangeRoute = keyof typeof USAGE_VIEWS | 'projects' | 'usage-calendar'

export const USAGE_RANGE_ROUTES: readonly UsageRangeRoute[] = [
  'usage-summary', 'usage-daily-by-lane', 'usage-daily-by-lane-series',
  'usage-cost-by-provider', 'usage-cost-by-provider-series', 'usage-day-models',
  'usage-flow', 'usage-flow-nodes', 'usage-models', 'projects', 'usage-calendar',
]

/** Build a provider request from dates chosen by the user, without changing either date. */
export function usageRangeRequest(route: UsageRangeRoute, range: UsageRange): string {
  const view = route === 'usage-calendar' ? 'calendar' : (route === 'projects' ? 'projects' : USAGE_VIEWS[route])
  const query = new URLSearchParams({ view, from: range.from, to: range.to })
  appendUsageFilters(query, range)
  if (route === 'projects') query.set('top', '15')
  return `/upstream/palimpsest/api/usage?${query}`
}
