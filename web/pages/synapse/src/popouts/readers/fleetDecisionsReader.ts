import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { FleetDecisionsResponse } from '../types'

/** The recorded decisions response, exactly as served: items with their own completeness fields. */
export function readFleetDecisions(): FleetDecisionsResponse {
  return capturedSlice(showcaseCaptures, 'fleet', 'decisions') as FleetDecisionsResponse
}
