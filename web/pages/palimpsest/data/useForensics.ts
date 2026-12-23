import { useEffect } from 'react'
import { useQueries } from '@tanstack/react-query'
import { fetchResponse } from '@/core/runtime/useApiRows'
import { logError } from '@modules/tslogger/browser'
import { FORENSICS_REQUESTS, FORENSICS_ROUTES } from './liveRequests'
import type { CaptureEnvelope } from './types'

const REFRESH_MS = 60000

/** Load the served forensic selectors, whole and previewed, without changing their response envelopes. */
export function useForensics(active: boolean) {
  const results = useQueries({ queries: FORENSICS_ROUTES.map(route => {
    const path = FORENSICS_REQUESTS[route]
    return {
      queryKey: ['api-response', path],
      queryFn: ({ signal }: { signal: AbortSignal }) => fetchResponse<CaptureEnvelope>(path, signal),
      enabled: active,
      refetchInterval: REFRESH_MS,
      retry: false,
    }
  }) })
  const data: Record<string, unknown> = {}
  const pending: Record<string, boolean> = {}
  const errors: string[] = []
  for (const [index, route] of FORENSICS_ROUTES.entries()) {
    const result = results[index]
    if (!active) continue
    const failed = result.isError || result.data?.ok === false
    data[route] = failed ? undefined : result.data
    pending[route] = result.isPending
    if (failed) errors.push(`${route}: ${result.error?.message || result.data?.error?.message || 'Request failed'}`)
  }
  const failureDetail = errors.join('; ')
  useEffect(() => {
    if (failureDetail) logError(new Error(failureDetail), { source: 'Palimpsest forensics' })
  }, [failureDetail])
  // Each card whose read failed says so itself; the strip says it once and the detail goes to the log.
  const errorText = failureDetail ? 'Some forensic reads are not served right now.' : ''
  return { data, pending, errorText }
}
