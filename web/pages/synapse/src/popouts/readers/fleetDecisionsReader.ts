import { readPrimaryView } from '../../data/postApi'
import type { FleetDecisionsResponse } from '../types'

/** The recorded `fleet?view=decisions` response for the capture's primary project, exactly as served; null when the capture holds none. */
export function readFleetDecisions(): FleetDecisionsResponse | null {
  return readPrimaryView<FleetDecisionsResponse>('fleet', 'decisions')
}
