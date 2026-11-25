import { postApiCaptures } from '../../data/postApi'
import { capturedSlice } from '../../data/slices'
import type { FleetDecisionsResponse } from '../types'

/** The recorded decisions response from the grouped capture, exactly as served: items with their own completeness fields. */
export function readFleetDecisions(): FleetDecisionsResponse {
  return capturedSlice(postApiCaptures, 'fleet', 'decisions') as FleetDecisionsResponse
}
