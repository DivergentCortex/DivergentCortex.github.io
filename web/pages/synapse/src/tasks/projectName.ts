import { readProjectList } from './readers/projectListReader'

/** The display name the project list response gives a project path; null when the path is not in the response. */
export function projectNameOf(project_path: string | null): string | null {
  return readProjectList().projects.find(project => project.project_path === project_path)?.display_name ?? null
}
