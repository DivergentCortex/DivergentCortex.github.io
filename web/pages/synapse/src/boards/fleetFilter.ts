export type FleetFilter = 'all' | 'working' | 'stalled' | 'idle' | 'attention'
export interface FleetScope { project_path: string; activity: FleetFilter }
export interface FleetFilterAgent { activity: string | null; activity_group: string | null }

export const fleetFilters: readonly (readonly [FleetFilter, string])[] = [['all', 'all'], ['working', 'working'], ['stalled', 'stalled'], ['idle', 'idle'], ['attention', 'needs a look']]

/** Selects roster rows by the activity fields the capture supplies; it derives no status and counts nothing. */
export function matchesFleetFilter(agent: FleetFilterAgent, filter: FleetFilter): boolean {
  if (filter === 'all') return true
  if (filter === 'working') return agent.activity === 'working' || agent.activity === 'reviewing'
  if (filter === 'attention') return agent.activity_group === 'attention'
  return agent.activity === filter
}
