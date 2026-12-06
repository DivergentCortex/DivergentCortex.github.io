import walkthrough from '../config/walkthrough.json'

const { pacing } = walkthrough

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

/** How long the tour waits before it looks again for a control that is not ready. */
export function retryMilliseconds(speed: number): number {
  return pacing.retry_ms / speed
}
