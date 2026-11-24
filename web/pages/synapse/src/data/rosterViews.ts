import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import { fleetFilters, type FleetFilter } from '../boards/fleetFilter'
import { capturedSlice, type SynapseCaptures } from './slices'

/** One supplied roster response for one set of request parameters, with the project groups the response carries. */
export interface RosterGroup { project_path: string; display_name: string | null; items: readonly AgentRow[] }
export interface RosterView { ok: boolean; groups: readonly RosterGroup[]; returned: number; available?: number; complete: boolean; continuation?: number | null }
export type RosterViews = Readonly<Record<string, RosterView>>

/** The capture key for a roster call: its request parameters, in a fixed order. */
export function rosterViewKey(activity: FleetFilter, project_path: string | null): string {
  return `activity=${activity}` + (project_path ? `&project_path=${project_path}` : '')
}

export function readRosterViews(captures: SynapseCaptures): RosterViews {
  return capturedSlice(captures, 'agents', 'roster_views') as RosterViews
}

/** The captured roster read: Synapse answered with online seats only (`only_online=true`). */
export interface OnlineRoster { ok: boolean; items: readonly AgentRow[]; returned?: number; available?: number; complete: boolean }

export function readOnlineRoster(captures: SynapseCaptures): OnlineRoster {
  return capturedSlice(captures, 'agents', 'roster') as OnlineRoster
}

const WORKING = new Set(['working', 'reviewing', 'deliberating', 'documentation', 'sync'])
const STALLED = new Set(['stalled', 'stuck', 'gone', 'blocked'])
const IDLE = new Set(['idle', 'waiting', 'asleep', 'offline'])

/** The served activity fields carry the filter; the page does not infer a seat's state from time or work. */
function matchesFilter(agent: AgentRow, filter: FleetFilter): boolean {
  const activity = agent.activity ?? ''
  if (filter === 'all') return true
  if (filter === 'working') return agent.activity_group === 'active' || WORKING.has(activity)
  if (filter === 'stalled') return STALLED.has(activity) || agent.activity_group === 'attention'
  if (filter === 'idle') return IDLE.has(activity) || agent.activity_group === 'idle'
  return agent.activity_group === 'attention' || STALLED.has(activity) || activity === 'attention'
}

/** The distinct projects the served online roster names, in served order. */
export function onlineProjectPaths(roster: OnlineRoster): readonly string[] {
  const paths: string[] = []
  for (const agent of roster.items) {
    if (agent.project_path !== null && !paths.includes(agent.project_path)) paths.push(agent.project_path)
  }
  return paths
}

/** The captured online roster as the roster views Fleet and the lanes read, keyed by filter and project. */
export function onlineRosterViews(roster: OnlineRoster, projectNames: ReadonlyMap<string, string | null>): RosterViews {
  const paths: readonly (string | null)[] = [null, ...onlineProjectPaths(roster)]
  const views: Record<string, RosterView> = {}
  for (const [filter] of fleetFilters) {
    for (const path of paths) {
      const items = roster.items.filter(agent => (path === null || agent.project_path === path) && matchesFilter(agent, filter))
      const byProject = new Map<string, AgentRow[]>()
      const order: string[] = []
      for (const agent of items) {
        const key = agent.project_path ?? ''
        const bucket = byProject.get(key)
        if (bucket) bucket.push(agent)
        else {
          byProject.set(key, [agent])
          order.push(key)
        }
      }
      views[rosterViewKey(filter, path)] = {
        ok: roster.ok,
        groups: order.map(project_path => ({ project_path, display_name: projectNames.get(project_path) ?? null, items: byProject.get(project_path) ?? [] })),
        returned: items.length,
        available: items.length,
        complete: roster.complete,
      }
    }
  }
  return views
}

/** The supplied detail response for one agent: its observed work and token record, and the tasks it owns or executes. */
export interface AgentDetail { ok: boolean; agent_id: string; tokens: AgentTokens | null; tasks: { items: readonly TaskRow[]; returned: number; available?: number; complete: boolean; continuation?: number | null } }
export type AgentDetails = Readonly<Record<string, AgentDetail>>

/** The supplied detail responses; the post_api capture holds none, so Fleet shows that no detail is supplied. */
export function readAgentDetails(captures: SynapseCaptures): AgentDetails {
  const details = (captures.agents as Record<string, unknown>).agent_details
  return details !== undefined && details !== null && typeof details === 'object' ? details as AgentDetails : {}
}
