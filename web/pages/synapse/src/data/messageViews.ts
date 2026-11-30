import type { ThreadFilter, ThreadOrder } from '../threads/ThreadControls'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { readViewReads } from './postApi'

/** One supplied messages response for one set of request parameters. */
export interface MessageView { ok: boolean; items: readonly ThreadMessage[]; returned: number; available?: number; complete: boolean; next_page?: number | null }
export type MessageViews = Readonly<Record<string, MessageView>>

/** The capture key for a messages call: its request parameters, in a fixed order. */
export function messageViewKey(filter: ThreadFilter, order: ThreadOrder, project_path: string | null, topic: string | null): string {
  return `filter=${filter}&order=${order}` + (project_path ? `&project_path=${project_path}` : '') + (topic !== null ? `&topic=${topic}` : '')
}

/**
 * The captured `thread?view=messages` responses by request parameters, from config/data/post_api/thread.json. Each read is
 * keyed as the view the board opens first (all, newest) for the project it was read for; a read with no project is the
 * all-projects response. Any other filter, order, topic or project shows that no response is supplied for it.
 */
export function readMessageViews(): MessageViews {
  const supplied: Record<string, MessageView> = {}
  for (const read of readViewReads('thread', 'messages')) {
    supplied[messageViewKey('all', 'newest', read.project_path, null)] = read.response as MessageView
  }
  return supplied
}

/** The hand-off buckets the messages response supplies for the loaded page: counts and the message ids in each bucket. */
export interface CopyProjection {
  sent_count: number
  unsent_count: number
  sent_message_ids: readonly number[]
  unsent_message_ids: readonly number[]
  unread_message_ids: readonly number[]
  unread_count_label: string
}

/** The copy projection of one project's messages response, the capture's primary project when none is named; null when that response is not supplied. */
export function readCopyProjection(project_path?: string): CopyProjection | null {
  const reads = readViewReads('thread', 'messages')
  const read = project_path === undefined ? reads[0] : reads.find(candidate => candidate.project_path === project_path)
  return (read?.response as { copy_projection?: CopyProjection } | undefined)?.copy_projection ?? null
}
