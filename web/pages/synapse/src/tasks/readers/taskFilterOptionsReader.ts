import { readProjectView } from '../../data/postApi'
import type { TaskFilterOptionsResponse } from '../types'

/** One project's `tasks?view=filters` response: the values its task list can be filtered by, exactly as served. */
export function readTaskFilterOptions(project_path: string | null): TaskFilterOptionsResponse | null {
  return readProjectView<TaskFilterOptionsResponse>('tasks', 'filters', project_path)
}
