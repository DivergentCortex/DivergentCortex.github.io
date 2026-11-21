import { showcaseCaptures } from '../../data/showcaseData'
import { capturedSlice } from '../../data/slices'
import type { AgentPerformanceResponse } from '../types'

/** The agent performance response behind task efficiency, with its returned, available and complete fields. */
export function readAgentPerformance(): AgentPerformanceResponse {
  return capturedSlice(showcaseCaptures, 'agents', 'performance') as AgentPerformanceResponse
}
