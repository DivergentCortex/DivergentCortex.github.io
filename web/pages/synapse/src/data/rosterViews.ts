import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import { type FleetFilter } from '../boards/fleetFilter'
import { capturedSlice, type SynapseCaptures } from './slices'

/** One supplied roster response for one set of request parameters, with the project groups the response carries. */
export interface RosterGroup { project_path: string; display_name: string | null; items: readonly AgentRow[] }
export interface RosterView { ok: boolean; groups: readonly RosterGroup[]; returned: number; available?: number; complete: boolean; continuation?: number | null }
export type RosterViews = Readonly<Record<string, RosterView>>

/** The capture key for a roster call: its request parameters, in a fixed order. */
export function rosterViewKey(activity: FleetFilter, project_path: string | null): string {
  return `activity=${activity}` + (project_path ? `&project_path=${project_path}` : '')
}

/** The captured roster read: Synapse answered with online seats only (`only_online=true`). */
export interface OnlineRoster { ok: boolean; items: readonly AgentRow[]; returned?: number; available?: number; complete: boolean }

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
 * The roster responses Fleet and the lanes read, keyed by request parameters. A served `roster_views` is used as served;
 * otherwise each served per-project roster is keyed as that project's `all` response and each served per-project working
 * roster as its `working` response, both exactly as served.
 */
export function readRosterViews(captures: SynapseCaptures): RosterViews {
  const served = (captures.agents as Record<string, unknown>).roster_views
  if (served !== undefined && served !== null && typeof served === 'object') return served as RosterViews
  const list = (captures.projects as Record<string, unknown>).list as { projects?: readonly { project_path: string; display_name: string | null }[] } | undefined
  const names = new Map((list?.projects ?? []).map(project => [project.project_path, project.display_name] as const))
  const views: Record<string, RosterView> = {}
  for (const [project_path, response] of Object.entries(readRosterByProject(captures) ?? {})) {
    const display_name = names.get(project_path) ?? null
    if (response.returned !== undefined) {
      views[rosterViewKey('all', project_path)] = { ok: response.ok, groups: [{ project_path, display_name, items: response.items }], returned: response.returned, available: response.available, complete: response.complete }
    }
  }
  for (const [project_path, response] of Object.entries(readWorkingByProject(captures) ?? {})) {
    if (response.returned !== undefined) {
      views[rosterViewKey('working', project_path)] = { ok: response.ok, groups: [{ project_path, display_name: names.get(project_path) ?? null, items: response.items }], returned: response.returned, available: response.available, complete: response.complete }
    }
  }
  return views
}

export function readOnlineRoster(captures: SynapseCaptures): OnlineRoster {
  return capturedSlice(captures, 'agents', 'roster') as OnlineRoster
}

/** The supplied detail response for one agent: its observed work and token record, and the tasks it owns or executes. */
export interface AgentDetail { ok: boolean; agent_id: string; tokens: AgentTokens | null; tasks: { items: readonly TaskRow[]; returned: number; available?: number; complete: boolean; continuation?: number | null } }
export type AgentDetails = Readonly<Record<string, AgentDetail>>

/** The supplied detail responses; the post_api capture holds none, so Fleet shows that no detail is supplied. */
export function readAgentDetails(captures: SynapseCaptures): AgentDetails {
  const details = (captures.agents as Record<string, unknown>).agent_details
  return details !== undefined && details !== null && typeof details === 'object' ? details as AgentDetails : {}
}
