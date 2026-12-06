import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import type { CaptureEnvelope } from './types'
import { USAGE_RANGE_ROUTES, usageRangeRequest, type UsageRange } from './usageRequests'

/** Read range-bound responses without changing the provider envelopes. */
export function useUsageRange(range: UsageRange, active = true) {
  const enabled = active && Boolean(range.from && range.to)
  const results = [
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-summary', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-daily-by-lane', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-daily-by-lane-series', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-cost-by-provider', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-cost-by-provider-series', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-day-models', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-flow', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-flow-nodes', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-models', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('projects', range), 30000, enabled),
    useLiveResponse<CaptureEnvelope>(usageRangeRequest('usage-calendar', range), 30000, enabled),
  ]
  const data: Record<string, unknown> = {}
  const pending: Record<string, boolean> = {}
  const errors: string[] = []
  for (const [index, route] of USAGE_RANGE_ROUTES.entries()) {
    if (!enabled) continue
    const result = results[index]
    const failed = result.isError || result.data?.ok === false
    const message = result.error?.message || result.data?.error?.message || 'Usage request failed'
    data[route] = failed ? undefined : result.data
    pending[route] = enabled && result.isPending
    if (failed) errors.push(`${route}: ${message}`)
  }
  const errorText = errors.join('; ')
  useEffect(() => {
    if (errorText) logError(new Error(errorText), { source: 'Palimpsest Usage range' })
  }, [errorText])
  return { data, pending, errorText }
}
