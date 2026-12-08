import { useCallback, useEffect, useRef, useState } from 'react'
import { pointerMilliseconds, shippedSteps } from './tourPacing'
import { recordedAction, type RecordedAction, type RecordedSteps } from './tourTiming'
import { savedSteps, saveSteps, setCurrentSteps } from './tourTimingStore'

export type RecorderState = 'idle' | 'recording' | 'paused'

/** How often the elapsed reading on the panel refreshes. */
const TICK_MS = 100
/** Controls whose clicks are not part of a step: the recorder itself, and the tour's playback, history and exit. */
const NOT_AN_ACTION = '[data-tour-recorder], [data-tour-playback-control], [data-tour-not-action]'

interface TimingRecorderInput {
  /** The step's identity in the timing profile, or undefined while no step is up. */
  step: string | undefined
  /** The words on screen now, or null when no step panel is showing. */
  copy: string | null
  /** Where the step sits in the tour's history, so it can be returned to. */
  stop: number
}

export interface TimingRecorder {
  state: RecorderState
  steps: RecordedSteps
  step: string | undefined
  elapsed: number
  saved: boolean
  /** The history position a step was recorded at in this visit. */
  stopOf: (step: string) => number | undefined
  start: () => void
  pause: () => void
  resume: () => void
  finish: () => void
  save: () => void
  exportProfile: () => void
}

/**
 * Records the tour as the author drives it. Each click on the page ends one action of the step on screen, timed
 * from the words appearing or the click before. Returning to a step and acting again replaces that step alone.
 */
export function useTimingRecorder({ step, copy, stop }: TimingRecorderInput): TimingRecorder {
  const [state, setState] = useState<RecorderState>('idle')
  const [steps, setSteps] = useState<RecordedSteps>(savedSteps)
  const [saved, setSaved] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const clock = useRef<{ step: string | undefined; mark: number; actions: RecordedAction[] }>({ step: undefined, mark: 0, actions: [] })
  const stops = useRef(new Map<string, number>())
  const pausedAt = useRef(0)
  const live = useRef({ copy, stop })
  live.current = { copy, stop }

  useEffect(() => setCurrentSteps(steps), [steps])

  // The clock starts when a step's words appear, the same moment autoplay's wait starts.
  useEffect(() => {
    if (!step || copy === null) return
    const actions = clock.current.step === step ? clock.current.actions : []
    const now = performance.now()
    clock.current = { step, mark: now, actions }
    // A step that appears during a pause has spent none of it yet.
    pausedAt.current = now
    setElapsed(0)
  }, [step, copy])

  useEffect(() => {
    if (state !== 'recording') return
    const lifecycle = new AbortController()
    window.addEventListener('click', event => {
      if (!event.isTrusted || !(event.target instanceof Element) || event.target.closest(NOT_AN_ACTION)) return
      const { step: name, mark, actions } = clock.current
      if (!name || live.current.copy === null) return
      const now = performance.now()
      const next = [...actions, recordedAction(mark, now, pointerMilliseconds(1))]
      clock.current = { step: name, mark: now, actions: next }
      stops.current.set(name, live.current.stop)
      setSteps(previous => ({ ...previous, [name]: { actions: next } }))
      setSaved(false)
    }, { capture: true, signal: lifecycle.signal })
    const tick = window.setInterval(() => setElapsed(performance.now() - clock.current.mark), TICK_MS)
    return () => {
      lifecycle.abort()
      window.clearInterval(tick)
    }
  }, [state])

  const start = useCallback(() => {
    clock.current = { ...clock.current, mark: performance.now(), actions: [] }
    setElapsed(0)
    setState('recording')
  }, [])
  const pause = useCallback(() => {
    pausedAt.current = performance.now()
    setState('paused')
  }, [])
  const resume = useCallback(() => {
    // The clock skips the time spent paused.
    clock.current.mark += performance.now() - pausedAt.current
    setState('recording')
  }, [])
  const finish = useCallback(() => setState('idle'), [])
  const save = useCallback(() => setSaved(saveSteps(steps)), [steps])
  const exportProfile = useCallback(() => {
    const profile = JSON.stringify({ steps: { ...shippedSteps, ...steps } }, null, 2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`${profile}\n`], { type: 'application/json' }))
    link.download = 'walkthrough-timing.json'
    link.setAttribute('data-tour-not-action', '')
    link.click()
    URL.revokeObjectURL(link.href)
  }, [steps])
  const stopOf = useCallback((name: string) => stops.current.get(name), [])

  return { state, steps, step, elapsed, saved, stopOf, start, pause, resume, finish, save, exportProfile }
}
