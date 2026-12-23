export interface ProcessingState {
  kind: string
  kind_state?: string | null
  answer?: string | null
  explanation: string | null
  waiting_on_stage: string | null
  log_target: string | null
}

export interface StageCounter {
  key: string
  label: string
  value: number | null
  state: string | null
  threshold: number | null
}

export interface ProcessingStage {
  stage_label: string | null
  stage_state?: string | null
  stage_answer?: string | null
  unit_label?: string | null
  stage_kind?: 'pipeline' | 'telemetry' | null
  has_work?: boolean
  lead_counter_label?: string | null
  lead_counter_value?: number | null
  attention_counters?: StageCounter[] | null
  not_started_total?: number | null
  not_started_total_state?: string | null
  not_started_total_threshold?: number | null
  latest_error_summary: string | null
  show_completion_meter: boolean
  view_version: string | null
  stage: string
  log_target: string | null
  collection_id: number | null
  eligible_total: number | null
  pending_count: number | null
  queued_count: number | null
  running_count: number | null
  completed_count: number | null
  failed_count: number | null
  interrupted_count: number | null
  deferred_count: number | null
  retrying_count: number | null
  exhausted_count: number | null
  disabled_count: number | null
  completed_total: number | null
  outstanding_total: number | null
  failure_total: number | null
  eligible_total_state: string | null
  eligible_total_threshold: number | null
  pending_count_state: string | null
  pending_count_threshold: number | null
  queued_count_state: string | null
  queued_count_threshold: number | null
  running_count_state: string | null
  running_count_threshold: number | null
  completed_total_state: string | null
  completed_total_threshold: number | null
  interrupted_count_state: string | null
  interrupted_count_threshold: number | null
  failed_count_state: string | null
  failed_count_threshold: number | null
  deferred_count_state: string | null
  deferred_count_threshold: number | null
  retrying_count_state: string | null
  retrying_count_threshold: number | null
  exhausted_count_state: string | null
  exhausted_count_threshold: number | null
  disabled_count_state: string | null
  disabled_count_threshold: number | null
  outstanding_total_state: string | null
  outstanding_total_threshold: number | null
  failure_total_state: string | null
  failure_total_threshold: number | null
  next_eligible_at: string | null
  remaining_seconds: number | null
  latest_activity_at: string | null
  latest_error_code: string | null
}

interface WorkDisplay {
  stage_label: string | null
  work_label: string | null
}

export interface ProcessingWorker extends WorkDisplay {
  work_key: string
  stage: string
  log_target: string | null
  collection_id: number | null
  assigned_label: string | null
  processor: string | null
  model: string | null
  reasoning_effort: string | null
  thinking_enabled: boolean | null
  started_at: string | null
  elapsed_ms: number | null
  elapsed_seconds: number | null
  attempt_count: number | null
  retry_limit: number | null
}

export interface ProcessingProvider {
  limit_label: string | null
  cooldown_summary: string | null
  last_error_summary: string | null
  last_error_code_state: string | null
  availability_label: string | null
  last_outcome_label: string | null
  provider_id: string
  label: string | null
  transport: string | null
  model: string | null
  enabled: boolean | null
  weight: number | null
  reasoning_effort: string | null
  availability: string | null
  availability_state: string | null
  limit_summary: string | null
  cooldown_reason: string | null
  resumes_at: string | null
  remaining_cooldown_seconds: number | null
  last_attempt_at: string | null
  last_outcome: string | null
  last_error_code: string | null
  log_target: string | null
}

export interface ProcessingRetry extends WorkDisplay {
  error_summary: string | null
  error_code: string | null
  error_detail: string | null
  assigned_label: string | null
  log_target: string | null
  work_key: string
  stage: string
  collection_id: number | null
  next_eligible_at: string | null
  remaining_seconds: number | null
  retry_delay_seconds: number | null
  attempt_count: number | null
  retry_limit: number | null
  is_recoverable: boolean | null
  status_state: string | null
}

export interface ProcessingFailure extends WorkDisplay {
  error_summary: string | null
  work_key: string
  stage: string
  log_target: string | null
  collection_id: number | null
  assigned_label: string | null
  status: string
  status_state: string | null
  error_code: string | null
  error_detail: string | null
  attempt_count: number | null
  retry_limit: number | null
  is_recoverable: boolean | null
  previous_attempts: number | null
  last_attempt_at: string | null
}

export interface ProcessingWorkItem extends WorkDisplay {
  error_summary: string | null
  view_version: string | null
  stage: string
  log_target: string | null
  work_key: string
  collection_id: number | null
  collection_name: string | null
  source_id: number | null
  document_id: number | null
  document_version_id: number | null
  discovery_id: number | null
  assigned_label: string | null
  status: string
  status_state: string | null
  is_disabled: boolean | null
  attempt_count: number | null
  retry_limit: number | null
  retry_delay_seconds: number | null
  next_eligible_at: string | null
  remaining_seconds: number | null
  is_recoverable: boolean | null
  processor: string | null
  contract_version: string | null
  queued_at: string | null
  started_at: string | null
  finished_at: string | null
  elapsed_ms: number | null
  elapsed_seconds: number | null
  error_code: string | null
  error_detail: string | null
}

export interface ProviderExecution {
  log_target: string | null
  configured_total: number | null
  configured_total_state: string | null
  configured_total_threshold: number | null
  enabled_total: number | null
  enabled_total_state: string | null
  enabled_total_threshold: number | null
  available_total: number | null
  available_total_state: string | null
  available_total_threshold: number | null
  ready_count: number | null
  ready_count_state: string | null
  ready_count_threshold: number | null
  running_count: number | null
  running_count_state: string | null
  running_count_threshold: number | null
  cooling_down_count: number | null
  cooling_down_count_state: string | null
  cooling_down_count_threshold: number | null
  rate_limited_count: number | null
  rate_limited_count_state: string | null
  rate_limited_count_threshold: number | null
  disabled_count: number | null
  disabled_count_state: string | null
  disabled_count_threshold: number | null
  available_weight_total: number | null
  available_weight_total_state: string | null
  available_weight_total_threshold: number | null
}

export interface ModelUsage {
  view_version: string | null
  stage: string
  transport: string
  model: string
  resolved_model_id: string | null
  resolved_model_version: string | null
  calls_completed: number | null
  calls_failed: number | null
  calls_failed_state: string | null
  calls_failed_threshold: number | null
  calls_finished: number | null
  calls_metered: number | null
  input_tokens: number | null
  output_tokens: number | null
  average_input_tokens: number | null
  average_output_tokens: number | null
  median_output_tokens: number | null
  largest_output_tokens: number | null
  largest_output_ratio: number | null
  duration_seconds: number | null
  average_seconds: number | null
  documents: number | null
  passages: number | null
  assertions: number | null
  mentions: number | null
  attributed_output_tokens: number | null
  output_tokens_per_item: number | null
}

export interface ProviderActivity {
  usage?: ModelUsage[] | null
}

export interface ProcessingResponse {
  service_version: string | null
  view_version?: string | null
  collection_id: number | null
  state: ProcessingState
  stages: ProcessingStage[] | null
  pipeline_stages?: ProcessingStage[] | null
  request_stages?: ProcessingStage[] | null
  active_stages?: ProcessingStage[] | null
  quiet_stages?: ProcessingStage[] | null
  workers: ProcessingWorker[] | null
  providers: ProcessingProvider[] | null
  provider_execution: ProviderExecution | null
  provider_activity?: ProviderActivity | null
  retries: ProcessingRetry[] | null
  retries_returned: number
  retries_available: number
  retries_complete: boolean
  retries_next_offset?: number | null
  failures: ProcessingFailure[] | null
  failures_returned: number
  failures_available: number
  failures_complete: boolean
  failures_next_offset?: number | null
  rows: ProcessingWorkItem[]
  returned: number
  available: number
  complete: boolean
  next_offset?: number | null
}
