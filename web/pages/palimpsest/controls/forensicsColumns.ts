import type { ForensicsColumn } from './forensicsSpecs'

/** The served columns each Forensics evidence table lists, by selector. Every key is the view column, character for character. */
export const FINDINGS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'first_cycle_started_local_date' },
  { key: 'last_cycle_started_local_date' },
  { key: 'direction', kind: 'label', stateKey: 'finding_value_state' },
  { key: 'finding_state', kind: 'label', stateKey: 'finding_value_state' },
  { key: 'cycles', kind: 'count', align: 'right' },
  { key: 'has_open_cycle' },
  { key: 'change_percent', kind: 'percent', align: 'right' },
  { key: 'frozen_change_percent', kind: 'percent', align: 'right' },
  { key: 'reference_change_percent', kind: 'percent', align: 'right' },
  { key: 'frozen_reference_change_percent', kind: 'percent', align: 'right' },
  { key: 'api_list_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'frozen_weight_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'measurable_points', kind: 'count', align: 'right' },
]

export const CHANGES_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'cycle_started_local_date' },
  { key: 'change_state', kind: 'label', stateKey: 'change_value_state' },
  { key: 'change_persistence', kind: 'label' },
  { key: 'measurable_points', kind: 'count', align: 'right' },
  { key: 'api_list_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'frozen_weight_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'change_ratio', kind: 'ratio', align: 'right' },
  { key: 'frozen_change_ratio', kind: 'ratio', align: 'right' },
  { key: 'reference_change_ratio', kind: 'ratio', align: 'right' },
  { key: 'change_percent', kind: 'percent', align: 'right' },
  { key: 'reference_change_percent', kind: 'percent', align: 'right' },
  { key: 'top_model' },
  { key: 'previous_top_model' },
]

export const CYCLES_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'cycle_started_local_date' },
  { key: 'cycle_start_kind', kind: 'label' },
  { key: 'efficiency_state', kind: 'label' },
  { key: 'points_gained', kind: 'count', align: 'right' },
  { key: 'measurable_points', kind: 'count', align: 'right' },
  { key: 'measurable_total_tokens', kind: 'count', align: 'right' },
  { key: 'tokens_per_point', kind: 'count', align: 'right' },
  { key: 'api_list_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'frozen_weight_usd_per_point', kind: 'usd', align: 'right' },
  { key: 'top_model' },
]

export const FALLS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'end_ts_local' },
  { key: 'step_kind', kind: 'label', stateKey: 'step_value_state' },
  { key: 'start_week_percent', align: 'right' },
  { key: 'end_week_percent', align: 'right' },
  { key: 'week_percent_delta', align: 'right' },
  { key: 'span_minutes', align: 'right' },
  { key: 'plan_type' },
]

export const TIERS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'end_local_date' },
  { key: 'step_kind', kind: 'label' },
  { key: 'tier_state', kind: 'label', stateKey: 'tier_value_state' },
  { key: 'plan_name_before' },
  { key: 'plan_name_after' },
  { key: 'evidence_kind_before', kind: 'label' },
  { key: 'same_day_observations', kind: 'count', align: 'right' },
]

export const TOKEN_FINDINGS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'finding_kind', kind: 'label' },
  { key: 'exact_model' },
  { key: 'direction', kind: 'label', stateKey: 'finding_value_state' },
  { key: 'first_week_start_local_date' },
  { key: 'last_week_start_local_date' },
  { key: 'weeks', kind: 'count', align: 'right' },
  { key: 'finding_state', kind: 'label', stateKey: 'finding_value_state' },
  { key: 'reference_tokens', kind: 'count', align: 'right' },
  { key: 'last_observed_tokens', kind: 'count', align: 'right' },
  { key: 'local_over_provider_ratio', kind: 'ratio', align: 'right' },
]

export const TOKEN_WEEKLY_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'week_start_local_date' },
  { key: 'exact_model' },
  { key: 'messages', kind: 'count', align: 'right' },
  { key: 'text_only_state', kind: 'label', stateKey: 'text_only_value_state' },
  { key: 'text_only_median_delta_tokens', kind: 'count', align: 'right' },
  { key: 'tool_call_state', kind: 'label', stateKey: 'tool_call_value_state' },
  { key: 'tool_call_median_overhead_tokens', kind: 'count', align: 'right' },
  { key: 'thinking_state', kind: 'label', stateKey: 'thinking_value_state' },
]

export const CYCLE_MODELS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'cycle_started_local_date' },
  { key: 'exact_model' },
  { key: 'measurable_total_tokens', kind: 'count', align: 'right' },
  { key: 'measurable_api_list_usd', kind: 'usd', align: 'right' },
  { key: 'measurable_frozen_weight_usd', kind: 'usd', align: 'right' },
  { key: 'measurable_api_list_usd_share', align: 'right' },
  { key: 'measurable_unpriced_tokens', kind: 'count', align: 'right' },
  { key: 'unmeasurable_total_tokens', kind: 'count', align: 'right' },
]

export const PRICES_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'exact_model' },
  { key: 'weight_effective_from' },
  { key: 'weight_price_source', kind: 'label' },
  { key: 'input_usd_per_mtok', align: 'right' },
  { key: 'output_usd_per_mtok', align: 'right' },
  { key: 'price_periods', kind: 'count', align: 'right' },
  { key: 'is_price_changed' },
  { key: 'price_gap_days', align: 'right' },
]

export const GAPS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'provider' },
  { key: 'source' },
  { key: 'gap_started_local' },
  { key: 'gap_ended_local' },
  { key: 'gap_seconds', kind: 'count', align: 'right' },
]

export const WEEKLY_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'week_start_local_date' },
  { key: 'week_end_local_date' },
  { key: 'week_state', kind: 'label' },
  { key: 'anthropic_week_percent_peak', align: 'right' },
  { key: 'palimpsest_total_tokens', kind: 'count', align: 'right' },
  { key: 'implied_week_capacity_tokens', kind: 'count', align: 'right' },
  { key: 'days_collector_outage', kind: 'count', align: 'right' },
  { key: 'days_comparison_ready', kind: 'count', align: 'right' },
]

export const OBSERVATIONS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'observed_local_date' },
  { key: 'provider' },
  { key: 'plan_name' },
  { key: 'rate_limit_tier' },
  { key: 'week_percent_used', align: 'right' },
  { key: 'evidence_kind', kind: 'label' },
  { key: 'evidence_reference' },
]

export const ENTITLEMENTS_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'observation_id' },
  { key: 'provider' },
  { key: 'observed_local_date' },
]

export const STEP_STATE_COLUMNS: readonly ForensicsColumn[] = [
  { key: 'store_state', kind: 'label', stateKey: 'store_value_state' },
  { key: 'covered_through_local_date' },
  { key: 'uncovered_steps', kind: 'count', align: 'right' },
  { key: 'refreshed_at' },
  { key: 'refreshed_age_seconds', align: 'right' },
  { key: 'refresh_kind', kind: 'label' },
  { key: 'rows_stored', kind: 'count', align: 'right' },
  { key: 'pending_dates', kind: 'count', align: 'right' },
  { key: 'refresh_error' },
]

/** The named columns of one list, in the order a card draws them, each keeping its definition. */
function cardOf(columns: readonly ForensicsColumn[], keys: readonly string[]): readonly ForensicsColumn[] {
  return keys.flatMap(key => columns.filter(column => column.key === key))
}

/** The nine columns the accounting-change card has room for, finding first. Its row and full-table dialogs keep every column. */
export const FINDINGS_CARD_COLUMNS = cardOf(FINDINGS_COLUMNS, [
  'first_cycle_started_local_date', 'direction', 'finding_state', 'frozen_change_percent', 'frozen_reference_change_percent',
  'change_percent', 'reference_change_percent', 'cycles', 'last_cycle_started_local_date',
])

/** The nine columns the token-finding card has room for, finding first. Its row and full-table dialogs keep every column. */
export const TOKEN_FINDINGS_CARD_COLUMNS = cardOf(TOKEN_FINDINGS_COLUMNS, [
  'finding_kind', 'exact_model', 'direction', 'finding_state', 'local_over_provider_ratio',
  'reference_tokens', 'last_observed_tokens', 'weeks', 'last_week_start_local_date',
])
