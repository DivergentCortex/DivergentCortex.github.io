import { capturedSlice, type SynapseCaptures } from '../data/slices'
import { ThreadMessages, type ThreadMessage, type ThreadMessageResponse } from './ThreadMessages'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'

/** Connect the thread view to the unchanged captured message response. */
export function SynapseThreads({ captures, project_path = null, topic = null, filter, order, staged, sent, read, onStage, onReply }: { captures: SynapseCaptures; project_path?: string | null; topic?: string | null; filter: ThreadFilter; order: ThreadOrder; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onReply?: (message: ThreadMessage) => void }) {
  const response = capturedSlice(captures, 'messages', 'messages') as ThreadMessageResponse
  return <ThreadMessages response={response} project_path={project_path} topic={topic} filter={filter} order={order} staged={staged} sent={sent} read={read} onStage={onStage} onReply={onReply} />
}
