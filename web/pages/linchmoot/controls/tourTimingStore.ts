import { configureLogging, createConsoleSink, log, logError } from '@modules/tslogger/browser'
import { isRecordedSteps, type RecordedStep, type RecordedSteps } from './tourTiming'

const STORAGE_KEY = 'linchmoot.walkthrough.timing'
const EXPORT_NAME = 'walkthrough-timing.json'
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\]|divergentcortex\.demo|.+\.localhost)$/

/** Recording and saved recordings exist only on this machine's own copy of the site, never on a public host. */
function localHost(): boolean {
  return typeof window !== 'undefined' && LOCAL_HOST.test(window.location.hostname)
}

/** The authoring switch: a local host and `?author` in the address. */
export function authoringRequested(): boolean {
  return localHost() && new URLSearchParams(window.location.search).has('author')
}

// The showcase has no log route, so an authoring visit writes its records to the console.
if (import.meta.env.VITE_SHOWCASE && authoringRequested()) configureLogging({ sinks: [createConsoleSink()] })

/** The steps saved in this browser; none on a public host or when nothing readable is saved. */
function savedSteps(): RecordedSteps {
  if (!localHost()) return {}
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) return {}
    const steps = (JSON.parse(saved) as { steps?: unknown } | null)?.steps
    if (!isRecordedSteps(steps)) throw new Error(`localStorage ${STORAGE_KEY} does not hold a timing profile`)
    log(`Walkthrough timing: loaded ${Object.keys(steps).length} saved steps from localStorage ${STORAGE_KEY}`, 'info')
    return steps
  } catch (error) {
    logError(error, { source: `walkthrough timing load from localStorage ${STORAGE_KEY}` })
    return {}
  }
}

/** Keeps the steps in this browser. False when the browser refused. */
export function saveSteps(steps: RecordedSteps): boolean {
  const subject = `${Object.keys(steps).length} steps to localStorage ${STORAGE_KEY}`
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ steps }))
    log(`Walkthrough timing: saved ${subject}`, 'success')
    return true
  } catch (error) {
    logError(error, { source: `walkthrough timing save of ${subject}` })
    return false
  }
}

/** Removes the saved recording, so playback returns to the shipped profile. False when the browser refused. */
export function discardSteps(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
    log(`Walkthrough timing: discarded the recording in localStorage ${STORAGE_KEY}`, 'success')
    return true
  } catch (error) {
    logError(error, { source: `walkthrough timing discard of localStorage ${STORAGE_KEY}` })
    return false
  }
}

/** Hands the profile to the browser as a download. False when the browser refused. */
export function exportSteps(steps: RecordedSteps): boolean {
  const subject = `${EXPORT_NAME} with ${Object.keys(steps).length} steps`
  try {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([`${JSON.stringify({ steps }, null, 2)}\n`], { type: 'application/json' }))
    link.download = EXPORT_NAME
    link.click()
    URL.revokeObjectURL(link.href)
    log(`Walkthrough timing: handed ${subject} to the browser download`, 'success')
    return true
  } catch (error) {
    logError(error, { source: `walkthrough timing export of ${subject}` })
    return false
  }
}

let current: RecordedSteps | undefined

/** The recordings playback reads ahead of the shipped profile, loaded from this browser on first use. */
export function currentSteps(): RecordedSteps {
  current ??= savedSteps()
  return current
}

export function setCurrentSteps(steps: RecordedSteps): void {
  current = steps
}

export function currentStep(step: string): RecordedStep | undefined {
  return currentSteps()[step]
}
