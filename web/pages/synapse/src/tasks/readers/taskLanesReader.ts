import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'

/** The task lanes response, which fills the lane choice. */
export function readTaskLanes(): { lanes: string[] } {
  return capturedSlice(showcaseCaptures, 'tasks', 'lanes') as { lanes: string[] }
}
