import { readProjectView } from '../../data/postApi'
import type { AgentPerformanceResponse } from '../types'

/** One project's `agents?view=performance` response behind task efficiency, as served; null when the capture holds none for it. */
export function readAgentPerformance(project_path: string | null): AgentPerformanceResponse | null {
  return readProjectView<AgentPerformanceResponse>('agents', 'performance', project_path)
}
