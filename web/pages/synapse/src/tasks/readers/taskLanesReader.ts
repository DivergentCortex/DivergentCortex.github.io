import { readProjectView } from '../../data/postApi'

/** One project's `tasks?view=lanes` response, which fills the lane choice; null when the capture holds none for it. */
export function readTaskLanes(project_path: string | null): { lanes: string[] } | null {
  return readProjectView<{ lanes: string[] }>('tasks', 'lanes', project_path)
}
