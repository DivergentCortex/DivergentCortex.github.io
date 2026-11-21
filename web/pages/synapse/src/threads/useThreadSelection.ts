import { useState } from 'react'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'
import type { ThreadMessage } from './ThreadMessages'

/** The selection and hand-off state of one thread list: what is filtered, staged, sent, read and replied to. */
export function useThreadSelection(sentIds: readonly number[]) {
  const [filter, setFilter] = useState<ThreadFilter>('all')
  const [order, setOrder] = useState<ThreadOrder>('newest')
  const [topic, setTopic] = useState<string | null>(null)
  const [reply, setReply] = useState<ThreadMessage | null>(null)
  const [staged, setStaged] = useState<ReadonlySet<number>>(() => new Set())
  const [sent, setSent] = useState<ReadonlySet<number>>(() => new Set(sentIds))
  const [read, setRead] = useState<ReadonlySet<number>>(() => new Set())

  function stage(message_id: number) {
    if (sent.has(message_id)) {
      setSent(previous => { const next = new Set(previous); next.delete(message_id); return next })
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
    setSent(previous => new Set([...previous, ...ids]))
    setStaged(previous => new Set([...previous].filter(id => !ids.includes(id))))
  }
  const markRead = (ids: number[]) => setRead(previous => new Set([...previous, ...ids]))
  const resetSent = (ids: number[]) => setSent(previous => new Set([...previous].filter(id => !ids.includes(id))))
  const clearStaged = () => setStaged(new Set())

  return { filter, setFilter, order, setOrder, topic, setTopic, reply, setReply, staged, sent, read, stage, copied, markRead, resetSent, clearStaged }
}

export type ThreadSelection = ReturnType<typeof useThreadSelection>
