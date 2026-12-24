import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { useLiveResponse } from '@/core/runtime/useApiRows'

/** The Synapse route that serves Axon's governed-operation views. Pages read it directly, never through a Visage relay. */
const AXON_ROUTE = '/upstream/synapse/api/synapse/axon'
const REFRESH_MS = 30000

export function axonRequest(view: string): string {
  return `${AXON_ROUTE}?view=${view}`
}

/** The served envelope. Row keys are the v_axon_activity_* column names, unchanged. */
interface AxonEnvelope<Row> {
  ok: boolean
  view?: string
  rows?: Row[]
  returned?: number
  available?: number
  complete?: boolean
  error?: { code?: string; message?: string }
}

export interface AxonView<Row> {
  rows: Row[] | null
  pending: boolean
  failure: string | null
  complete: boolean
  retry: () => void
}

/** One selector of GET /api/synapse/axon. A failed read yields the failure and no rows, never stand-in values. */
export function useAxonView<Row>(view: string): AxonView<Row> {
  const path = axonRequest(view)
  const result = useLiveResponse<AxonEnvelope<Row>>(path, REFRESH_MS)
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
