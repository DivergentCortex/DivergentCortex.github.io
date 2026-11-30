import { useQuery } from '@tanstack/react-query'
import type { CaptureReader, ViewParams, ViewResult } from './captureSource'

/**
 * One view through a page's read switch, with the loading state the fetch gives every source. `data` is the
 * ViewResult once read: a served response, or a "not captured" or "unavailable" result the page shows as unserved.
 */
export function useCaptureView<T>(reader: CaptureReader, route: string, view: string, params: ViewParams = {}) {
  return useQuery<ViewResult<T>, Error>({
    queryKey: ['capture-view', reader.settings.source, route, view, params],
    queryFn: () => reader.readView<T>(route, view, params),
    retry: false,
    staleTime: Infinity,
  })
}
