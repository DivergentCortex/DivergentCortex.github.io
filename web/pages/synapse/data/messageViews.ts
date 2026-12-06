import type { ThreadFilter } from '../threads/ThreadControls'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { useSynapseResponse } from './liveApi'

export interface MessageView {
  ok: boolean
  items: readonly ThreadMessage[]
  returned: number
  available?: number
  complete: boolean
  next_page?: number | null
  copy_projection?: CopyProjection | null
}

export interface CopyProjection {
  sent_count: number
  unsent_count: number
  sent_message_ids: readonly number[]
  unsent_message_ids: readonly number[]
  unread_message_ids: readonly number[]
  unread_count_label: string
}

export function isSystemMessage({ sender_role, sender_id }: ThreadMessage): boolean {
  return sender_role === 'system' || sender_id === 'synapse-system' || sender_id === 'synapse-launcher'
}

export function useMessages(project_path: string | null, filter: ThreadFilter = 'all', enabled = true, page = 1, replayUntil?: number) {
  return useSynapseResponse<MessageView>('thread', 'messages', {
    project_path, page: page === 1 ? undefined : page, page_size: 100, response_requested: filter === 'response' ? true : undefined,
    replay_until: replayUntil,
  }, enabled)
}
