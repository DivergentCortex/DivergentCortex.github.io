import { useCallback, useEffect, useRef, useState } from 'react'
import { log } from '@modules/tslogger/browser'
import { pointerMilliseconds, shippedSteps } from './tourPacing'
import { recordedAction, type RecordedAction, type RecordedSteps } from './tourTiming'
import { currentSteps, discardSteps, exportSteps, saveSteps, setCurrentSteps } from './tourTimingStore'

export type RecorderState = 'idle' | 'recording' | 'paused'

/** How often the elapsed reading on the panel refreshes. */
const TICK_MS = 100
/** Only a click on a control is an action of a step; a click on text or empty space is not. */
const CONTROL = 'button, a[href], input, select, textarea, label, summary, [role="button"], [role="option"], [role="menuitem"], [role="tab"], [role="radio"], [role="checkbox"], [role="combobox"]'
/** Controls whose clicks are not part of a step: the recorder itself, and the tour's playback, history and exit. */
const NOT_AN_ACTION = '[data-tour-recorder], [data-tour-playback-control], [data-tour-not-action]'

interface TimingRecorderInput {
  /** The step's identity in the timing profile, or undefined while no step is up. */
  step: string | undefined
  /** The words on screen now, or null when no step panel is showing. */
  copy: string | null
  /** The history position of the state on screen, or undefined when the tour cannot return to it. */
  stop: number | undefined
}

export interface TimingRecorder {
  state: RecorderState
  steps: RecordedSteps
  step: string | undefined
  /** Time on the step on screen, pauses excluded. */
  elapsed: number
  saved: boolean
  /** What the browser last refused, or null. */
  failure: string | null
  /** The history position a step's first action was recorded at in this run of the tour. */
  stopOf: (step: string) => number | undefined
  start: () => void
  pause: () => void
  resume: () => void
  finish: () => void
  /** Starts the take of the step on screen over. */
  retake: () => void
  /** The tour restarted, so earlier history positions no longer apply. */
  newRun: () => void
  save: () => void
  discard: () => void
  exportProfile: () => void
}

/**
 * Records the tour as the author drives it. Each click on a control ends one action of the step on screen, timed
 * from the words appearing or the click before. Returning to a step and acting again replaces that step alone.
 */
export function useTimingRecorder({ step, copy, stop }: TimingRecorderInput): TimingRecorder {
  const [state, setState] = useState<RecorderState>('idle')
  const [steps, setSteps] = useState<RecordedSteps>(currentSteps)
  const [saved, setSaved] = useState(true)
  const [failure, setFailure] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)
  /** `mark` is where the next action's time starts; `since` is where the step's time starts. */
  const clock = useRef<{ step: string | undefined; mark: number; since: number; actions: RecordedAction[] }>(
    { step: undefined, mark: 0, since: 0, actions: [] })
  const stops = useRef(new Map<string, number>())
  const pausedAt = useRef<number | null>(null)
  const live = useRef({ copy, stop })
  live.current = { copy, stop }

  useEffect(() => setCurrentSteps(steps), [steps])

  // The clock starts when a step's words appear, the same moment autoplay's wait starts.
  useEffect(() => {
    if (!step || copy === null) return
    const now = performance.now()
    const same = clock.current.step === step
    // A step that appears during a pause has spent none of it; one already up has spent the pause so far.
    const since = same ? clock.current.since + (pausedAt.current === null ? 0 : now - pausedAt.current) : now
    if (pausedAt.current !== null) pausedAt.current = now
    clock.current = { step, mark: now, since, actions: same ? clock.current.actions : [] }
    if (!same) setElapsed(0)
  }, [step, copy])

  useEffect(() => {
    if (state !== 'recording') return
    const lifecycle = new AbortController()
    window.addEventListener('click', event => {
      if (!event.isTrusted || !(event.target instanceof Element) || event.target.closest(NOT_AN_ACTION)) return
      const control = event.target.closest(CONTROL)
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return
      const { step: name, mark, since, actions } = clock.current
      if (!name || live.current.copy === null) return
      const now = performance.now()
      const next = [...actions, recordedAction(mark, now, pointerMilliseconds(1))]
      clock.current = { step: name, mark: now, since, actions: next }
      // The first action's state is the step's opening, which is where a return goes.
      if (actions.length === 0) {
        if (live.current.stop === undefined) stops.current.delete(name)
        else stops.current.set(name, live.current.stop)
      }
      setSteps(previous => ({ ...previous, [name]: { actions: next } }))
      setSaved(false)
    }, { capture: true, signal: lifecycle.signal })
    const tick = window.setInterval(() => setElapsed(performance.now() - clock.current.since), TICK_MS)
    return () => {
      lifecycle.abort()
      window.clearInterval(tick)
    }
  }, [state])

  const retake = useCallback(() => {
    const now = performance.now()
    clock.current = { ...clock.current, mark: now, since: now, actions: [] }
    if (pausedAt.current !== null) pausedAt.current = now
    setElapsed(0)
  }, [])
  const newRun = useCallback(() => {
    stops.current.clear()
    retake()
  }, [retake])
  const start = useCallback(() => {
    pausedAt.current = null
    retake()
    setState('recording')
    log(`Walkthrough timing: recording started on step ${clock.current.step}`, 'info')
  }, [retake])
  const pause = useCallback(() => {
    pausedAt.current = performance.now()
    setState('paused')
  }, [])
  const resume = useCallback(() => {
    // The clock skips the time spent paused.
    const skipped = pausedAt.current === null ? 0 : performance.now() - pausedAt.current
    clock.current.mark += skipped
    clock.current.since += skipped
    pausedAt.current = null
    setState('recording')
  }, [])
  const finish = useCallback(() => {
    if (state === 'idle') return
    pausedAt.current = null
    setState('idle')
    log(`Walkthrough timing: recording stopped on step ${clock.current.step}`, 'info')
  }, [state])
  const save = useCallback(() => {
    const kept = saveSteps(steps)
    setSaved(kept)
    setFailure(kept ? null : 'Save failed: this browser refused to keep the recording.')
  }, [steps])
  const discard = useCallback(() => {
    if (!discardSteps()) {
      setFailure('Discard failed: this browser refused to remove the recording.')
      return
    }
    setSteps({})
    setSaved(true)
    setFailure(null)
    newRun()
  }, [newRun])
  const exportProfile = useCallback(() => {
    setFailure(exportSteps({ ...shippedSteps, ...steps }) ? null : 'Export failed: this browser refused the download.')
  }, [steps])
  const stopOf = useCallback((name: string) => stops.current.get(name), [])

  return { state, steps, step, elapsed, saved, failure, stopOf, start, pause, resume, finish, retake, newRun, save, discard, exportProfile }
}
