import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskDetailResponse, TaskRow } from '../types'

function detailCaptures(): Record<string, TaskDetailResponse> {
  return capturedSlice(showcaseCaptures, 'tasks', 'detail') as Record<string, TaskDetailResponse>
}

/** The task-ID keyed detail response; a task without a capture returns null. */
export function readTaskDetail(task_id: number): TaskDetailResponse | null {
  return detailCaptures()[String(task_id)] ?? null
}

/** The task records carried by the detail captures. */
export function readCapturedDetailTasks(): TaskRow[] {
  return Object.values(detailCaptures()).map(detail => detail.task)
}
