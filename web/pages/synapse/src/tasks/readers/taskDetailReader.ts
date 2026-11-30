import { readCapturedResponse } from '../../data/postApi'
import type { TaskAccountability, TaskDetailResponse, TaskReview, StatusHistoryRow } from '../types'

/**
 * One task's detail from the views the capture read for it (`detail`, `accountability`, `status-history`, `ledger`,
 * `reviews`, each with `task_id` and `project_path`), every part exactly as served. Null when the capture holds no
 * detail for the task.
 */
export function readTaskDetail(task_id: number, project_path: string): TaskDetailResponse | null {
  const params = { task_id, project_path }
  const detail = readCapturedResponse<{ task: TaskDetailResponse['task'] }>('tasks', 'detail', params)
  if (!detail) return null
  const ledger = readCapturedResponse<NonNullable<TaskDetailResponse['ledger_bundle']>>('tasks', 'ledger', params)
  return {
    task: detail.task,
    accountability: readCapturedResponse<TaskAccountability>('tasks', 'accountability', params),
    status_history: readCapturedResponse<{ status_history: StatusHistoryRow[] }>('tasks', 'status-history', params),
    ledger_bundle: ledger,
    reviews: readCapturedResponse<{ reviews: TaskReview[] }>('tasks', 'reviews', params),
  }
}
