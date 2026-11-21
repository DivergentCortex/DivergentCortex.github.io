import { messageViewKey, readMessageViews } from '../data/messageViews'
import type { SynapseCaptures } from '../data/slices'
import { ThreadMessages, type ThreadMessage } from './ThreadMessages'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'

/** Connect the thread view to the supplied messages response for the selected request parameters. */
export function SynapseThreads({ captures, project_path = null, topic = null, filter, order, staged, sent, read, onStage, onReply }: { captures: SynapseCaptures; project_path?: string | null; topic?: string | null; filter: ThreadFilter; order: ThreadOrder; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onReply?: (message: ThreadMessage) => void }) {
  const view = readMessageViews(captures)[messageViewKey(filter, order, project_path, topic)]
  return <ThreadMessages view={view} staged={staged} sent={sent} read={read} onStage={onStage} onReply={onReply} />
}
