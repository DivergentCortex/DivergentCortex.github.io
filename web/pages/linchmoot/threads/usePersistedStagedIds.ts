import { useEffect, useState } from 'react'
import { logError } from '@modules/tslogger/browser'

const STORAGE_KEY = 'linchmoot.threads.staged'

function readStagedIds(): ReadonlySet<number> {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    return new Set(Array.isArray(parsed) ? parsed.filter(Number.isInteger) : [])
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'staged messages read' })
    return new Set()
  }
}

function writeStagedIds(ids: ReadonlySet<number>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'staged messages write' })
  }
}

/**
 * The message ids staged for the hand-off. They are reader state, kept in this browser so a refresh keeps them
 * and every open tab of the page shows the same checked rows: another tab's change arrives as a storage event.
 */
export function usePersistedStagedIds() {
  const [staged, setStaged] = useState<ReadonlySet<number>>(readStagedIds)

  useEffect(() => writeStagedIds(staged), [staged])

  useEffect(() => {
    const controller = new AbortController()
    window.addEventListener('storage', event => {
      if (event.key === STORAGE_KEY || event.key === null) setStaged(readStagedIds())
    }, { signal: controller.signal })
    return () => controller.abort()
  }, [])

  return [staged, setStaged] as const
}
