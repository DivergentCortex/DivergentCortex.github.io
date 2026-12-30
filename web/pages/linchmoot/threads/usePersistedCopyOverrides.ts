import { useEffect, useState } from 'react'
import { logError } from '@modules/tslogger/browser'

const STORAGE_KEY = 'linchmoot.threads.copy.overrides'

type CopyOverrides = ReadonlyMap<number, boolean>

function readCopyOverrides(): CopyOverrides {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(parsed)) return new Map()
    const entries = parsed.filter((entry): entry is [number, boolean] =>
      Array.isArray(entry) && Number.isInteger(entry[0]) && typeof entry[1] === 'boolean')
    return new Map(entries)
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'copy marks read' })
    return new Map()
  }
}

function writeCopyOverrides(overrides: CopyOverrides): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...overrides]))
  } catch (error) {
    logError(error instanceof Error ? error : new Error(String(error)), { source: 'copy marks write' })
  }
}

/**
 * The copied marks the reader has set: a message copied is marked, a reset sent status clears the mark.
 * They are reader state, kept in this browser so a refresh keeps the checked rows and every open tab
 * shows the same ones: another tab's change arrives as a storage event.
 */
export function usePersistedCopyOverrides() {
  const [overrides, setOverrides] = useState<CopyOverrides>(readCopyOverrides)

  useEffect(() => writeCopyOverrides(overrides), [overrides])

  useEffect(() => {
    const controller = new AbortController()
    window.addEventListener('storage', event => {
      if (event.key === STORAGE_KEY || event.key === null) setOverrides(readCopyOverrides())
    }, { signal: controller.signal })
    return () => controller.abort()
  }, [])

  return [overrides, setOverrides] as const
}
