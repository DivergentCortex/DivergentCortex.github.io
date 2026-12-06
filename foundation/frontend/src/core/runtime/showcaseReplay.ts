/**
 * The demo's replay clock: one point in the authored story that every demo read is answered as of.
 * The page moves the point from beat to beat. Nothing here invents a row: it withholds rows that happen
 * after the point and reports a task's status as its recorded changes left it by then.
 */
export interface StatusChange {
  previous_status: string | null
  new_status: string
  changed_at: string
}

export interface TimedMessage {
  message_id: number
  created_at: string
}

let cursor: number | null = null
const times = new Map<number, string>()

/** Moves the clock to the thread message with this id, or releases it so every row shows. */
export function setReplayCursor(messageId: number | null): void {
  cursor = messageId
}

export function replayCursor(): number | null {
  return cursor
}

/** Remembers the recorded time of each message read from the thread, so the clock's point has a time. */
export function rememberMessageTimes(items: readonly TimedMessage[]): void {
  for (const item of items) times.set(item.message_id, item.created_at)
}

/** The recorded time of the message the clock stands on; null while the clock is released or the thread is unread. */
export function replayTime(): string | null {
  return cursor === null ? null : times.get(cursor) ?? null
}

/** A task's status as its recorded changes left it at `at`; null when the task has no recorded changes. */
export function statusAsOf(changes: readonly StatusChange[], at: string): string | null {
  if (changes.length === 0) return null
  const ordered = [...changes].sort((a, b) => a.changed_at < b.changed_at ? -1 : 1)
  const past = ordered.filter(change => change.changed_at <= at)
  return past.length === 0 ? ordered[0].previous_status : past[past.length - 1].new_status
}
