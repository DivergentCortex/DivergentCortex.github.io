import { readCaptured, readViewReads } from '../../data/postApi'
import type { TaskListRequest, TaskListResponse, TaskRow } from '../types'

/** The page the capture read each status list with (`tasks?view=list&project_path=&status=&page=1&page_size=10`). */
const statusPage = { page: 1, page_size: 10 } as const

/**
 * The tasks list response for one request, exactly as the capture holds it, or a reason it holds none.
 * A project alone reads `tasks?view=list&project_path=`; a status adds the captured status page. The service has no
 * all-projects list and the capture reads no search, so those requests are not captured.
 */
export function readTaskList(request: TaskListRequest): { response: TaskListResponse | null; reason: string | null } {
  if (request.query.trim() !== '') return { response: null, reason: 'Not captured: the capture reads no task search.' }
  if (request.project_path === null) return { response: null, reason: 'Not captured: the service serves task lists per project. Choose a project.' }
  const params = request.status === null
    ? { project_path: request.project_path }
    : { project_path: request.project_path, status: request.status, ...statusPage }
  const result = readCaptured<TaskListResponse>('tasks', 'list', params)
  return result.ok ? { response: result.response, reason: null } : { response: null, reason: result.message }
}

/** Projects with a captured unfiltered task list, in capture order. */
export function readTaskListProjects(): readonly string[] {
  return readViewReads('tasks', 'list').flatMap(read =>
    read.project_path !== null && read.query.status == null && readTaskList({
      project_path: read.project_path, status: null, query: '',
    }).response !== null ? [read.project_path] : [],
  )
}

/** Every task row the captured per-project lists hold, in file order, so a task opened from elsewhere can be found by id. */
export function readCapturedTaskRows(): readonly TaskRow[] {
  return readViewReads('tasks', 'list').flatMap(read => (read.response as TaskListResponse | null)?.items ?? [])
}
