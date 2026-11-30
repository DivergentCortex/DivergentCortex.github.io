import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import { capturedSlice, type SynapseCaptures } from './slices'

/** One supplied roster response for one set of request parameters, with the project groups the response carries. */
export interface RosterGroup { project_path: string; display_name: string | null; items: readonly AgentRow[] }
export interface RosterView { ok: boolean; groups: readonly RosterGroup[]; returned: number; available?: number; complete: boolean; continuation?: number | null; captured_at_local?: string | null; captured_age_seconds?: number | null }
export type RosterViews = Readonly<Record<string, RosterView>>

/** The capture key for a roster call: its request parameters, in a fixed order. */
export function rosterViewKey(activity: string, project_path: string | null): string {
  return `activity=${activity}` + (project_path ? `&project_path=${project_path}` : '')
}

/** The captured roster read: Synapse answered with online seats only (`only_online=true`). */
export interface OnlineRoster { ok: boolean; items: readonly AgentRow[]; returned?: number; available?: number; complete: boolean; captured_at_local?: string | null; captured_age_seconds?: number | null }

/** One served roster response for one project, with the served counts of its seats per activity group. */
export interface ProjectRoster extends OnlineRoster { group_counts?: readonly { activity_group: string; count: number }[] }
export type RosterByProject = Readonly<Record<string, ProjectRoster>>

/** The served `roster_by_project` responses, keyed by project path; null when the capture does not carry the slice, which is not the same as a served empty record. */
export function readRosterByProject(captures: SynapseCaptures): RosterByProject | null {
  const served = (captures.agents as Record<string, unknown>).roster_by_project
  return served !== undefined && served !== null && typeof served === 'object' ? served as RosterByProject : null
}

/** The served `roster_working_by_project` responses, keyed by project path: each project's working-seat roster as the service answered it. Null when the capture does not carry the slice. */
export function readWorkingByProject(captures: SynapseCaptures): RosterByProject | null {
  const served = (captures.agents as Record<string, unknown>).roster_working_by_project
  return served !== undefined && served !== null && typeof served === 'object' ? served as RosterByProject : null
}

/**
 * The roster responses Fleet and the lanes read, keyed by request parameters. Each served per-project roster is keyed as
 * that project's `all` response and each served per-project working roster as its `working` response, both exactly as
 * served. A served `roster_views` entry is used as served and takes its key over either.
 */
export function readRosterViews(captures: SynapseCaptures): RosterViews {
  const raw = (captures.agents as Record<string, unknown>).roster_views
  const served = raw !== undefined && raw !== null && typeof raw === 'object' ? raw as RosterViews : {}
  const list = (captures.projects as Record<string, unknown>).list as { projects?: readonly { project_path: string; display_name: string | null }[] } | undefined
  const names = new Map((list?.projects ?? []).map(project => [project.project_path, project.display_name] as const))
  const views: Record<string, RosterView> = {}
  for (const [project_path, response] of Object.entries(readRosterByProject(captures) ?? {})) {
    const display_name = names.get(project_path) ?? null
    if (response.returned !== undefined) {
      views[rosterViewKey('all', project_path)] = { ok: response.ok, groups: [{ project_path, display_name, items: response.items }], returned: response.returned, available: response.available, complete: response.complete, captured_at_local: response.captured_at_local, captured_age_seconds: response.captured_age_seconds }
    }
  }
  for (const [project_path, response] of Object.entries(readWorkingByProject(captures) ?? {})) {
    if (response.returned !== undefined) {
      views[rosterViewKey('working', project_path)] = { ok: response.ok, groups: [{ project_path, display_name: names.get(project_path) ?? null, items: response.items }], returned: response.returned, available: response.available, complete: response.complete, captured_at_local: response.captured_at_local, captured_age_seconds: response.captured_age_seconds }
    }
  }
  return { ...views, ...served }
}

export function readOnlineRoster(captures: SynapseCaptures): OnlineRoster {
  return capturedSlice(captures, 'agents', 'roster') as OnlineRoster
}

/** Served readiness response for one agent (`GET /api/synapse/agents?view=readiness&agent_id=`). */
export interface AgentReadiness {
  ok: boolean
  ready: boolean
  reason: string | null
  agent_id: string | null
  reservation_id: number | null
  first_tool_at: string | null
}

/** The supplied detail response for one agent: its token record, readiness check and owned tasks when captured. */
export interface AgentDetail {
  ok: boolean
  agent_id: string
  tokens: AgentTokens | null
  readiness: AgentReadiness | null
  /** The owned-task list response (`GET /api/synapse/tasks?view=list&project_path=&owner_id=`); the route serves `total`. */
  tasks: { items: readonly TaskRow[]; returned: number; total: number; complete: boolean; next_page?: number | null } | null
}
export type AgentDetails = Readonly<Record<string, AgentDetail>>

function collectTokenRecords(source: unknown): readonly AgentTokens[] {
  if (!source || typeof source !== 'object') return []
  const items = (source as { items?: unknown }).items
  return Array.isArray(items) ? (items as AgentTokens[]) : []
}

/** Index the served per-agent token, readiness and detail captures by their exact `agent_id` key. */
export function readAgentDetails(captures: SynapseCaptures): AgentDetails {
  const agentsCapture = captures.agents as Record<string, unknown>
  const merged: Record<string, AgentDetail> = {}
  const existing = agentsCapture.agent_details
  if (existing && typeof existing === 'object') {
    for (const [id, detail] of Object.entries(existing as Record<string, AgentDetail>)) {
      merged[id] = { ...detail, readiness: detail.readiness ?? null, tasks: detail.tasks ?? null }
    }
  }
  const addTokens = (record: AgentTokens) => {
    if (!record.agent_id) return
    const current = merged[record.agent_id]
    merged[record.agent_id] = {
      ok: true,
      agent_id: record.agent_id,
      tokens: record,
      readiness: current?.readiness ?? null,
      tasks: current?.tasks ?? null,
    }
  }
  for (const record of collectTokenRecords(agentsCapture.tokens)) addTokens(record)
  const tokensByProject = agentsCapture.tokens_by_project
  if (tokensByProject && typeof tokensByProject === 'object') {
    for (const slice of Object.values(tokensByProject as Record<string, unknown>)) {
      for (const record of collectTokenRecords(slice)) addTokens(record)
    }
  }
  const addReadiness = (slice: unknown) => {
    if (!slice || typeof slice !== 'object') return
    const readiness = slice as AgentReadiness
    if (!readiness.agent_id) return
    const current = merged[readiness.agent_id]
    merged[readiness.agent_id] = {
      ok: true,
      agent_id: readiness.agent_id,
      tokens: current?.tokens ?? null,
      readiness,
      tasks: current?.tasks ?? null,
    }
  }
  addReadiness(agentsCapture.readiness)
  const readinessByProject = agentsCapture.readiness_by_project
  if (readinessByProject && typeof readinessByProject === 'object') {
    for (const slice of Object.values(readinessByProject as Record<string, unknown>)) addReadiness(slice)
  }
  return merged
}
