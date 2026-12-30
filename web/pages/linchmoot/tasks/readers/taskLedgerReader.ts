import type { LedgerEntry, TaskDetailResponse } from '../types'

export const allLedgerEntries = 'all'

/** The ledger response supplied for one filter selection; null when the detail response supplies none for it. */
export function readLedgerView(detail: TaskDetailResponse | null, selection: string): readonly LedgerEntry[] | null {
  const bundle = detail?.ledger_bundle
  if (!bundle) return null
  return selection === allLedgerEntries ? bundle.ledger : bundle.ledger_views?.[selection] ?? null
}
