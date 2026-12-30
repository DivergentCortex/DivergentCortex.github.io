import { useLinchMootResponse } from '../../data/liveApi'
import type { TaskListRequest, TaskListResponse } from '../types'

export function useTaskList(request: TaskListRequest, enabled = true) {
  const { data: response, error, pending } = useLinchMootResponse<TaskListResponse>('tasks', 'list', {
    project_path: request.project_path, status: request.status, q: request.query.trim() || null, page: request.page,
  }, enabled && request.project_path !== null)
  return { response, reason: pending ? 'Loading tasks…' : error }
}
