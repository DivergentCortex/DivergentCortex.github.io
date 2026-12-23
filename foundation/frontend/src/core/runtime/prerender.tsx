import { prerender } from 'react-dom/static'
import type { QueryClient } from '@tanstack/react-query'
import { Runtime } from './Runtime'

/** The longest a route may take to settle its lazy pages and scenes before the build stops. */
const SETTLE_LIMIT_MS = 60_000

/**
 * React writes a settled boundary larger than this many bytes (12800 by default) as a hidden segment that a
 * script swaps in, leaving the loading fallback in the document. The document is the finished page, so every
 * settled boundary is written in place however long the page is.
 */
const INLINE_BOUNDARY_BYTES = Number.MAX_SAFE_INTEGER

/** What React writes for a boundary it did not write in place: a placeholder template or a hidden segment. */
const DEFERRED_BOUNDARY = /<template id="B:\d+"|<div hidden id="S:\d+"/

/**
 * Draws the page at `path` through the same Runtime and shell the browser runs and returns its HTML for
 * the inside of #root. It waits for every lazy page and scene to load, so no loading fallback is in the
 * result, and it fails when any part of the page cannot be drawn on the server or is left to a swap script.
 */
export async function prerenderRoute(path: string, client?: QueryClient): Promise<string> {
  const failures: Error[] = []
  const { prelude } = await prerender(<Runtime path={path} client={client} />, {
    signal: AbortSignal.timeout(SETTLE_LIMIT_MS),
    progressiveChunkSize: INLINE_BOUNDARY_BYTES,
    onError: (error) => { failures.push(error instanceof Error ? error : new Error(String(error))) },
  })
  const html = await new Response(prelude).text()
  if (failures.length > 0) throw new Error(`Prerender of ${path} failed: ${failures.map((failure) => failure.message).join('; ')}`)
  if (DEFERRED_BOUNDARY.test(html)) throw new Error(`Prerender of ${path} left a boundary to a swap script instead of writing it in place.`)
  return html
}
