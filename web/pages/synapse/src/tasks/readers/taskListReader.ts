import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskListRequest, TaskListResponse } from '../types'

/** The capture key for a tasks list call: the request parameters that are present, in a fixed order. */
export function taskListViewKey(request: TaskListRequest): string | null {
  const query = request.query.trim()
  const parts: string[] = []
  if (request.status !== null) parts.push(`status=${request.status}`)
  if (request.project_path !== null) parts.push(`project_path=${request.project_path}`)
  if (query !== '') parts.push(`query=${query}`)
  return parts.length === 0 ? null : parts.join('&')
}

/** The tasks list response with no parameters, as captured. */
export function readFullTaskList(): TaskListResponse {
  return capturedSlice(showcaseCaptures, 'tasks', 'list') as TaskListResponse
}

/**
 * The tasks list response for one request: the supplied response for those parameters, returned as
 * supplied, or null when none is supplied. The page selects and filters nothing. The Visage build
 * issues the list request here.
 */
export function readTaskList(request: TaskListRequest): TaskListResponse | null {
  const key = taskListViewKey(request)
  if (key === null) return readFullTaskList()
  const views = capturedSlice(showcaseCaptures, 'tasks', 'list_views') as Record<string, TaskListResponse>
  return views[key] ?? null
}
