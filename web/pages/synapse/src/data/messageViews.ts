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

/**
 * The captured messages response under the view the board opens first. The post_api capture holds the
 * default response and no parameterized message_views, so only that view is supplied; another filter
 * or project shows that no response is supplied for it.
 */
export function readMessageViews(captures: SynapseCaptures): MessageViews {
  const captured = captures.messages as Record<string, unknown>
  const views = captured.message_views
  if (views !== undefined && views !== null && typeof views === 'object') return views as MessageViews
  const response = captured.messages
  if (response !== undefined && response !== null && typeof response === 'object') {
    return { [messageViewKey('all', 'newest', null, null)]: response as MessageView }
  }
  return {}
}

/** The supplied responses for the advisor conversation; the post_api capture holds none. */
export function readAdvisorMessageViews(captures: SynapseCaptures): MessageViews {
  const views = (captures.messages as Record<string, unknown>).advisor_message_views
  return views !== undefined && views !== null && typeof views === 'object' ? views as MessageViews : {}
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
