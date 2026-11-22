import type { ThreadFilter, ThreadOrder } from '../threads/ThreadControls'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { capturedSlice, type SynapseCaptures } from './slices'

/** One supplied messages response for one set of request parameters. */
export interface MessageView { ok: boolean; items: readonly ThreadMessage[]; returned: number; available?: number; complete: boolean; next_page?: number | null }
export type MessageViews = Readonly<Record<string, MessageView>>

/** The capture key for a messages call: its request parameters, in a fixed order. */
export function messageViewKey(filter: ThreadFilter, order: ThreadOrder, project_path: string | null, topic: string | null): string {
  return `filter=${filter}&order=${order}` + (project_path ? `&project_path=${project_path}` : '') + (topic !== null ? `&topic=${topic}` : '')
}

export function readMessageViews(captures: SynapseCaptures): MessageViews {
  return capturedSlice(captures, 'messages', 'message_views') as MessageViews
}

/** The supplied responses for the advisor conversation, keyed like the thread views by filter and order. */
export function readAdvisorMessageViews(captures: SynapseCaptures): MessageViews {
  return capturedSlice(captures, 'messages', 'advisor_message_views') as MessageViews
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

export function readCopyProjection(captures: SynapseCaptures): CopyProjection {
  return (capturedSlice(captures, 'messages', 'messages') as { copy_projection: CopyProjection }).copy_projection
}
