import { messageViewKey, type MessageViews } from '../data/messageViews'
import { ThreadMessages, type ThreadMessage } from './ThreadMessages'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'

/** Connect the thread view to the supplied messages response for the selected request parameters. */
export function SynapseThreads({ views, project_path = null, topic = null, filter, order, staged, sent, read, onStage, onReply, onRespond }: { views: MessageViews; project_path?: string | null; topic?: string | null; filter: ThreadFilter; order: ThreadOrder; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onReply?: (message: ThreadMessage) => void; onRespond?: (message: ThreadMessage, opener: HTMLElement) => void }) {
  const view = views[messageViewKey(filter, order, project_path, topic)]
  return <ThreadMessages view={view} staged={staged} sent={sent} read={read} onStage={onStage} onReply={onReply} onRespond={onRespond} />
}
