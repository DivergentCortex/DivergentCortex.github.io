import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { ProjectListEntry } from '../types'

/** The project list response, which names the project a task belongs to. */
export function readProjectList(): { projects: ProjectListEntry[] } {
  return capturedSlice(showcaseCaptures, 'projects', 'list') as { projects: ProjectListEntry[] }
}
