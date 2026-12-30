import { useLinchMootResponse } from '../../data/liveApi'
import type { TaskFilterOptionsResponse } from '../types'

export function useTaskFilterOptions(project_path: string | null) {
  return useLinchMootResponse<TaskFilterOptionsResponse>('tasks', 'filters', { project_path }).data
}
