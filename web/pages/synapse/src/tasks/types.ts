/** Field names are the captured response keys, unchanged. */

export interface TaskOwnerPresentation {
  canonical_agent_id: string
  display_name: string
  specialty: string | null
  runtime_client: string
  provider: string
  model: string
  role: string
}

export interface TaskRow {
  task_id: number
  project_path: string
  project_name: string | null
  title: string
  description: string | null
  owner_id: string | null
  lane: string | null
  milestone: string | null
  roadmap_milestone: string | null
  queue_position: number | null
  status: string
  target_phase: string | null
  artifact_path: string | null
  review_attempts: number
  created_at: string
  claimed_at: string | null
  completed_at: string | null
  priority: number
  needs_operator: boolean
  activity_at: string
  last_activity_at: string
  updated_at: string | null
  created_age: string
  updated_age: string | null
  last_activity_age: string
  age_severity: string | null
  age_severity_label: string | null
  creator_id: string
  revision_id: number
  revision_seq: number
  stage_executor_id: string | null
  stage_executor_ids: string[]
  stage_executor_presentation: string | null
  owner_presentation: TaskOwnerPresentation | null
}

export interface TaskListResponse {
  ok: boolean
  items: TaskRow[]
  page: number
  page_size: number
  total: number
}

export interface TaskListRequest {
  status: string | null
  project_path: string | null
  query: string
}

export interface TaskAttentionResponse {
  ok: boolean
  project_path: string
  counts: Record<string, number>
  presentation: { change_revision: number; change_kind: string; presentation_state: string; relative_change_label: string; operator_attention_state: string }
}

export interface TaskBoardLaneTotal { board_lane: string; task_count: number }

export interface TaskMatrixQuarter {
  project_path: string
  quarter_label: string
  quarter_ordinal: number
  matrix_session_id: number
  total_tasks: number
  resolved_tasks: number
  progress_pct: number
  is_complete: boolean
  progression_status: string
}

export interface TaskMatrixResponse {
  ok: boolean
  project_path: string
  quarters: TaskMatrixQuarter[]
  board_lane_totals: TaskBoardLaneTotal[]
}

export interface TaskFilterOptionsResponse {
  ok: boolean
  project_path: string
  statuses: string[]
  owners: string[]
  lanes: string[]
  milestones: string[]
  age_severities: string[]
}

export interface OwnershipTransfer {
  transfer_id: number
  previous_owner_id: string | null
  new_owner_id: string | null
  transferred_by_id: string | null
  transferred_at: string
  note: string | null
}

export interface TaskAccountability {
  original_builder_id: string | null
  current_owner_id: string | null
  review_executor_ids: string[]
  documentation_executor_ids: string[]
  sync_executor_ids: string[]
  resolved_at: string | null
  resolved_by_id: string | null
  ownership_transfers: OwnershipTransfer[]
}

export interface StatusHistoryRow {
  history_id: number
  previous_status: string | null
  new_status: string
  actor_id: string | null
  rationale: string | null
  revisit_trigger: string | null
  successor_task_id: number | null
  changed_at: string
}

export interface LedgerEntry {
  type: string
  label: string
  created_at: string
  author_id?: string | null
  reviewer_id?: string | null
  title?: string | null
  change_kind?: string | null
  against_revision?: string | null
  summary?: string | null
  artifact_path?: string | null
  test_evidence?: string | null
  candidate_sha?: string | null
  verdict?: string | null
}

export interface TaskReview {
  review_id: number
  verdict: string | null
  review_text: string | null
  reviewer_id: string | null
  created_at: string
  in_current_cycle: boolean
}

export interface EffectiveSpecification {
  label: string
  change_kind: string | null
  description: string | null
  artifact_path: string | null
  test_evidence: string | null
}

export interface TaskDetailResponse {
  task: TaskRow
  accountability: TaskAccountability | null
  status_history: { status_history: StatusHistoryRow[] } | null
  ledger_bundle: { current_revision: string | null; effective_specification: EffectiveSpecification | null; ledger: LedgerEntry[]; ledger_views: Record<string, LedgerEntry[]> } | null
  reviews: { reviews: TaskReview[] } | null
}

export interface AgentPerformanceRow {
  agent_persona: string | null
  project_path: string | null
  project_name: string | null
  model_provider: string | null
  tasks_completed: number | null
  reviewed_completed_tasks: number | null
  first_pass_tasks: number | null
  first_pass_rate_pct: string | null
  rework_rounds: number | null
  avg_review_iterations: string | null
  avg_completion_time: string | null
}

export interface AgentPerformanceResponse {
  items: AgentPerformanceRow[]
  returned: number
  available: number
  complete: boolean
}

export interface RosterAgent {
  agent_id: string
  display_name: string | null
  project_path: string | null
  role: string | null
  status: string | null
}
