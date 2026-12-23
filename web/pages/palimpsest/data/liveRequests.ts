import { LIVE_OPERATIONS_ROUTES, operationsRequest } from './useOperations'
import { appendUsageFilters, USAGE_RANGE_ROUTES, usageRangeRequest, type UsageRange, type UsageRangeRoute } from './usageRequests'

export type AreaId = 'usage' | 'quotas' | 'forensics' | 'archive' | 'pipeline' | 'system'

const FORENSICS = '/upstream/palimpsest/api/forensics?view='

/** The Forensics board's provider reads: each selector whole, and the long ones again under the limit their card draws. */
export const FORENSICS_REQUESTS = {
  'quota-accounting-findings': `${FORENSICS}quota-accounting-findings&limit=500`,
  'quota-step-usage-state': `${FORENSICS}quota-step-usage-state`,
  'quota-accounting-changes': `${FORENSICS}quota-accounting-changes&limit=500`,
  'quota-cycles': `${FORENSICS}quota-cycles&limit=500`,
  'quota-cycle-models': `${FORENSICS}quota-cycle-models&limit=500`,
  'quota-cycle-models-preview': `${FORENSICS}quota-cycle-models&limit=4`,
  'quota-falls': `${FORENSICS}quota-falls&limit=500`,
  'quota-falls-preview': `${FORENSICS}quota-falls&limit=4`,
  'quota-fall-tiers': `${FORENSICS}quota-fall-tiers&limit=500`,
  'quota-fall-tiers-preview': `${FORENSICS}quota-fall-tiers&limit=4`,
  'token-check-findings': `${FORENSICS}token-check-findings&limit=500`,
  'token-check-findings-preview': `${FORENSICS}token-check-findings&limit=4`,
  'token-check-weekly': `${FORENSICS}token-check-weekly&limit=500`,
  'token-check-weekly-preview': `${FORENSICS}token-check-weekly&limit=4`,
  'frozen-price-weights': `${FORENSICS}frozen-price-weights&limit=500`,
  'frozen-price-weights-preview': `${FORENSICS}frozen-price-weights&limit=4`,
  'quota-capture-gaps-ledger': `${FORENSICS}quota-capture-gaps&limit=500`,
  'quota-capture-gaps-ledger-preview': `${FORENSICS}quota-capture-gaps&limit=4`,
  'cap-forensics-weekly-ledger': `${FORENSICS}cap-forensics-weekly&limit=500`,
  'cap-forensics-weekly-ledger-preview': `${FORENSICS}cap-forensics-weekly&limit=4`,
  'account-observations': `${FORENSICS}account-observations&limit=500`,
  'account-entitlements': `${FORENSICS}account-entitlements&limit=500`,
} as const

export type ForensicsRoute = keyof typeof FORENSICS_REQUESTS

export const FORENSICS_ROUTES = Object.keys(FORENSICS_REQUESTS) as ForensicsRoute[]

/** Route identifiers used by the board layouts and source dialogs. */
export const ROUTE_IDS = [
  'usage-summary',
  'usage-daily-state',
  'projects',
  'usage-project-daily-by-scope',
  'usage-calendar',
  'usage-flow',
  'usage-models',
  'usage-model-prices',
  'usage-daily-by-lane',
  'usage-daily-by-lane-series',
  'usage-cost-by-provider',
  'usage-cost-by-provider-series',
  'usage-day-models',
  'usage-day-models-by-date',
  'usage-daily',
  'usage-burn',
  'adapter-status',
  'component-health',
  'sweeps',
  'agent-sessions',
  'provider-usage-latest',
  'claude-rate-limits-live',
  'claude-context-sessions',
  'claude-token-check-alerts',
  'health',
  'codex-rate-limits-live',
  'claude-session-windows',
  'collector-status',
  'engine-runs',
  'ingest-failures',
  'ingest-file-state',
  'corpus-cortex-sessions',
  'corpus-coverage',
  'block-composition',
  'activity-by-agent',
  'cap-forensics-daily',
  'cap-forensics-weekly',
  'cap-forensics-intervals',
  'cap-forensics-intervals-preview',
  'quota-capture-gaps',
  'claude-usage-latest',
  'claude-alerts',
  'engine-commands',
  'source-file-changes',
  'source-keys',
  'sweeps-summary',
  'ingest-failures-summary',
  'audit-session-agent-binding',
  'audit-session-agent-binding-totals',
  'audit-title-coverage',
  'audit-subagent-metadata',
  'sweeps-summary-preview',
  'engine-commands-preview',
  'ingest-failures-summary-preview',
] as const
export type RouteId = typeof ROUTE_IDS[number]

/** Provider reads needed by each board. */
export const AREA_ROUTES: Record<AreaId, readonly RouteId[]> = {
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
    'cap-forensics-intervals-preview',
    'quota-capture-gaps',
    'claude-usage-latest',
    'claude-alerts',
    'claude-token-check-alerts',
  ],
  forensics: [
    'health',
    'usage-daily-state',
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
    'collector-status',
    'sweeps',
    'engine-runs',
    'engine-commands',
    'ingest-failures',
    'source-file-changes',
    'source-keys',
    'sweeps-summary',
    'ingest-failures-summary',
    'sweeps-summary-preview',
    'engine-commands-preview',
    'ingest-failures-summary-preview',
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
    'adapter-status',
    'collector-status',
    'claude-alerts',
    'claude-token-check-alerts',
    'engine-runs',
  ],
}


export const SNAPSHOT_REQUESTS = {
  'agent-sessions': '/api/agent?view=sessions',
  'provider-usage-latest': '/api/provider?view=latest',
  'claude-rate-limits-live': '/api/cli?view=rate-limits-live&source=claude',
  'codex-rate-limits-live': '/api/cli?view=rate-limits-live&source=codex',
  'claude-session-windows': '/api/cli?view=session-windows&source=claude',
  'claude-context-sessions': '/api/cli?view=context-sessions&source=claude',
  'cap-forensics-daily': '/api/forensics?view=cap-forensics-daily&limit=2000',
  'cap-forensics-intervals': '/api/forensics?view=cap-forensics-intervals&limit=2000',
  'cap-forensics-intervals-preview': '/api/forensics?view=cap-forensics-intervals&limit=4',
  'quota-capture-gaps': '/api/forensics?view=quota-capture-gaps',
  'corpus-cortex-sessions': '/api/corpus?view=cortex-sessions&limit=1000',
  'corpus-coverage': '/api/corpus?view=coverage',
  'usage-daily': '/api/usage?view=daily',
} as const

export type SnapshotRoute = keyof typeof SNAPSHOT_REQUESTS

export function snapshotRequest(route: SnapshotRoute): string {
  return `/upstream/palimpsest${SNAPSHOT_REQUESTS[route]}`
}

export const COMMON_REQUESTS = {
  health: '/upstream/palimpsest/api/health',
  'component-health': '/upstream/palimpsest/api/operations?view=component-health',
  'usage-daily-state': '/upstream/palimpsest/api/usage?view=daily-state',
  'claude-alerts': '/upstream/palimpsest/api/cli?view=alerts&source=claude',
  'claude-token-check-alerts': '/upstream/palimpsest/api/forensics?view=token-check-alerts',
  'claude-usage-latest': '/upstream/palimpsest/api/cli?view=usage-latest&source=claude',
  'cap-forensics-weekly': '/upstream/palimpsest/api/forensics?view=cap-forensics-weekly',
} as const

export function agentActivityRequest(filters?: Parameters<typeof appendUsageFilters>[1]): string {
  const query = new URLSearchParams({ view: 'activity-by-agent' })
  appendUsageFilters(query, filters)
  return `/upstream/palimpsest/api/agent?${query}`
}

export function formatRequestLine(route: string, project: string, range?: UsageRange): string | undefined {
  if (USAGE_RANGE_ROUTES.includes(route as UsageRangeRoute)) {
    return range?.from && range.to
      ? usageRangeRequest(route as UsageRangeRoute, { ...range, project: project === 'all projects' ? undefined : project })
      : undefined
  }
  if (route === 'activity-by-agent') {
    return agentActivityRequest({
      project: project === 'all projects' ? undefined : project,
      sources: range?.sources,
      providers: range?.providers,
      lanes: range?.lanes,
      models: range?.models,
    })
  }
  if (route === 'block-composition' && range?.from && range.to) {
    const query = new URLSearchParams({ view: 'block-composition', from: range.from, to: range.to })
    appendUsageFilters(query, {
      project: project === 'all projects' ? undefined : project,
      sources: range.sources,
      providers: range.providers,
      lanes: range.lanes,
      models: range.models,
    })
    return `/upstream/palimpsest/api/forensics?${query}`
  }
  const operationsRoute = LIVE_OPERATIONS_ROUTES.find(candidate => candidate === route)
  if (operationsRoute) return operationsRequest(operationsRoute)
  if (Object.hasOwn(SNAPSHOT_REQUESTS, route)) return snapshotRequest(route as SnapshotRoute)
  if (Object.hasOwn(FORENSICS_REQUESTS, route)) return FORENSICS_REQUESTS[route as ForensicsRoute]
  return COMMON_REQUESTS[route as keyof typeof COMMON_REQUESTS]
}
