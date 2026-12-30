export type FleetFilter = 'all' | 'active' | 'idle' | 'attention' | 'offline' | 'stalled'
export interface FleetScope { project_path: string; activity: FleetFilter }

/** The filter values the roster call accepts, with the label each radio shows. */
export const fleetFilters: readonly (readonly [FleetFilter, string])[] = [['all', 'all'], ['active', 'working'], ['stalled', 'stalled'], ['idle', 'idle'], ['attention', 'needs a look'], ['offline', 'offline']]
