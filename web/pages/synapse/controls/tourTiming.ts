/** One tour action's recorded durations at 1x. */
export interface RecordedAction {
  /** From the step's words appearing, or the previous action, until the pointer rests on the control. */
  wait_ms: number
  /** How long the pointer rests before the tour clicks. */
  pointer_ms: number
}

/** A step's recorded durations at 1x. Anything absent plays at the formula pace. */
export interface RecordedStep {
  /** How long the step's introduction takes to type. */
  typing_ms?: number
  /** In the order the tour performs them under this step. */
  actions?: readonly RecordedAction[]
}

export type RecordedSteps = Readonly<Record<string, RecordedStep | undefined>>

/**
 * One recorded action from the moment its clock started to the author's click. The click lands at the same
 * moment in playback: the pointer rests for the last part of that span, no longer than the span itself.
 */
export function recordedAction(startedAt: number, clickedAt: number, rest: number): RecordedAction {
  const span = clickedAt - startedAt
  const pointer = Math.min(span, rest)
  return { wait_ms: Math.round(span - pointer), pointer_ms: Math.round(pointer) }
}

/** The identity a step keeps in the timing profile, whatever its place in the story. */
export function stepKey(selector: string, title: string): string {
  return `${selector}|${title}`
}

/** The wait and pointer rest for one action: the recorded pair scaled by speed, otherwise the formula's. */
export function actionTiming(entry: RecordedAction | undefined, speed: number,
  formula: { wait: number; pointer: number }): { wait: number; pointer: number } {
  return entry ? { wait: entry.wait_ms / speed, pointer: entry.pointer_ms / speed } : formula
}

/** The time one typed character takes: a recorded introduction spread over its words, otherwise the formula's. */
export function characterPace(recorded: RecordedStep | undefined, copy: { text: string; changed: boolean }, speed: number,
  formula: number): number {
  if (recorded?.typing_ms === undefined || copy.changed || copy.text.length === 0) return formula
  return recorded.typing_ms / copy.text.length / speed
}
