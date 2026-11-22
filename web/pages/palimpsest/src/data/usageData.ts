import api from '../../config/api.json'
import usage from '../../config/data/post_api/usage.json'
import { selectCapture } from './capture'

export interface UsageSummaryRow {
  from_date: string | null
  to_date: string | null
  tracked_tokens: number | null
  events: number | null
  cost_usd: number | null
  cache_savings_usd: number | null
  sources: number | null
  projects: number | null
  priced_models: number | null
}

interface SummaryResponse { rows: UsageSummaryRow[] }

/** The summary capture selected by its configured SQL response path. */
export function usageSummary(): SummaryResponse {
  return selectCapture(usage, api.captures['usage-summary'].keys) as SummaryResponse
}
