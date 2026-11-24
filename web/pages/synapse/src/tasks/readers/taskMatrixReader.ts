import { showcaseCaptures } from '../../data/showcaseData'
import type { TaskMatrixResponse } from '../types'

/** The task matrix response: board lane totals exactly as served, or null when the capture holds none. */
export function readTaskMatrix(): TaskMatrixResponse | null {
  const matrix = showcaseCaptures.tasks.matrix
  return matrix === undefined || matrix === null ? null : matrix as TaskMatrixResponse
}
