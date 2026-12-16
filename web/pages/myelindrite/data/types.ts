import type { WellTone } from '@/core/components/RecessedWell'
/** Field names are the endpoint column names, unchanged. */
export interface SeatRow {
  seat_id: string
  agent_key: string
  agent_persona: string
  provider_name: string
  seat_model_provider: string
  project_slug: string
  session_started_at: string
  session_state: string
  seat_status: string
}

export interface ProjectRow {
  project_slug: string
  /** The configuration's own keys, served unchanged. */
  name: string | null
  /** Picker text, served: the project's name, its config section, description and roster line. */
  project_label: string
  project_section: string
  project_description: string
  project_detail: string
  /** The project identity hue token's name: --cortex-project-<project_identity>. */
  project_identity: string
  icon: string | null
  team: string[] | null
  agents: string[] | null
  project_icon_present: boolean
  roster_count: number
}

export interface ProviderRow {
  provider_name: string
  provider_vendor: string
  effort_supported: boolean
  models: string[]
  advisor_default_model: string
  agent_default_model: string
  /** Picker text, served: vendor and model count, and each model with the default role it holds. */
  provider_detail: string
  model_choices: ModelChoice[]
}

export interface ModelChoice { model_name: string; model_role: string }

/** A served group of picker items, in the order the picker shows them. */
export interface ChoiceGroup { group_label: string; group_count: number }
export interface ProjectGroup extends ChoiceGroup { group_projects: string[] }
export interface AgentChoiceGroup extends ChoiceGroup { group_choices: string[] }

/** One agent as the picker describes it, served once for every plan. */
export interface AgentCatalogEntry { agent_label: string; agent_name?: string; agent_plugin?: string; agent_provider?: string | null; agent_description: string }

export interface StageRow { stage_name: string; stage_value: string; stage_state: string }
export interface PromptPart { content?: string; part_name: string; part_bytes: number; part_slot: number; part_size: string }
export interface LogLine { log_time: string; log_severity: string; log_message: string }

export interface AgentChoice {
  agent_choice: string
  agent_choice_kind: 'roster' | 'agent'
  agent_choice_meta_count?: number
  agent_choice_label: string
  agent_choice_detail: string
  launch_agent_count: number
  launch_stages: StageRow[]
}

export interface LaunchPlan {
  launch_stages: StageRow[]
  agent_choices: AgentChoice[]
  agent_choices_count: number
  agent_choice_groups: AgentChoiceGroup[]
  project_roster_count: number
  prompt_parts: PromptPart[]
  prompt_total_bytes: number
  prompt_total_size: string
  prompt_warning_bytes: number
  prompt_warning_label: string
  prompt_share_label: string
  prompt_over_warning: boolean
  launch_terminal_mode: string
}

export interface AdvisorPlan {
  agent_choice_resolved: string
  launch_agent_count: number
  prompt_parts: PromptPart[]
  prompt_total_bytes: number
  prompt_total_size: string
  prompt_warning_bytes: number
  prompt_warning_label: string
  prompt_share_label: string
  prompt_over_warning: boolean
  launch_terminal_mode: string
  launch_stages: StageRow[]
}

export interface LaunchRun {
  launch_kind: 'advisor' | 'specialist'
  launch_project_slug: string
  launch_provider_name: string
  launch_state: 'running' | 'complete' | 'failed'
  /** Display words and tone for the state, served with the run. */
  launch_title: string
  launch_log_label: string
  launch_term_label: string
  launch_tone: WellTone
  launch_has_error: boolean
  stages: StageRow[]
  log_file: string
  log_lines: LogLine[]
}

export interface LauncherResponse {
  fleet_advisor_key: string
  fleet_advisor: SeatRow | null
  agents_online_count: number
  agents_online: SeatRow[]
  projects_count: number
  projects: ProjectRow[]
  project_groups: ProjectGroup[]
  agent_catalog: Record<string, AgentCatalogEntry>
  providers_count: number
  providers: ProviderRow[]
  effort_levels: string[]
  execution_modes: string[]
  sessions: SeatRow[]
  log_file_today: string
}

export interface LauncherExample {
  status: string
  launcher: LauncherResponse
  plans: Record<string, LaunchPlan>
  advisor_plan: AdvisorPlan
  launch_runs: Record<'advisor' | 'specialist', LaunchRun[]>
}

export interface AgentConfig { persona?: string; name?: string; plugin?: string }

export interface CardHelp {
  title: string
  status: string
  tag: { label: string; tone: WellTone }
  shows: string
  read: string
  route: string | null
  sql_view: string | null
  fields: { name: string; meaning: string }[]
  /** Paths of the served rows the fields read, in order; the first row holding a field supplies its value. */
  sample?: string[]
  filters: string
  formula: string
  freshness: string
  caveats: string[]
}

export type CardId = 'fleet' | 'launch' | 'log' | 'ready' | 'instructions' | 'progress' | 'history'

/** What the operator has chosen; the page's own interaction state. */
export interface Selection {
  launchMode: 'advisor' | 'direct'
  project: string | null
  agent: string | null
  provider: string | null
  model: string
  effort: string
  mode: string
  wsl: boolean
  cont: boolean
  runtime: boolean
  monitor: boolean
  kitty: boolean
  collab: boolean
  debug: boolean
  resume: string
}

export type DialogStep = 'project' | 'agent' | 'provider' | 'model' | null
