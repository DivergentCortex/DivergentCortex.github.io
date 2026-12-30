import { useLinchMootResponse } from '../../data/liveApi'
import type { FleetDecisionsResponse } from '../types'

export function useFleetDecisions(project_path: string | null) {
  return useLinchMootResponse<FleetDecisionsResponse>('fleet', 'decisions', { project_path }, project_path !== null)
}
