import { useState } from 'react'
import type { CopyProjection } from '../data/messageViews'
import type { ThreadFilter, ThreadOrder } from './ThreadControls'
import { usePersistedCopyOverrides } from './usePersistedCopyOverrides'
import { usePersistedStagedIds } from './usePersistedStagedIds'

export interface HandoffCounts { sent: number | null; unsent: number | null; unread: string | null }

export function useThreadSelection(
  projection: CopyProjection | null,
  filter: ThreadFilter,
  setFilter: (filter: ThreadFilter) => void,
) {
  const [order, setOrder] = useState<ThreadOrder>('newest')
  const [staged, setStaged] = usePersistedStagedIds()
  const [copyOverrides, setCopyOverrides] = usePersistedCopyOverrides()
  const [read, setRead] = useState<ReadonlySet<number>>(() => new Set())

  const projectedSent = projection?.sent_message_ids ?? []
  const projectedUnsent = projection?.unsent_message_ids ?? []
  const sent = new Set(projectedSent)
  const unsent = new Set(projectedUnsent)
  let moved = false
  for (const id of [...projectedSent, ...projectedUnsent]) {
    const override = copyOverrides.get(id)
    if (override === undefined) continue
    moved ||= sent.has(id) !== override
    if (override) {
      unsent.delete(id)
      sent.add(id)
    } else {
      sent.delete(id)
      unsent.add(id)
    }
  }
  const projectedUnread = projection?.unread_message_ids ?? []
  const unread = new Set(projectedUnread.filter(id => !read.has(id)))

  function updateCopy(ids: readonly number[], copied: boolean) {
    setCopyOverrides(previous => {
      const next = new Map(previous)
      for (const id of ids) next.set(id, copied)
      return next
    })
  }
  function stage(message_id: number) {
    if (sent.has(message_id)) {
      updateCopy([message_id], false)
      return
    }
    setStaged(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }
  function copied(ids: number[]) {
    updateCopy(ids, true)
    setStaged(previous => new Set([...previous].filter(id => !ids.includes(id))))
  }
  const counts: HandoffCounts = {
    sent: moved ? null : projection?.sent_count ?? null,
    unsent: moved ? null : projection?.unsent_count ?? null,
    unread: unread.size === projectedUnread.length ? projection?.unread_count_label ?? null : null,
  }

  return {
    filter, setFilter, order, setOrder,
    staged, sent, unsent, unread, read, counts, stage, copied,
    markRead: (ids: number[]) => setRead(previous => new Set([...previous, ...ids])),
    resetSent: (ids: readonly number[]) => updateCopy(ids, false),
    clearStaged: () => setStaged(new Set()),
  }
}

export type ThreadSelection = ReturnType<typeof useThreadSelection>
