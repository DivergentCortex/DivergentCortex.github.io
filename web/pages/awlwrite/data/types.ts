/** Row shapes of GET /api/linchmoot/awlwrite. Keys are the v_awlwrite_activity_* view columns, character for character. */
export interface HeadlineRow {
  tools: number
  agents: number
  projects: number
  operations: number
  calendar_days: number
  changelog_entries: number
  applied_changelog_entries: number
  first_operation_date: string
  last_operation_date: string
}

export interface ByToolRow {
  tool_name: string
  operations: number
  refused_operations: number
  refusal_rate_percent: number
}

export interface ByFamilyRow {
  provider_family: string
  operations: number
  operations_share_percent: number
  total_operations: number
  write_operations: number
  script_runs: number
}

export interface ByOutcomeRow {
  status: string
  operations: number
}

export interface DailyRow {
  operation_date: string
  operations: number
  refused_operations: number
  changelog_entries: number
}

export interface ManifestsRow {
  manifests: number
  matching_manifests: number
  applied_edits: number
  rebased_edits: number
  conflicts: number
  recoveries: number
  tasks: number
  agents: number
}

export interface ScriptEffectPathsRow {
  effect: string
  paths: number
}

/** One governed operation, as view=ledger and view=operation serve it. */
export interface LedgerRow {
  operation_id: number
  operation_at: string
  tool_name: string
  operation_kind: string
  status: string
  provider_family: string
  resources_count: number
  script_paths_count: number
  view_version: string | null
}

export interface ScriptRunsRow {
  tool_name: string
  exit_outcome: string
  runs: number
  head_moved_runs: number
  exact_attribution_runs: number
  candidate_attribution_runs: number
}
