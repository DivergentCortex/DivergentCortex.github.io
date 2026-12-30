import { useEffect } from 'react'
import { logError } from '@modules/tslogger/browser'
import { useApiResponse } from '@/core/runtime/useApiRows'
import type { LedgerRow } from './types'

const AWLWRITE_ROUTE = '/upstream/linchmoot/api/linchmoot/awlwrite'

/** The page size requested from the ledger; the service accepts 1 to 200. */
export const LEDGER_PAGE_SIZE = 25

export interface LedgerQuery {
  offset: number
  search: string
  tool_name: string
  provider_family: string
  status: string
}

interface LedgerEnvelope {
  ok: boolean
  rows?: LedgerRow[]
  returned?: number
  available?: number
  complete?: boolean
  next_offset?: number | null
  error?: { code?: string; message?: string }
}

interface OperationEnvelope {
  ok: boolean
  row?: LedgerRow
  error?: { code?: string; message?: string }
}

export function ledgerRequest(query: LedgerQuery): string {
  const params = new URLSearchParams({ view: 'ledger', limit: String(LEDGER_PAGE_SIZE), offset: String(query.offset) })
  if (query.search) params.set('search', query.search)
  if (query.tool_name) params.set('tool_name', query.tool_name)
  if (query.provider_family) params.set('provider_family', query.provider_family)
  if (query.status) params.set('status', query.status)
  return `${AWLWRITE_ROUTE}?${params.toString()}`
}

export interface LedgerPage {
  rows: LedgerRow[] | null
  returned: number | null
  available: number | null
  next_offset: number | null
  pending: boolean
  failure: string | null
}

/** One page of the operation ledger. A failed read yields the failure and no rows. */
export function useAwlwriteLedger(query: LedgerQuery): LedgerPage {
  const path = ledgerRequest(query)
  const result = useApiResponse<LedgerEnvelope>(path)
  const body = result.data
  const failure = result.error?.message ?? (body && body.ok === false ? body.error?.message ?? 'Ledger read failed' : null)
  useEffect(() => {
    if (failure) logError(new Error(failure), { source: path })
  }, [failure, path])
  return {
    rows: failure ? null : body?.rows ?? null,
    returned: body?.returned ?? null,
    available: body?.available ?? null,
    next_offset: body?.next_offset ?? null,
    pending: result.isPending,
    failure,
  }
}

export interface OperationRecord {
  row: LedgerRow | null
  pending: boolean
  failure: string | null
}

/** One operation's own record; mounted only while its drilldown is open. */
export function useAwlwriteOperation(operationId: number): OperationRecord {
  const result = useApiResponse<OperationEnvelope>(`${AWLWRITE_ROUTE}?view=operation&operation_id=${operationId}`)
  const body = result.data
  const failure = result.error?.message ?? (body && body.ok === false ? body.error?.message ?? 'Operation read failed' : null)
  return { row: failure ? null : body?.row ?? null, pending: result.isPending, failure }
}
