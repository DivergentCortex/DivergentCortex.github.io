export interface UsageRange {
  from: string
  to: string
  project?: string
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
  const query = route === 'usage-calendar'
    ? new URLSearchParams({ view: 'calendar', to: range.to })
    : new URLSearchParams({ view: route === 'projects' ? 'projects' : USAGE_VIEWS[route], from: range.from, to: range.to })
  if (range.project) query.set('project', range.project)
  if (route === 'projects') query.set('top', '15')
  return `/upstream/palimpsest/api/usage?${query}`
}
