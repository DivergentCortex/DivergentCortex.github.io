import { useSynapseResponse } from '../../data/liveApi'
import type { TaskMatrixResponse } from '../types'

export function useTaskMatrix(project_path: string | null) {
  return useSynapseResponse<TaskMatrixResponse>('tasks', 'board', { project_path }, project_path !== null).data
}
