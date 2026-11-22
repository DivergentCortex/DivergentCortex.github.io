export type AreaId = 'usage' | 'quotas' | 'archive' | 'pipeline' | 'system'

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

export interface UsageDailyStateRow {
  refreshed_at?: string | null
  refreshed_age_seconds?: number | null
  usage_rows?: number | null
  token_days?: number | null
  store_state?: string | null
}

export interface ProjectUsageRow {
  project: string | null
  events?: number | null
  tracked_tokens?: number | null
  cost_usd?: number | null
  unpriced_tracked_tokens?: number | null
  project_rank?: number | null
  range_tracked_tokens?: number | null
  share_pct?: string | null
}

export interface UsageCalendarRow {
  local_date: string
  tracked_tokens: number | null
  intensity_band: number | null
  is_busiest_day?: boolean | null
  busiest_day_tracked_tokens?: number | null
}

export interface UsageFlowRow {
  source: string | null
  provider?: string | null
  exact_model: string | null
  events?: number | null
  tracked_tokens: number | null
}

export interface UsageModelStreamRow {
  provider?: string | null
  exact_model: string | null
  model_rank?: number | null
  range_tracked_tokens?: number | null
  local_date: string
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

export interface ClaudeLiveLimitRow {
  sampled_at_local?: string | null
  sampled_age_seconds?: number | null
  five_hour_used_percentage?: number | null
  five_hour_resets_at_local?: string | null
  seven_day_used_percentage?: number | null
  seven_day_resets_at_local?: string | null
}

export interface CortexSessionRow {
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
  adapter_state?: string | null
  freshness?: string | null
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
}

export interface ChartOrModalSpec {
  kind: 'area' | 'hstack' | 'hbars' | 'sankey' | 'calendar' | 'river' | 'rose' | 'gauges' | 'weeks' | 'dual' | 'table' | 'fields'
  sig: string
  title: string
  units: string
  help: string
  harness: string
  range?: string
  height?: string
  stack?: boolean
  max?: number
  color?: string
  fmt?: (v: number | null | undefined) => string
  cats?: string[]
  values?: (number | null)[]
  series?: Array<{ name: string; color: string; data: (number | null)[]; dashed?: boolean; noFill?: boolean }>
  nodes?: Array<{ name: string; itemStyle?: { color: string } }>
  links?: Array<{ source: string; target: string; value: number | null }>
  points?: Array<unknown[]>
  calRange?: string[]
  items?: Array<{ name: string; value: number; color?: string }>
  grid?: string
  cols?: Array<{ label: string; align: 'left' | 'right' | 'center' }>
  rows?: ModalRow[]
  fields?: ModalField[]
  action?: ModalAction
  returned?: number | null
  next?: (point: { name?: string; series?: string; data?: unknown }) => ChartOrModalSpec | null
}

export interface TileItem {
  id: string
  title: string
  range: string
  value: string
  note: string
  valueColor: string
  help: string
  example: boolean
  exampleWhy: string
  hasMini: boolean
  hasNums: boolean
  nums: Array<{ label: string; value: string; color: string; stripe: string }>
  harness: string
  harnessColor: string
  spec: ChartOrModalSpec
  onInfo: () => void
  onOpen: () => void
}
