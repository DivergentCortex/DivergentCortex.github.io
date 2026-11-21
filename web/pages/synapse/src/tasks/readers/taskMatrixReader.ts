import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskMatrixResponse } from '../types'

/** The task matrix response: board lane totals exactly as served. */
export function readTaskMatrix(): TaskMatrixResponse {
  return capturedSlice(showcaseCaptures, 'tasks', 'matrix') as TaskMatrixResponse
}
