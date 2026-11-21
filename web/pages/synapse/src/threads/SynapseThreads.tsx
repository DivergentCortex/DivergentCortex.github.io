import { capturedSlice, type SynapseCaptures } from '../data/slices'
import { ThreadMessages, type ThreadMessageResponse } from './ThreadMessages'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'

/** Connect the thread view to the unchanged captured message response. */
export function SynapseThreads({ captures, project_path = null, filter, order, staged, onStage }: { captures: SynapseCaptures; project_path?: string | null; filter: ThreadFilter; order: ThreadOrder; staged: ReadonlySet<number>; onStage: (message_id: number) => void }) {
  const response = capturedSlice(captures, 'messages', 'messages') as ThreadMessageResponse
  return <ThreadMessages response={response} project_path={project_path} filter={filter} order={order} staged={staged} onStage={onStage} />
}
