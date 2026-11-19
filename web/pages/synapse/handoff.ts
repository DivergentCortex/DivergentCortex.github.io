/**
 * Synapse Watch Board hand-off rules. Reference implementation: port to
 * sites/web/synapse/handoff.ts without changing behaviour, and keep it pure
 * (no React, no fetch). Every rule here is covered by ACCEPTANCE.md § Copy rules.
 *
 * Two independent states per message:
 *   read  = the operator's own read cursor (operator_unread). Only markRead changes it.
 *   sent  = handed to the advisor (advisor_sent_at). Every copy sets it.
 * Staged is client-only UI state: the ids ticked for the next copy.
 */

export interface HandoffMessage {
  message_id: number
  project_path: string
  project_name: string
  sender_id: string
  kind: string
  topic: string | null
  body: string
  created_at: string
  operator_unread: boolean
  advisor_sent_at: string | null
}

export const OPERATOR_ID = 'operator'
export const LAST_N_OPTIONS = [5, 10, 15, 20, 25] as const
export type LastScope = 'all' | 'operator'

/** The operator's own messages are always read. */
export function isUnread(m: HandoffMessage): boolean {
  return m.sender_id !== OPERATOR_ID && m.operator_unread
}

export function isSent(m: HandoffMessage): boolean {
  return m.advisor_sent_at !== null
}

/** Highest sent message_id per project. 0 when nothing has been sent. */
export function lastHandoffByProject(messages: readonly HandoffMessage[]): Map<string, number> {
  const out = new Map<string, number>()
  for (const m of messages) {
    if (!isSent(m)) continue
    out.set(m.project_path, Math.max(out.get(m.project_path) ?? 0, m.message_id))
  }
  return out
}

/** Every bucket is computed over the messages in the selected projects. */
export function handoffBuckets(messages: readonly HandoffMessage[], staged: ReadonlySet<number>) {
  const last = lastHandoffByProject(messages)
  const lastFor = (m: HandoffMessage) => last.get(m.project_path) ?? 0
  return {
    /** "Copy new": unread, sent or not. */
    unread: messages.filter(isUnread),
    /** "unsent": never sent and newer than that project's last hand-off. */
    unsent: messages.filter((m) => !isSent(m) && m.message_id > lastFor(m)),
    /** "N skipped": never sent but older than that project's last hand-off. */
    skipped: messages.filter((m) => !isSent(m) && m.message_id < lastFor(m)),
    /** "selected": the ticked messages. */
    staged: messages.filter((m) => staged.has(m.message_id)),
    sentCount: messages.filter(isSent).length,
  }
}

/** "last [N] [scope]": the newest N, optionally only the operator's own. */
export function lastN(messages: readonly HandoffMessage[], n: number, scope: LastScope): HandoffMessage[] {
  const pool = scope === 'operator' ? messages.filter((m) => m.sender_id === OPERATOR_ID) : messages
  return [...pool].sort((a, b) => a.message_id - b.message_id).slice(-n)
}

/** Box state for SelectBox. Sent wins over staged; a message is never both. */
export function boxState(m: HandoffMessage, staged: ReadonlySet<number>): 'empty' | 'staged' | 'done' {
  if (isSent(m)) return 'done'
  return staged.has(m.message_id) ? 'staged' : 'empty'
}

/**
 * Clipboard text. One block per project, in the order the projects are given.
 * Within a block, oldest first. created_at exactly as the server returned it.
 */
export function formatForClipboard(batch: readonly HandoffMessage[], projectOrder: readonly string[]): string {
  const blocks: string[] = []
  for (const path of projectOrder) {
    const list = batch.filter((m) => m.project_path === path).sort((a, b) => a.message_id - b.message_id)
    if (list.length === 0) continue
    const header =
      `Source: Synapse shared thread\n` +
      `Project: ${list[0].project_name} (${path})\n` +
      `Messages: ${list.length}, #${list[0].message_id} to #${list[list.length - 1].message_id}\n\n`
    const lines = list.map(
      (m) => `#${m.message_id} [${m.created_at}] ${m.sender_id} ${m.kind}${m.topic ? ` [${m.topic}]` : ''}\n${m.body}`,
    )
    blocks.push(header + lines.join('\n\n'))
  }
  return blocks.join('\n\n')
}

/**
 * After a successful clipboard write: mark the batch sent (server) and
 * unstage it (client). Never touch the read cursor here.
 * On a clipboard failure: mark nothing, unstage nothing, show the error and
 * a selectable text box holding the same text.
 */
export function afterCopy(staged: ReadonlySet<number>, batch: readonly HandoffMessage[]): Set<number> {
  const next = new Set(staged)
  for (const m of batch) next.delete(m.message_id)
  return next
}
