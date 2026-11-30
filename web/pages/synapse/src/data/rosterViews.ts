import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import { ONLINE_ROSTER, readCapturedResponse, readProjectDisplayName, readViewReads } from './postApi'
import { readSeatSignals, withServedSignals } from './seatSignals'

/** One supplied roster response for one set of request parameters, with the project groups the response carries. */
export interface RosterGroup { project_path: string; display_name: string | null; items: readonly AgentRow[] }
export interface RosterView { ok: boolean; groups: readonly RosterGroup[]; returned: number; available?: number; complete: boolean; continuation?: number | null; captured_at_local?: string | null; captured_age_seconds?: number | null }
export type RosterViews = Readonly<Record<string, RosterView>>

/** The capture key for a roster call: its request parameters, in a fixed order. */
export function rosterViewKey(activity: string, project_path: string | null): string {
  return `activity=${activity}` + (project_path ? `&project_path=${project_path}` : '')
}

/** The online roster read (`agents?view=roster&only_online=true`). */
export interface OnlineRoster { ok: boolean; items: readonly AgentRow[]; returned?: number; available?: number; complete: boolean; captured_at_local?: string | null; captured_age_seconds?: number | null }

/** One served roster response for one project, with the served counts of its seats per activity group. */
export interface ProjectRoster extends OnlineRoster { group_counts?: readonly { activity_group: string; count: number }[] }
export type RosterByProject = Readonly<Record<string, ProjectRoster>>

/** Each captured project's `agents?view=roster` response, keyed by project path, in the order the capture read them. */
export function readRosterByProject(): RosterByProject {
  const byProject: Record<string, ProjectRoster> = {}
  const signals = readSeatSignals()
  for (const read of readViewReads('agents', 'roster')) {
    const response = read.response as ProjectRoster
    if (read.project_path !== null) byProject[read.project_path] = { ...response, items: (response.items ?? []).map(item => withServedSignals(item, signals)) }
  }
  return byProject
}

/**
 * The roster responses Fleet and the lanes read, keyed by request parameters: each captured project's roster as that
 * project's `all` response, exactly as served. The capture reads no activity-filtered roster (working, stalled, idle,
 * needs a look), so those keys are absent and the board says so.
 */
export function readRosterViews(): RosterViews {
  const views: Record<string, RosterView> = {}
  for (const [project_path, response] of Object.entries(readRosterByProject())) {
    if (response.returned === undefined) continue
    views[rosterViewKey('all', project_path)] = {
      ok: response.ok,
      groups: [{ project_path, display_name: readProjectDisplayName(project_path), items: response.items }],
      returned: response.returned,
      available: response.available,
      complete: response.complete,
      captured_at_local: response.captured_at_local,
      captured_age_seconds: response.captured_age_seconds,
    }
  }
  return views
}

/** The online roster as served; null when the capture holds no online read. */
export function readOnlineRoster(): OnlineRoster | null {
  const response = readCapturedResponse<OnlineRoster>('agents', 'roster', ONLINE_ROSTER)
  if (response === null) return null
  const signals = readSeatSignals()
  return { ...response, items: (response.items ?? []).map(item => withServedSignals(item, signals)) }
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
