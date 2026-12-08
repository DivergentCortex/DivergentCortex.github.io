import { logError } from '@modules/tslogger/browser'
import type { RecordedStep, RecordedSteps } from './tourTiming'

const STORAGE_KEY = 'synapse.walkthrough.timing'
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]|divergentcortex\.demo|.+\.localhost)$/

/** Recording and saved recordings exist only on this machine's own copy of the site, never on a public host. */
function localHost(): boolean {
  return LOCAL_HOST.test(window.location.hostname)
}

/** The authoring switch: a local host and `?author` in the address. */
export function authoringRequested(): boolean {
  return localHost() && new URLSearchParams(window.location.search).has('author')
}

/** The steps saved in this browser; none on a public host or when nothing readable is saved. */
export function savedSteps(): RecordedSteps {
  if (!localHost()) return {}
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as { steps: RecordedSteps }).steps : {}
  } catch (error) {
    logError(error, { source: 'tourTimingStore read' })
    return {}
  }
}

/** Keeps the steps in this browser. False when the browser refused. */
export function saveSteps(steps: RecordedSteps): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ steps }))
    return true
  } catch (error) {
    logError(error, { source: 'tourTimingStore save' })
    return false
  }
}

let current: RecordedSteps = savedSteps()

/** Makes these recordings the ones playback reads ahead of the shipped profile. */
export function setCurrentSteps(steps: RecordedSteps): void {
  current = steps
}

export function currentStep(step: string): RecordedStep | undefined {
  return current[step]
}
