import type { ValueState } from '@/core/components/StateValue'
import type { ReactNode } from 'react'
import type { ChartFace, PreparedPoint } from '@/core/charts/shared/chartTypes'

export type AreaId = 'usage' | 'quotas' | 'forensics' | 'archive' | 'pipeline' | 'system'

export interface CaptureEnvelope<T = Record<string, unknown>> {
  ok?: boolean
  service_version?: string
  rows?: T[]
  returned?: number | null
  available?: number | null
  offset?: number | null
  complete?: boolean | null
  next_offset?: number | null
  error?: { code?: string; message?: string }
}

export interface HealthCapture {
  /** Served bands for the System summary lights. Illustrative in the fixture until api.health serves them. */
  engine_value_state?: string | null
  open_alerts_value_state?: string | null
  database_value_state?: string | null
  adapters_value_state?: string | null
  ok?: boolean
  database?: string | null
  now?: string | null
  open_generations?: number | null
  migrations_applied?: number | null
  latest_migration?: string | null
  last_tick_at?: string | null
  last_quota_capture_at?: string | null
  last_anthropic_capture_at?: string | null
  engine_run_id?: number | null
  engine_mode?: string | null
  engine_state?: string | null
  engine_heartbeat_age_seconds?: number | null
  engine_started_at?: string | null
  adapters_processing?: number | null
  adapters_failing?: number | null
  adapters_unavailable?: number | null
  collectors_failing?: number | null
  source_changes_24h?: number | null
  commands_pending?: number | null
  commands_orphaned?: number | null
  degraded?: boolean | null
}

export interface UsageSummaryRow {
  from_date: string | null
  to_date: string | null
  calendar_days?: number | null
  days_with_usage?: number | null
  events: number | null
  events_without_total?: number | null
  input_tokens?: number | null
  output_tokens?: number | null
  tracked_tokens: number | null
  cache_read_tokens?: number | null
  cache_savings_cache_read_tokens?: number | null
  total_tokens?: number | null
  sources: number | null
  projects: number | null
  models?: number | null
  cost_usd: number | null
  priced_tracked_tokens?: number | null
  unpriced_tracked_tokens?: number | null
  priced_models: number | null
  unpriced_models?: number | null
  cache_savings_usd: number | null
}

export interface UsageCostByProviderRow {
  local_date: string
  provider: string | null
  cost_usd: number | null
  tracked_tokens?: number | null
  unpriced_tracked_tokens?: number | null
}

/** The served per-provider series row: date-aligned arrays plus the provider totals. */
export interface UsageCostByProviderSeriesRow {
  provider: string | null
  local_dates: string[]
  cost_usd_series: (number | null)[]
  tracked_tokens_series: (number | null)[]
  unpriced_tracked_tokens_series: (number | null)[]
  provider_cost_usd: number | null
  provider_tracked_tokens: number | null
  provider_unpriced_tracked_tokens: number | null
  calendar_days: number
  days_with_usage: number
  priced_days: number
  from_date: string
  to_date: string
  contributing_daily_rows: number
  priced_daily_rows: number
  cost_operands: unknown
}

/** The served provider rows a Foundation chart harness draws, with their literal column roles. */
export interface CostProviderChartData {
  rows: UsageCostByProviderSeriesRow[]
  returned: number
  available?: number
  offset?: number
  complete: boolean
  columns: { category: 'local_dates'; series: 'provider'; value: 'cost_usd_series' }
}

/** A clicked mark: the served provider series row and the index of its aligned arrays. */
export type CostProviderPoint = PreparedPoint<UsageCostByProviderSeriesRow>

export interface UsageDailyStateRow {
  refreshed_at?: string | null
  refreshed_age_seconds?: number | null
  usage_rows?: number | null
  token_days?: number | null
  store_state?: string | null
}

export interface ProjectUsageRow {
  project: string | null
  project_name?: string | null
  events?: number | null
  tracked_tokens?: number | null
  cost_usd?: number | null
  unpriced_tracked_tokens?: number | null
  project_rank?: number | null
  range_tracked_tokens?: number | null
  share_pct?: string | null
  from_date?: string | null
  to_date?: string | null
  contributing_daily_rows?: number | null
  priced_daily_rows?: number | null
  is_remainder?: boolean | null
  projects?: number | null
  top_projects?: number | null
  is_unattributed?: boolean | null
  unattributed_sources?: string | null
  unattributed_note?: string | null
}

export interface UsageCalendarRow {
  local_date: string
  tracked_tokens: number | null
  intensity_band: number | null
  is_busiest_day?: boolean | null
  busiest_day_tracked_tokens?: number | null
  first_local_date?: string | null
  last_local_date?: string | null
}

export interface UsageFlowNodeRow {
  name: string | null
  kind: string
  view_version?: string | null
}

export interface UsageFlowRow {
  source: string | null
  provider?: string | null
  exact_model: string | null
  events?: number | null
  tracked_tokens: number | null
}

export interface UsageModelRow {
  provider?: string | null
  exact_model: string | null
  events?: number | null
  tracked_tokens?: number | null
  cost_usd: number | null
  is_priced?: boolean | null
  cost_rank?: number | null
  token_rank?: number | null
}

export interface UsageDailyRow {
  local_date?: string | null
  source?: string | null
  provider?: string | null
  exact_model?: string | null
  project?: string | null
  events?: number | null
  tracked_tokens?: number | null
  total_tokens?: number | null
  cost_usd?: number | null
}

/** The served day-to-models drill row: one model's tracked tokens inside its day. */
export interface UsageDayModelRow {
  local_date: string
  source: string | null
  provider: string | null
  exact_model: string | null
  tracked_tokens: number | null
  day_tracked_tokens: number | null
  day_models: number | null
  from_date: string
  to_date: string
  contributing_daily_rows: number | null
  day_contributing_rows: number | null
}

export interface ClaudeUsageQuotaRow {
  file_generation_id: number
  line_no: number
  bucket_key: string
  bucket_scope: string
  percent_used: number | null
  resets_at_raw: string | null
  resets_at: string | null
  resets_at_local: string | null
  resets_local_date: string | null
  resets_timezone: string | null
}

export interface ClaudeUsageWindowRow {
  file_generation_id: number
  line_no: number
  window_index: number
  window_key: string
  window_label: string
  period_hours: number
  requests: number | null
  sessions: number | null
  requests_per_session: string | null
}

export interface ClaudeUsageWindowBehaviorRow {
  file_generation_id: number
  line_no: number
  window_index: number
  behavior_index: number
  behavior_code: string
  percent: number | null
  description: string
}

export interface ClaudeUsageWindowItemRow {
  file_generation_id: number
  line_no: number
  window_index: number
  dimension: string
  item_index: number
  member: string
  member_name: string
  member_namespace: string | null
  member_origin: string
  percent: number | null
  overflow: number | null
}

/** The latest /usage reading, as api.claude_usage_latest serves it. */
export interface ClaudeUsageLatestRow {
  provider: string | null
  source: string | null
  captured_ts_local: string | null
  captured_local_date?: string | null
  captured_age_hours?: number | null
  captured_age_minutes_rem?: number | null
  plan_type?: string | null
  billing_mode?: string | null
  parse_status?: string | null
  capture_health_status?: string | null
  percent_used_session?: number | null
  resets_at_local_session?: string | null
  percent_used_week_all_models?: number | null
  resets_at_local_week_all_models?: string | null
  percent_used_week_fable?: number | null
  capped_session?: boolean | null
  capped_week_all_models?: boolean | null
  reading_since?: string | null
  last_observed_at?: string | null
}

export interface ProviderUsageRow {
  provider: string | null
  source: string | null
  capture_id?: number | null
  captured_ts_local?: string | null
  plan_type?: string | null
  parse_status?: string | null
  group_key?: string | null
  group_name?: string | null
  bucket_key?: string | null
  bucket_name?: string | null
  window_minutes?: number | null
  remaining_fraction?: number | null
  source_percent_used?: number | null
  used_percent?: number | null
  is_capped?: boolean | null
  resets_at_local?: string | null
  captured_age_seconds?: number | null
}

export interface QuotaLimitRow {
  provider: string | null
  source: string | null
  group_key?: string | null
  group_name?: string | null
  bucket_key?: string | null
  bucket_name?: string | null
  bucket_display_name?: string | null
  used_percent?: number | null
  remaining_fraction?: number | null
  resets_at_local?: string | null
  captured_ts_local?: string | null
  observation_age_minutes?: number | null
  is_observation_stale?: boolean | null
  state?: string | null
  /** The served band of used_percent: good, warning, critical or missing. */
  value_state?: string | null
  is_primary_bucket?: boolean | null
}

export interface ProviderUsageEnvelope extends CaptureEnvelope<ProviderUsageRow> {
  quota_limits?: CaptureEnvelope<QuotaLimitRow>
}

export interface CorpusCoverageRow {
  source: string
  kind?: string | null
  files?: number | null
  records?: number | null
  first_local_date?: string | null
  last_local_date?: string | null
  inventory_files?: number | null
}

export interface CollectorStatusRow {
  collector: string
  kind?: string | null
  last_run_outcome?: string | null
  last_run_state?: string | null
  since_capture_seconds?: number | null
  consecutive_failures?: number | null
  consecutive_no_readings?: number | null
  collector_state?: string | null
  freshness?: string | null
}

export interface SweepRow {
  sweep_id?: number | null
  source?: string | null
  kind?: string | null
  trigger?: string | null
  sweep_state?: string | null
  files_done?: number | null
  rows_inserted?: number | null
  files_failed?: number | null
  duration_seconds?: number | null
  finished_at?: string | null
}

export interface IngestFailureRow {
  failure_id?: number | null
  source?: string | null
  file_path?: string | null
  failed_at?: string | null
  reason?: string | null
}

/** One row of api.sweeps_summary: one source and sweep kind, with its last 24 hours. */
export interface SweepSummaryRow {
  source?: string | null
  kind?: string | null
  sweeps_total?: number | null
  sweeps_24h?: number | null
  completed_24h?: number | null
  completed_with_failures_24h?: number | null
  failed_24h?: number | null
  active_now?: number | null
  stalled_now?: number | null
  rows_inserted_24h?: number | null
  files_failed_24h?: number | null
  last_started_at?: string | null
  last_outcome?: string | null
  last_sweep_state?: string | null
  last_trigger?: string | null
  last_progress_age_seconds?: number | null
}

/** One row of api.ingest_failures_summary: one source and failure reason, with the path removed from the reason. */
export interface IngestFailureSummaryRow {
  source?: string | null
  reason_kind?: string | null
  failures_total?: number | null
  failures_24h?: number | null
  files_affected?: number | null
  first_failed_at?: string | null
  last_failed_at?: string | null
  reason_pattern?: string | null
  failures_24h_value_state?: string | null
  last_failed_age_seconds?: number | null
}

/** One row of api.audit_session_agent_binding: sessions for one provider, binding state and method. */
export interface AuditBindingRow {
  provider?: string | null
  binding_state?: string | null
  binding_method?: string | null
  is_linked?: boolean | null
  sessions?: number | null
  sessions_with_disagreement?: number | null
  newest_observed_at?: string | null
}

/** The one row of api.audit_session_agent_binding_totals. */
export interface AuditBindingTotalsRow {
  sessions_total?: number | null
  linked_sessions?: number | null
  bound_sessions?: number | null
  reconstructed_sessions?: number | null
  unresolved_sessions?: number | null
  sessions_with_disagreement?: number | null
  linked_share?: string | null
  newest_observed_at?: string | null
}

/** One row of api.audit_title_coverage: one corpus source. */
export interface AuditTitleCoverageRow {
  source?: string | null
  source_supplies_titles?: boolean | null
  conversations?: number | null
  titled_conversations?: number | null
  untitled_conversations?: number | null
  titled_share?: string | null
  lifecycle_state?: string | null
  titled_share_value_state?: string | null
  newest_observed_at?: string | null
}

/** The one row of api.audit_subagent_metadata. */
export interface AuditSubagentRow {
  cohort_sessions?: number | null
  subagent_sessions?: number | null
  named_subagent_sessions?: number | null
  unnamed_subagent_sessions?: number | null
  excluded_non_subagent_sessions?: number | null
  unclassified_sessions?: number | null
  is_classification_complete?: boolean | null
  uncovered_subagent_sessions?: number | null
  newest_sampled_at?: string | null
}

export interface EngineCommandRow {
  command_id?: number | null
  command?: string | null
  source?: string | null
  command_state?: string | null
  requested_at?: string | null
  finished_at?: string | null
  rows_inserted?: number | null
}

export interface ClaudeLiveLimitRow {
  sampled_at_local?: string | null
  sampled_age_seconds?: number | null
  five_hour_used_percentage?: number | null
  /** Served bands of the two used percentages. */
  five_hour_value_state?: string | null
  seven_day_value_state?: string | null
  five_hour_resets_at_local?: string | null
  seven_day_used_percentage?: number | null
  seven_day_resets_at_local?: string | null
}

export interface CortexSessionRow {
  /** Served by api.corpus_cortex_sessions once the backend adds it; absent today. */
  title?: string | null
  file_path?: string | null
  file_generation_id?: number | null
  file_session_id?: string | null
  session_id?: string | null
  first_ts?: string | null
  last_ts?: string | null
  first_local_date?: string | null
  cwd?: string | null
  events?: number | null
  messages?: number | null
  user_messages?: number | null
  assistant_messages?: number | null
  tool_results?: number | null
  compactions?: number | null
  models?: number | null
  last_model?: string | null
  last_provider?: string | null
  input_tokens?: number | null
  output_tokens?: number | null
  cache_read_tokens?: number | null
  cache_create_tokens?: number | null
  total_tokens?: number | null
  source_cost_usd?: number | null
}

export interface AdapterStatusRow {
  source: string
  /** Illustrative progress band; api.adapter_status does not serve it. */
  value_state?: string | null
  /** Illustrative fixture classification; api.adapter_status does not serve it. */
  lifecycle_state?: string | null
  last_ingest_at?: string | null
  kind: string
  engine_state?: string | null
  engine_run_id?: number | null
  files_discovered?: number | null
  files_done?: number | null
  percent_done?: string | number | null
  roots?: string[] | null
  indexed_lines?: number | null
  changes_24h?: number | null
  new_keys?: number | null
  missing_keys?: number | null
  failures_since_success?: number | null
  last_error?: string | null
  last_failure_at?: string | null
  current_file_path?: string | null
  since_success_seconds?: number | null
  adapter_state?: string | null
  freshness?: string | null
  freshness_value_state?: string | null
  last_error_state?: string | null
  last_error_value_state?: string | null
  last_failure_age_seconds?: number | null
}

export interface ComponentHealthRow {
  component: string
  kind?: string | null
  state?: string | null
  detail?: string | null
  last_activity_at?: string | null
}

export interface TokenCheckAlertRow {
  exact_model?: string | null
  tokenizer_version?: string | null
  tokenizer_family?: string | null
  text_only_messages?: number | null
  text_only_messages_7d?: number | null
  text_only_median_delta_tokens?: number | null
  text_only_median_shift_tokens?: number | null
  tool_call_median_overhead_tokens?: number | null
  tool_call_overhead_shift_tokens?: number | null
  alert_kind?: string | null
  observed_on?: string | null
}

export interface BlockCompositionRow {
  block_type: string | null
  blocks: number | null
  subagent_blocks?: number | null
  block_share_percent?: string | null
  text_characters?: number | null
  input_characters?: number | null
  unmeasured_blocks?: number | null
  first_local_date?: string | null
  last_local_date?: string | null
  total_blocks?: number | null
}

export interface AgentActivityWindowRow {
  source: string | null
  agent_label: string | null
  agent_id: string | null
  project?: string | null
  surface?: string | null
  attribution_states?: string | null
  window_minutes: number | null
  sessions?: number | null
  usage_events?: number | null
  tool_calls?: number | null
  tool_kinds?: number | null
  input_tokens?: number | null
  output_tokens?: number | null
  cache_read_tokens?: number | null
  total_tokens?: number | null
  tokens_per_minute?: number | null
  last_activity_at?: string | null
  last_activity_local?: string | null
}

export interface AgentActivityByAgentRow {
  source: string | null
  agent_label: string | null
  agent_id: string | null
  project?: string | null
  surface?: string | null
  attribution_states?: string | null
  sessions_5m?: number | null
  usage_events_5m?: number | null
  tool_calls_5m?: number | null
  tool_kinds_5m?: number | null
  total_tokens_5m?: number | null
  tokens_per_minute_5m?: number | null
  sessions_30m?: number | null
  usage_events_30m?: number | null
  tool_calls_30m?: number | null
  tool_kinds_30m?: number | null
  total_tokens_30m?: number | null
  tokens_per_minute_30m?: number | null
  sessions_60m?: number | null
  usage_events_60m?: number | null
  tool_calls_60m?: number | null
  tool_kinds_60m?: number | null
  total_tokens_60m?: number | null
  tokens_per_minute_60m?: number | null
  last_activity_at?: string | null
  last_activity_local?: string | null
  source_window_rows?: number | null
  /** Served activity word for the row: active, or idle when the agent made no calls in the window. */
  activity_state?: string | null
}

export interface CapForensicsDailyRow {
  local_date: string
  weekday_index?: number | null
  week_start_local_date?: string | null
  week_end_local_date?: string | null
  captures?: number | null
  filled_captures?: number | null
  first_captured_at?: string | null
  last_captured_at?: string | null
  longest_capture_gap_minutes?: string | number | null
  week_reset_in_day?: boolean | null
  anthropic_week_percent_start?: number | null
  anthropic_week_percent_end?: number | null
  anthropic_week_percent_gain?: number | null
  anthropic_week_percent_peak?: number | null
  anthropic_week_fable_percent_end?: number | null
  palimpsest_event_count?: number | null
  palimpsest_session_count?: number | null
  palimpsest_total_tokens?: number | null
  palimpsest_week_cumulative_tokens?: string | number | null
  palimpsest_tokens_per_cap_point?: string | number | null
  prior_same_weekday_date?: string | null
  prior_anthropic_week_percent_gain?: number | null
  prior_palimpsest_total_tokens?: number | null
  palimpsest_reference_cap_gain?: string | number | null
  comparison_status?: string | null
  comparison_direction?: string | null
  week_comparison_ready_day_count?: number | null
  coverage_state?: string | null
  anthropic_week_percent_end_value_state?: string | null
  anthropic_week_percent_gain_value_state?: string | null
  comparison_direction_value_state?: string | null
  first_local_date?: string | null
  last_local_date?: string | null
}

export interface CapForensicsWeeklyRow {
  week_start_local_date: string
  week_end_local_date: string
  days_with_data?: number | null
  days_captured?: number | null
  days_collector_outage?: number | null
  days_comparison_ready?: number | null
  captures?: number | null
  palimpsest_event_count?: number | null
  palimpsest_total_tokens?: number | null
  anthropic_week_percent_peak?: number | null
  anthropic_week_percent_end?: number | null
  palimpsest_tokens_per_cap_point?: string | number | null
  implied_week_capacity_tokens?: string | number | null
  week_state?: string | null
}

export interface CapForensicsIntervalRow {
  file_generation_id?: number | null
  line_no?: number | null
  start_at?: string | null
  end_at?: string | null
  start_ts_local?: string | null
  end_ts_local?: string | null
  end_local_date?: string | null
  span_minutes?: string | number | null
  week_start_local_date?: string | null
  week_end_local_date?: string | null
  start_week_percent?: number | null
  end_week_percent?: number | null
  week_percent_delta?: string | number | null
  week_reset_crossed?: boolean | null
  palimpsest_event_count?: number | null
  palimpsest_total_tokens?: number | null
  capture_gap?: boolean | null
  window_state?: string | null
}

export interface ClaudeUsageLatestCapture {
  ok?: boolean
  service_version?: string
  latest?: ClaudeUsageLatestRow | null
  /** The served response wraps each sub-list in its own completeness envelope. */
  quota?: CaptureEnvelope<ClaudeUsageQuotaRow> | ClaudeUsageQuotaRow[]
  windows?: CaptureEnvelope<ClaudeUsageWindowRow> | ClaudeUsageWindowRow[]
  window_behaviors?: CaptureEnvelope<ClaudeUsageWindowBehaviorRow>
  window_items?: CaptureEnvelope<ClaudeUsageWindowItemRow>
  /** Aliases retained for page code written before the envelope shape; absent from the served response. */
  behaviors?: ClaudeUsageWindowBehaviorRow[]
  items?: ClaudeUsageWindowItemRow[]
}

export interface ClaudeAlertRow {
  alert_kind?: string | null
  severity?: string | null
  project?: string | null
  session_id?: string | null
  detail?: string | null
  observed_at?: string | null
}

export interface CodexLiveLimitRow {
  sampled_at_local?: string | null
  sampled_age_seconds?: number | null
  rate_limit_plan_type?: string | null
  rate_limit_primary_used_percent?: number | null
  /** Served bands of the two used percentages. */
  rate_limit_primary_value_state?: string | null
  rate_limit_secondary_value_state?: string | null
  rate_limit_primary_resets_at_local?: string | null
  rate_limit_secondary_used_percent?: number | null
  rate_limit_secondary_resets_at_local?: string | null
}

export interface SeriesEntry {
  name: string
  dates: string[]
  values: (number | null)[]
}

export interface PreparedSeriesCapture {
  returned?: number | null
  available?: number | null
  complete?: boolean | null
  range?: { from: string; to: string }
  series?: SeriesEntry[]
}

export interface ModalCell {
  t: string
  /** A served provider or collector name: the cell prints in its identity colour beside its animated mark. */
  provider?: string | null
  /** The served name behind a display label, shown on hover. */
  tip?: string
  color: string
  align: 'left' | 'right' | 'center'
  bg: string
  pad: string
}

export interface ModalRow {
  bg: string
  stripe: string
  cells: ModalCell[]
  detail?: ChartOrModalSpec
}

export interface ModalField {
  label: string
  value: string
  color: string
}

export interface ModalAction {
  label: string
  confirm?: string
  done: string
  unavailable?: boolean
}

/** One section row is one served row, unchanged: quota, window, window item or window behavior. */
export type BreakdownRow =
  | ClaudeUsageQuotaRow
  | ClaudeUsageWindowRow
  | ClaudeUsageWindowItemRow
  | ClaudeUsageWindowBehaviorRow

export interface BreakdownSection {
  title: string
  note?: string
  rows: BreakdownRow[]
}

export interface UsageLaneSeriesRow {
  provider?: string
  source?: string
  usage_lane: string
  local_dates: string[]
  tracked_tokens_series: (number | null)[]
  from_date: string
  to_date: string
}

export interface ChartOrModalSpec {
  kind: 'area' | 'hstack' | 'hbars' | 'sankey' | 'calendar' | 'rose' | 'gauges' | 'weeks' | 'dual' | 'table' | 'fields' | 'chart'
  /** The Foundation chart over a card's served rows, drawn on the face asked for. */
  chart?: (face: ChartFace) => ReactNode
  sig: string
  title: string
  units: string
  help: string
  range?: string
  /** What one ranked or sliced category is, as the column header of the chart's data table. */
  categoryHeading?: string
  height?: string
  stack?: boolean
  max?: number
  color?: string
  fmt?: (v: number | null | undefined) => string
  usageLaneRows?: readonly UsageLaneSeriesRow[]
  cats?: string[]
  values?: (number | null)[]
  series?: Array<{ name: string; color: string; data: (number | null)[]; dashed?: boolean; noFill?: boolean }>
  flowNodeRows?: UsageFlowNodeRow[]
  flowRows?: UsageFlowRow[]
  nodes?: Array<{ name: string; itemStyle?: { color: string } }>
  links?: Array<{ source: string; target: string; value: number | null }>
  points?: Array<unknown[]>
  calRange?: string[]
  items?: Array<{ name: string; value: number | null; color?: string }>
  grid?: string
  /** The narrowest a table's columns stay readable; a narrower dialog scrolls the table sideways. */
  gridMinWidth?: string
  cols?: Array<{ label: string; align: 'left' | 'right' | 'center' }>
  rows?: ModalRow[]
  fields?: ModalField[]
  /** Served field values that explain a row in this chart, rendered as given under it. */
  servedNotes?: ModalField[]
  /** Grouped share lists rendered in the dialog; each row shows one served value. */
  sections?: BreakdownSection[]
  action?: ModalAction
  returned?: number | null
  available?: number | null
  complete?: boolean | null
  next?: (point: { name?: string; series?: string; data?: unknown; dataIndex?: number }) => ChartOrModalSpec | null
  /** A provider request for an on-demand drill rendered from its returned rows. */
  liveDrill?: { path: string; category: 'local_date' | 'exact_model'; plot: 'areaLine' | 'bars' }
  /** The Foundation chart rows for this spec, rendered in place of the page canvas. */
  harnessChart?: CostProviderChartData
}

export interface TileItem {
  id: string
  title: string
  range: string
  /** Optional pricing or model coverage shown in its own recessed well, never glued to dates. */
  coverage?: string
  status?: { label: string; tone: string }
  value: string
  /** The served band of the reading, drawn by Foundation StateValue. */
  valueState?: ValueState
  note: string
  help: string
  hasMini: boolean
  hasNums: boolean
  /** Spans two columns in a balanced deck. */
  wide?: boolean
  /** A Foundation chart harness plot, replacing the page canvas for this tile. */
  plot?: ReactNode
  nums: Array<{ label: string; value: string; color: string; stripe: string; provider?: string | null }>
  /** Rows the capture holds behind the figures, when the card shows fewer than that; the card says so and opens the rest. */
  numsTotal?: number | null
  /** The served explanation of a tile's row, drawn as a Foundation well under its chart. */
  servedNote?: { label: string; value: string }
  /** A read the capture does not supply: the route and the reason, shown in the unserved notice in place of the reading. */
  unserved?: string
  /** The tile's read has not settled: the card shows the loading state in place of its reading and chart. */
  loading?: boolean
  spec: ChartOrModalSpec
  onInfo: () => void
  onOpen: () => void
}
