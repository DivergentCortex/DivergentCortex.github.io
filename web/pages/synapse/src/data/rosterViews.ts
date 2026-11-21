import type { AgentRow } from '../boards/FleetBoard'
import type { FleetFilter } from '../boards/fleetFilter'
import { capturedSlice, type SynapseCaptures } from './slices'

/** One supplied roster response for one set of request parameters, with the project groups the response carries. */
export interface RosterGroup { project_path: string; display_name: string | null; items: readonly AgentRow[] }
export interface RosterView { ok: boolean; groups: readonly RosterGroup[]; returned: number; available: number; complete: boolean; continuation: number | null }
export type RosterViews = Readonly<Record<string, RosterView>>

/** The capture key for a roster call: its request parameters, in a fixed order. */
export function rosterViewKey(activity: FleetFilter, project_path: string | null): string {
  return `activity=${activity}` + (project_path ? `&project_path=${project_path}` : '')
}

export function readRosterViews(captures: SynapseCaptures): RosterViews {
  return capturedSlice(captures, 'agents', 'roster_views') as RosterViews
}
