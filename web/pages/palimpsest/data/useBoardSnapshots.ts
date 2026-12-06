import { useEffect } from 'react'
import { useQueries } from '@tanstack/react-query'
import { fetchResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import { AREA_ROUTES, SNAPSHOT_REQUESTS, snapshotRequest, type AreaId, type SnapshotRoute } from './liveRequests'
import type { CaptureEnvelope } from './types'

export function useBoardSnapshots(area: AreaId) {
  const routes = AREA_ROUTES[area].filter((route): route is SnapshotRoute => Object.hasOwn(SNAPSHOT_REQUESTS, route))
  const results = useQueries({ queries: routes.map(route => {
    const path = snapshotRequest(route)
    return {
      queryKey: ['api-response', path],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<CaptureEnvelope>(path, signal),
      refetchInterval: 60000,
      retry: false,
    }
  }) })
  const data: Record<string, unknown> = {}
  const pending: Record<string, boolean> = {}
  const errors: string[] = []
  for (const [index, route] of routes.entries()) {
    const result = results[index]
    const failed = result.isError || result.data?.ok === false
    pending[route] = result.isPending
    if (failed) errors.push(`${route}: ${result.error?.message ?? result.data?.error?.message ?? 'Request failed'}`)
    else data[route] = result.data
  }
  const errorText = errors.join(' · ')
  useEffect(() => {
    if (errorText) logError(new Error(errorText), { source: 'Palimpsest board responses' })
  }, [errorText])
  return { data, pending, errorText }
}
