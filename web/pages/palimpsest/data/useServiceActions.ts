import { useState } from 'react'
import { useLiveResponse } from '@/core/runtime/useApiRows'
import type { CaptureEnvelope } from './types'

export type ServiceActionName = 'restart' | 'stop' | 'acknowledge' | 'resolve'

/** How the visitor marked an alert. */
export type AlertMark = 'ack' | 'resolved'

/** The demo's operator actions. They change only what this page shows; restart and stop confirm and change nothing. */
export function useServiceActions() {
  const [alertMarks, setAlertMarks] = useState<Record<string, AlertMark>>({})
  return {
    alertMarks,
    runAction(action: ServiceActionName, key: string) {
      if (action === 'acknowledge') setAlertMarks(prev => ({ ...prev, [key]: 'ack' }))
      if (action === 'resolve') setAlertMarks(prev => ({ ...prev, [key]: 'resolved' }))
    },
  }
}

export type ServiceLogKind = 'source' | 'engine'

/** Rows a log dialog shows: the newest first, as the read serves them. */
const LOG_ROWS = '20'

/** The recent file changes of a source, or the recent runs of the engine. */
export function useServiceLog(kind: ServiceLogKind, key: string) {
  const query = new URLSearchParams(kind === 'source'
    ? { view: 'source-file-changes', source: key, limit: LOG_ROWS }
    : { view: 'engine-runs', limit: LOG_ROWS })
  const response = useLiveResponse<CaptureEnvelope>(`/upstream/palimpsest/api/operations?${query}`, 30000)
  const failed = response.isError || response.data?.ok === false
  return {
    envelope: failed ? undefined : response.data,
    pending: response.isPending,
    errorText: failed ? (response.error?.message || response.data?.error?.message || 'Request failed') : '',
  }
}
