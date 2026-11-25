import type { ThreadFilter, ThreadOrder } from '../threads/ThreadControls'
import type { ThreadMessage } from '../threads/ThreadMessages'
import type { SynapseCaptures } from './slices'

/** One supplied messages response for one set of request parameters. */
export interface MessageView { ok: boolean; items: readonly ThreadMessage[]; returned: number; available?: number; complete: boolean; next_page?: number | null }
export type MessageViews = Readonly<Record<string, MessageView>>

/** The capture key for a messages call: its request parameters, in a fixed order. */
export function messageViewKey(filter: ThreadFilter, order: ThreadOrder, project_path: string | null, topic: string | null): string {
  return `filter=${filter}&order=${order}` + (project_path ? `&project_path=${project_path}` : '') + (topic !== null ? `&topic=${topic}` : '')
}

const isResponse = (value: unknown): value is MessageView => value !== undefined && value !== null && typeof value === 'object'

/**
 * The captured messages responses by request parameters. `messages_all` is the all-projects response under the
 * view the board opens first, and each `messages_by_project` entry is that project's response. Served
 * `message_views` are used as served. Any other filter, order or topic shows that no response is supplied for it.
 */
export function readMessageViews(captures: SynapseCaptures): MessageViews {
  const captured = captures.messages as Record<string, unknown>
  const views = captured.message_views
  if (isResponse(views)) return views as unknown as MessageViews
  const supplied: Record<string, MessageView> = {}
  if (isResponse(captured.messages_all)) supplied[messageViewKey('all', 'newest', null, null)] = captured.messages_all
  const byProject = captured.messages_by_project
  if (byProject !== undefined && byProject !== null && typeof byProject === 'object') {
    for (const [project_path, response] of Object.entries(byProject)) {
      if (isResponse(response)) supplied[messageViewKey('all', 'newest', project_path, null)] = response
    }
  }
  return supplied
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

/** The copy projection of the all-projects response (`messages_all`), or null when that response is not supplied. */
export function readCopyProjection(captures: SynapseCaptures): CopyProjection | null {
  const all = (captures.messages as Record<string, unknown>).messages_all as { copy_projection?: CopyProjection } | undefined
  return all?.copy_projection ?? null
}
