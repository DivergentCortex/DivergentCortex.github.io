import { useSynapseResponse } from '../../data/liveApi'
import type { AgentPerformanceResponse } from '../types'

export function useAgentPerformance(project_path: string | null, enabled: boolean) {
  return useSynapseResponse<AgentPerformanceResponse>('agents', 'performance', { project_path }, enabled)
}
