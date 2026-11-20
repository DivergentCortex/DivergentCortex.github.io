import { capturedSlice, type SynapseCaptures } from './slices'
import { ThreadMessages, type ThreadMessageResponse } from './ThreadMessages'

/** Connect the thread view to the unchanged captured message response. */
export function SynapseThreads({ captures }: { captures: SynapseCaptures }) {
  const response = capturedSlice(captures, 'messages', 'messages') as ThreadMessageResponse
  return <ThreadMessages response={response} />
}
