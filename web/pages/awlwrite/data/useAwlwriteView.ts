import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { useLiveResponse } from '@/core/runtime/useApiRows'

/** The LinchMoot route that serves aWlWrite's governed-operation views. Pages read it directly, never through a Visage relay. */
const AWLWRITE_ROUTE = '/upstream/linchmoot/api/linchmoot/awlwrite'
const REFRESH_MS = 30000

export function awlwriteRequest(view: string): string {
  return `${AWLWRITE_ROUTE}?view=${view}`
}

/** The served envelope. Row keys are the v_awlwrite_activity_* column names, unchanged. */
interface AwlwriteEnvelope<Row> {
  ok: boolean
  view?: string
  rows?: Row[]
  returned?: number
  available?: number
  complete?: boolean
  error?: { code?: string; message?: string }
}

export interface AwlwriteView<Row> {
  rows: Row[] | null
  pending: boolean
  failure: string | null
  complete: boolean
  retry: () => void
}

/** One selector of GET /api/linchmoot/awlwrite. A failed read yields the failure and no rows, never stand-in values. */
export function useAwlwriteView<Row>(view: string): AwlwriteView<Row> {
  const path = awlwriteRequest(view)
  const result = useLiveResponse<AwlwriteEnvelope<Row>>(path, REFRESH_MS)
  const body = result.data
  const failure = result.error?.message ?? (body && body.ok === false ? body.error?.message ?? 'aWlWrite read failed' : null)
  useEffect(() => {
    if (failure) logError(new Error(failure), { source: path })
  }, [failure, path])
  return {
    rows: failure ? null : body?.rows ?? null,
    pending: result.isPending,
    failure,
    complete: body?.complete !== false,
    retry: () => { void result.refetch() },
  }
}
