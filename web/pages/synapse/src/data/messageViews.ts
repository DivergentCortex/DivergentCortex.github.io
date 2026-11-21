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

/** The ids the messages response's copy projection lists as sent to the advisor. */
export function readSentMessageIds(captures: SynapseCaptures): readonly number[] {
  return (capturedSlice(captures, 'messages', 'messages') as { copy_projection: { sent_message_ids: number[] } }).copy_projection.sent_message_ids
}
