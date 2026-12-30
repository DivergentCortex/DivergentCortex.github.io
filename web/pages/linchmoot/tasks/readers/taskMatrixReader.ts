import { useLinchMootResponse } from '../../data/liveApi'
import type { TaskMatrixResponse } from '../types'

export function useTaskMatrix(project_path: string | null) {
  return useLinchMootResponse<TaskMatrixResponse>('tasks', 'board', { project_path }, project_path !== null).data
}
