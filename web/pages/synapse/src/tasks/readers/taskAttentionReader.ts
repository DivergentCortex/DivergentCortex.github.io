import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { TaskAttentionResponse } from '../types'

/** The task attention response: counts exactly as served. */
export function readTaskAttention(): TaskAttentionResponse {
  return capturedSlice(showcaseCaptures, 'tasks', 'attention') as TaskAttentionResponse
}
