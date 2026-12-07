import { useEffect, useRef, useState } from 'react'
import { dwellMilliseconds, pointerMilliseconds, retryMilliseconds, typingMilliseconds } from './tourPacing'
import { planTourStep } from './tourPlayback'

/** How many looks for a control that never becomes ready before the tour stops and hands control back. */
const SEARCH_LIMIT = 12

interface TourAutoplay {
  enabled: boolean
  playing: boolean
  speed: number
  /** The words on screen now, or null when no step panel is showing. */
  copy: string | null
  orientation: number | null
  selector: string | undefined
  project: string
  /** True while the beat on screen revises a task specification. */
  revising: boolean
  onPause: () => void
}

/**
 * Plays the tour: each step stays up long enough to read, the pointer rests on the control, the tour performs
 * the real action, and the next step's dwell begins. Any real click or key press from the visitor pauses it.
 * Returns the control the pointer is resting on, when there is one.
 */
export function useTourAutoplay({ enabled, playing, speed, copy, orientation, selector, project, revising, onPause }: TourAutoplay): HTMLElement | null {
  const [pointer, setPointer] = useState<HTMLElement | null>(null)
  const [round, setRound] = useState(0)
  const searches = useRef(0)
  const read = useRef<string | null>(null)

  useEffect(() => {
    if (!enabled || !playing || !selector || copy === null) return
    const timers: number[] = []
    // Words the visitor has already had time to read do not hold the next action back a second time.
    const unread = copy !== read.current
    const wait = searches.current > 0 || !unread ? retryMilliseconds(speed) : typingMilliseconds(copy, speed) + dwellMilliseconds(copy, speed)
    timers.push(window.setTimeout(() => {
      const plan = planTourStep(orientation, selector, project, revising)
      if (!plan) {
        searches.current += 1
        if (searches.current >= SEARCH_LIMIT) onPause()
        else setRound(count => count + 1)
        return
      }
      searches.current = 0
      read.current = copy
      setPointer(plan.target)
      timers.push(window.setTimeout(() => {
        setPointer(null)
        plan.run()
        setRound(count => count + 1)
      }, pointerMilliseconds(speed)))
    }, wait))
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      setPointer(null)
    }
  }, [enabled, playing, speed, copy, orientation, selector, project, revising, round, onPause])

  useEffect(() => {
    if (!enabled || !playing) return
    function takeOver(event: Event) {
      if (event.isTrusted && event.target instanceof Element && !event.target.closest('[data-tour-playback-control]')) onPause()
    }
    window.addEventListener('pointerdown', takeOver, true)
    window.addEventListener('keydown', takeOver, true)
    return () => {
      window.removeEventListener('pointerdown', takeOver, true)
      window.removeEventListener('keydown', takeOver, true)
    }
  }, [enabled, playing, onPause])

  return pointer
}
