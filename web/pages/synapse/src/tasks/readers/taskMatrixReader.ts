import { readProjectView } from '../../data/postApi'
import type { TaskMatrixResponse } from '../types'

/** One project's `tasks?view=board` response: board lane totals exactly as served, or null when the capture holds none for it. */
export function readTaskMatrix(project_path: string | null): TaskMatrixResponse | null {
  return readProjectView<TaskMatrixResponse>('tasks', 'board', project_path)
}
