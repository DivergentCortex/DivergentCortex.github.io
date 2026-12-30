import { useEffect, useRef, useState } from 'react'
import { recordedActions, retryMilliseconds, stepActionTiming } from './tourPacing'
import { planTourStep } from './tourPlayback'
import type { RecordedAction } from './tourTiming'

/** How many looks for a control that never becomes ready before the tour stops and hands control back. */
const SEARCH_LIMIT = 12

interface TourAutoplay {
  enabled: boolean
  playing: boolean
  speed: number
  /** The words on screen now, or null when no step panel is showing. */
  copy: string | null
  /** The step's identity in the timing profile. */
  step: string | undefined
  /** Changes when the tour replays from an opening state, so a step's actions start over. */
  run: number
  orientation: number | null
  selector: string | undefined
  project: string
  /** True while the beat on screen revises a task specification. */
  revising: boolean
  navigation?: boolean
  onPause: () => void
}

/**
 * Plays the tour: each step stays up long enough to read, the pointer rests on the control, the tour performs
 * the real action, and the next step's dwell begins. Any real click or key press from the visitor pauses it.
 * Returns the control the pointer is resting on, when there is one.
 */
export function useTourAutoplay({ enabled, playing, speed, copy, step, run, orientation, selector, project, revising, navigation, onPause }: TourAutoplay): HTMLElement | null {
  const [pointer, setPointer] = useState<HTMLElement | null>(null)
  const [round, setRound] = useState(0)
  const searches = useRef(0)
  const read = useRef<string | null>(null)

  /** The step on screen in this run, its recording, and the actions of it the tour has not performed yet. */
  const pending = useRef<{ key: string; recording: readonly RecordedAction[]; actions: RecordedAction[] }>(
    { key: '', recording: [], actions: [] })

  useEffect(() => {
    const current = enabled ? step : undefined
    const key = current ? `${run}|${current}` : ''
    const recording = recordedActions(current)
    // A step the author has just recorded again is played from its new recording.
    if (pending.current.key !== key || pending.current.recording !== recording) {
      pending.current = { key, recording, actions: [...recording] }
    }
    if (!enabled || !playing || !selector || copy === null) return
    const timers: number[] = []
    // Words the visitor has already had time to read do not hold the next action back a second time.
    const timing = stepActionTiming(pending.current.actions[0], copy, copy !== read.current, speed)
    const wait = searches.current > 0 ? retryMilliseconds(speed) : timing.wait
    timers.push(window.setTimeout(() => {
      const plan = planTourStep(orientation, selector, project, revising, navigation)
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
        pending.current.actions.shift()
        plan.run()
        setRound(count => count + 1)
      }, timing.pointer))
    }, wait))
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      setPointer(null)
    }
  }, [enabled, playing, speed, copy, step, run, orientation, selector, project, revising, navigation, round, onPause])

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
