import walkthrough from '../config/walkthrough.json'
import timing from '../config/walkthrough-timing.json'
import { actionTiming, characterPace, type RecordedAction, type RecordedStep, type RecordedSteps } from './tourTiming'
import { currentStep } from './tourTimingStore'

const { pacing } = walkthrough
export const shippedSteps = timing.steps as RecordedSteps

/** This browser's recording of a step when it has one, otherwise the shipped profile's. */
function stepRecording(step: string): RecordedStep | undefined {
  return currentStep(step) ?? shippedSteps[step]
}

/** How long a newly entered page or modal stays completely unobstructed before the overlay animates in. */
export function previewMilliseconds(speed: number): number {
  return pacing.preview_ms / speed
}

/** How long the spotlight and callout take to animate into place after the unobstructed preview. */
export function transitionMilliseconds(): number {
  return pacing.transition_ms
}

/** How long one typed character takes at the current playback speed. */
export function typingPace(speed: number): number {
  return pacing.typing_ms_per_character / speed
}

/** How long a step's words take to type out. */
export function typingMilliseconds(copy: string, speed: number): number {
  return copy.length * typingPace(speed)
}

/** How long a step stays up after its words are typed: scaled to content length and playback speed. */
export function dwellMilliseconds(copy: string, speed: number): number {
  const reading = pacing.base_ms + copy.length * pacing.per_character_ms
  return Math.min(pacing.maximum_ms, Math.max(pacing.minimum_ms, reading)) / speed
}

/** How long the pointer rests on a control before the tour clicks it. */
export function pointerMilliseconds(speed: number): number {
  return pacing.pointer_ms / speed
}

/** How long one character of a step's words takes: the step's recorded typing when it has one. */
export function stepTypingPace(step: string, copy: { text: string; changed: boolean }, speed: number): number {
  return characterPace(stepRecording(step), copy, speed, typingPace(speed))
}

/** A step's recorded actions in the order the tour performs them; empty when the step has no recording. */
export function recordedActions(step: string | undefined): readonly RecordedAction[] {
  return (step && stepRecording(step)?.actions) || []
}

/**
 * When the pointer moves and how long it rests for one action. Without a recording, words not yet read hold
 * the action for their typing and reading time, and words already read only for a retry's length.
 */
export function stepActionTiming(entry: RecordedAction | undefined, copy: string, unread: boolean, speed: number): { wait: number; pointer: number } {
  return actionTiming(entry, speed, {
    wait: unread ? typingMilliseconds(copy, speed) + dwellMilliseconds(copy, speed) : retryMilliseconds(speed),
    pointer: pointerMilliseconds(speed),
  })
}

/** How long the tour waits before it looks again for a control that is not ready. */
export function retryMilliseconds(speed: number): number {
  return pacing.retry_ms / speed
}
