import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskDetailResponse } from '../types'

function detailCaptures(): Record<string, TaskDetailResponse> {
  return capturedSlice(showcaseCaptures, 'tasks', 'detail') as Record<string, TaskDetailResponse>
}

/** The task-ID keyed detail response; a task without a capture returns null. */
export function readTaskDetail(task_id: number): TaskDetailResponse | null {
  return detailCaptures()[String(task_id)] ?? null
}
