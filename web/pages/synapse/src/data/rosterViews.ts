import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskRow } from '../tasks/types'
import type { FleetFilter } from '../boards/fleetFilter'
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

/** The supplied detail response for one agent: its observed work and token record, and the tasks it owns or executes. */
export interface AgentDetail { ok: boolean; agent_id: string; tokens: AgentTokens | null; tasks: { items: readonly TaskRow[]; returned: number; available?: number; complete: boolean; continuation?: number | null } }
export type AgentDetails = Readonly<Record<string, AgentDetail>>

export function readAgentDetails(captures: SynapseCaptures): AgentDetails {
  return capturedSlice(captures, 'agents', 'agent_details') as AgentDetails
}
