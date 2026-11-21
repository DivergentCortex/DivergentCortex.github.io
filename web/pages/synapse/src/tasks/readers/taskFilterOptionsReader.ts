import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskFilterOptionsResponse } from '../types'

/** The values the task list can be filtered by, exactly as served. */
export function readTaskFilterOptions(): TaskFilterOptionsResponse {
  return capturedSlice(showcaseCaptures, 'tasks', 'filter_options') as TaskFilterOptionsResponse
}
