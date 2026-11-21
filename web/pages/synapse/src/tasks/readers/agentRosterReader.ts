import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { RosterAgent } from '../types'

/** The agent roster response, which offers the owners a task can be reassigned to. */
export function readAgentRoster(): { items: RosterAgent[] } {
  return capturedSlice(showcaseCaptures, 'agents', 'roster') as { items: RosterAgent[] }
}
