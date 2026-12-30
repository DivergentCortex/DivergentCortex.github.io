import { useLinchMootResponse } from '../../data/liveApi'
import type { TaskAccountability, TaskDetailResponse, TaskReview, StatusHistoryRow } from '../types'

export function useTaskDetail(task_id: number | null, project_path: string | null): TaskDetailResponse | null {
  const params = { task_id, project_path }
  const enabled = task_id !== null
  const { data: detail } = useLinchMootResponse<{ task: TaskDetailResponse['task'] }>('tasks', 'detail', params, enabled)
  const { data: ledger } = useLinchMootResponse<NonNullable<TaskDetailResponse['ledger_bundle']>>('tasks', 'ledger', params, enabled)
  const { data: accountability } = useLinchMootResponse<TaskAccountability>('tasks', 'accountability', params, enabled)
  const { data: status_history } = useLinchMootResponse<{ status_history: StatusHistoryRow[] }>('tasks', 'status-history', params, enabled)
  const { data: reviews } = useLinchMootResponse<{ reviews: TaskReview[] }>('tasks', 'reviews', params, enabled)
  return detail ? { task: detail.task, accountability, status_history, ledger_bundle: ledger, reviews } : null
}
