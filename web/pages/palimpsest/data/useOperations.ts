import { useEffect } from 'react'
import { useQueries } from '@tanstack/react-query'
import { fetchResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import type { CaptureEnvelope } from './types'

export const LIVE_OPERATIONS_ROUTES = [
  'adapter-status', 'collector-status', 'sweeps', 'engine-runs',
  'engine-commands', 'ingest-failures', 'source-file-changes', 'source-keys',
  'sweeps-summary', 'ingest-failures-summary', 'audit-session-agent-binding',
  'audit-session-agent-binding-totals', 'audit-title-coverage', 'audit-subagent-metadata',
  'sweeps-summary-preview', 'engine-commands-preview', 'ingest-failures-summary-preview',
] as const

/** The card previews: the same views, with the server returning only the rows a card shows. */
const PREVIEW_VIEWS: Partial<Record<string, string>> = {
  'sweeps-summary-preview': 'sweeps-summary',
  'engine-commands-preview': 'engine-commands',
  'ingest-failures-summary-preview': 'ingest-failures-summary',
}

export function operationsRequest(route: typeof LIVE_OPERATIONS_ROUTES[number]): string {
  const previewView = PREVIEW_VIEWS[route]
  const query = new URLSearchParams({ view: previewView ?? route })
  if (previewView) query.set('limit', '4')
  else if (route === 'engine-runs' || route === 'engine-commands') query.set('limit', '1000')
  return `/upstream/palimpsest/api/operations?${query}`
}

/** Load the provider's operations views without changing their response envelopes. */
export function useOperations(activeRoutes: readonly string[]) {
  const results = useQueries({ queries: LIVE_OPERATIONS_ROUTES.map(route => {
    const path = operationsRequest(route)
    return {
      queryKey: ['api-response', path],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<CaptureEnvelope>(path, signal),
      enabled: activeRoutes.includes(route),
      refetchInterval: 30000,
      retry: false,
    }
  }) })
  const data: Record<string, unknown> = {}
  const pending: Record<string, boolean> = {}
  const errors: string[] = []
  for (const [index, route] of LIVE_OPERATIONS_ROUTES.entries()) {
    const result = results[index]
    if (!activeRoutes.includes(route)) continue
    const failed = result.isError || result.data?.ok === false
    data[route] = failed ? undefined : result.data
    pending[route] = result.isPending
    if (failed) {
      const message = result.error?.message || result.data?.error?.message || 'Request failed'
      errors.push(`${route}: ${message}`)
    }
  }
  const errorText = errors.join('; ')
  useEffect(() => {
    if (errorText) logError(new Error(errorText), { source: 'Palimpsest operations' })
  }, [errorText])
  return { data, pending, errorText }
}
