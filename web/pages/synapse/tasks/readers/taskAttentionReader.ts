import { useSynapseResponse } from '../../data/liveApi'
import type { TaskAttentionResponse } from '../types'

export function useTaskAttention(project_path: string | null) {
  return useSynapseResponse<TaskAttentionResponse>('tasks', 'attention', { project_path }, project_path !== null).data
}
