import { useEffect, useState } from 'react'
import { logError } from '@modules/tslogger/browser'

interface PolledRead {
  error: Error | null
  isFetched: boolean
  isSuccess: boolean
}

/**
 * Refetching a read that has never succeeded puts it back to pending and clears its error.
 * The returned function answers with the last failure until the read settles again, so a
 * polling view keeps its failure state. Gate the view's loader on `isFetched`.
 */
export function useHeldFailures() {
  const [held] = useState(() => new Map<string, string>())
  return (key: string, read: PolledRead): string | undefined => {
    if (read.error) held.set(key, read.error.message)
    else if (read.isSuccess || !read.isFetched) held.delete(key)
    return held.get(key)
  }
}

/** The held failure of one polled read, logged under `source` each time its message changes. */
export function useLoggedFailure(key: string, read: PolledRead, source: string): string | undefined {
  const failure = useHeldFailures()(key, read)
  useEffect(() => {
    if (failure !== undefined) logError(new Error(failure), { source })
  }, [failure, source])
  return failure
}
