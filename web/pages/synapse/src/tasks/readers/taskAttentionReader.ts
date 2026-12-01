import { readProjectView } from '../../data/postApi'
import type { TaskAttentionResponse } from '../types'

/** One project's `tasks?view=attention` response, counts exactly as served; null when the capture holds none for it. */
export function readTaskAttention(project_path: string | null): TaskAttentionResponse | null {
  return readProjectView<TaskAttentionResponse>('tasks', 'attention', project_path)
}
