import { useState } from 'react'
import type { CopyProjection } from '../data/messageViews'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'
import type { ThreadMessage } from './ThreadMessages'

const NO_IDS: readonly number[] = []

/** The bucket figures the hand-off bar shows: the projection's own value, or null (not reported) when no projection exists or a showcase action has moved the bucket and the server has not recounted it. */
export interface HandoffCounts { sent: number | null; unsent: number | null; unread: string | null }
const NO_COUNTS: HandoffCounts = { sent: null, unsent: null, unread: null }

/** The selection and hand-off state of one thread list: what is filtered, staged, sent, unsent, unread and replied to. The sent, unsent and unread buckets start as the supplied copy projection lists them; a list with no projection starts with empty buckets. */
export function useThreadSelection(projection: CopyProjection | null) {
  const [filter, setFilter] = useState<ThreadFilter>('all')
  const [order, setOrder] = useState<ThreadOrder>('newest')
  const [topic, setTopic] = useState<string | null>(null)
  const [reply, setReply] = useState<ThreadMessage | null>(null)
  const [staged, setStaged] = useState<ReadonlySet<number>>(() => new Set())
  const [sent, setSent] = useState<ReadonlySet<number>>(() => new Set(projection?.sent_message_ids ?? NO_IDS))
  const [unsent, setUnsent] = useState<ReadonlySet<number>>(() => new Set(projection?.unsent_message_ids ?? NO_IDS))
  const [unread, setUnread] = useState<ReadonlySet<number>>(() => new Set(projection?.unread_message_ids ?? NO_IDS))
  const [read, setRead] = useState<ReadonlySet<number>>(() => new Set())
  const [moved, setMoved] = useState({ sent: false, unsent: false, unread: false })

  function unsend(ids: readonly number[]) {
    setMoved(previous => ({ ...previous, sent: true, unsent: true }))
    setSent(previous => new Set([...previous].filter(id => !ids.includes(id))))
    setUnsent(previous => new Set([...previous, ...ids]))
  }
  function stage(message_id: number) {
    if (sent.has(message_id)) {
      unsend([message_id])
      return
    }
    setStaged(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }
  const copied = (ids: number[]) => {
    setMoved(previous => ({ ...previous, sent: true, unsent: true }))
    setSent(previous => new Set([...previous, ...ids]))
    setUnsent(previous => new Set([...previous].filter(id => !ids.includes(id))))
    setStaged(previous => new Set([...previous].filter(id => !ids.includes(id))))
  }
  const markRead = (ids: number[]) => {
    setUnread(previous => new Set([...previous].filter(id => !ids.includes(id))))
    setRead(previous => new Set([...previous, ...ids]))
    setMoved(previous => ({ ...previous, unread: true }))
  }
  const counts: HandoffCounts = projection === null ? NO_COUNTS : {
    sent: moved.sent ? null : projection.sent_count,
    unsent: moved.unsent ? null : projection.unsent_count,
    unread: moved.unread ? null : projection.unread_count_label,
  }
  const clearStaged = () => setStaged(new Set())

  return {
    filter, setFilter, order, setOrder, topic, setTopic, reply, setReply,
    staged, sent, unsent, unread, read, counts,
    stage, copied, markRead, resetSent: unsend, clearStaged,
  }
}

export type ThreadSelection = ReturnType<typeof useThreadSelection>
