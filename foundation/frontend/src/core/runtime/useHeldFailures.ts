import { useEffect, useState } from 'react'
import { logError } from '@modules/tslogger/browser'

interface PolledRead {
  error: Error | null
  isFetched: boolean
  isSuccess: boolean
}

/**
 * A refetch of a read that has never succeeded returns it to pending and clears its
 * error. This holds the last failure until the read settles again, so a polling view
 * keeps its failure state instead of alternating with the loader. Gate the loader on
 * `isFetched`, not `isPending`.
 */
export function useHeldFailures() {
  const [held] = useState(() => new Map<string, string>())
  return (key: string, read: PolledRead): string | undefined => {
    if (read.error) held.set(key, read.error.message)
    else if (read.isSuccess || !read.isFetched) held.delete(key)
    return held.get(key)
  }
}

/** One polled read's held failure, logged with its `key`, the request path, under `source` each time it changes. */
export function useLoggedFailure(key: string, read: PolledRead, source: string): string | undefined {
  const failure = useHeldFailures()(key, read)
  useEffect(() => {
    if (failure !== undefined) logError(new Error(`${key}: ${failure}`), { source })
  }, [failure, key, source])
  return failure
}
