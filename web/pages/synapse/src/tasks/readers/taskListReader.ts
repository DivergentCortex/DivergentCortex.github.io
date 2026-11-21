import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskListRequest, TaskListResponse, TaskRow } from '../types'
import { readCapturedDetailTasks } from './taskDetailReader'

function matchesRequest(task: TaskRow, request: TaskListRequest): boolean {
  const query = request.query.trim().toLowerCase()
  return (request.status === null || task.status === request.status)
    && (request.project_path === null || task.project_path === request.project_path)
    && (query === '' || `#${task.task_id} ${task.title} ${task.owner_id ?? ''}`.toLowerCase().includes(query))
}

/**
 * The tasks list response. The captured JSON stands in for the request: the status, project_path and
 * query parameters select from the captured page by exact match on the supplied fields. Tasks that only
 * the detail capture carries follow the captured page. The Visage build issues the list request here.
 */
export function readTaskList(request: TaskListRequest): TaskListResponse {
  const response = capturedSlice(showcaseCaptures, 'tasks', 'list') as TaskListResponse
  const listed = new Set(response.items.map(task => task.task_id))
  const detailOnly = readCapturedDetailTasks().filter(task => !listed.has(task.task_id))
  return { ...response, items: [...response.items, ...detailOnly].filter(task => matchesRequest(task, request)) }
}
