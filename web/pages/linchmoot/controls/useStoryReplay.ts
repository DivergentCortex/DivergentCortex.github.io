import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { setReplayCursor } from '@/core/runtime/showcaseReplay'
import cursors from '../config/story-replay.json'

const STORY_CURSORS: Readonly<Record<string, number>> = cursors

/**
 * Holds the demo's replay point at the time of the tour step on screen, so the Threads and Tasks the visitor
 * reads show only what had happened by then. The point is released when the tour ends.
 */
export function useStoryReplay(clock: string | undefined, touring: boolean): void {
  const client = useQueryClient()
  const held = useRef(false)
  useEffect(() => {
    if (!import.meta.env.VITE_SHOWCASE) return
    const refresh = () => { void client.invalidateQueries({ queryKey: ['api-response'] }) }
    const point = clock === undefined ? undefined : STORY_CURSORS[clock]
    if (touring && point !== undefined) {
      held.current = true
      setReplayCursor(point)
      refresh()
    } else if (!touring && held.current) {
      held.current = false
      setReplayCursor(null)
      refresh()
    }
  }, [clock, touring, client])
}
