import type { TourCue, TourLegendEntry } from './tourTypes'

export interface TourCopy {
  /** What the control is, or what changed. */
  lead: string
  /** Why it matters; absent while a result is showing. */
  why?: string
  /** True while the lead describes what changed rather than what the control is. */
  changed: boolean
  title: string
  legend?: readonly TourLegendEntry[]
  /** Everything a reader has to read, used to pace the step. */
  text: string
}

/** The words a step shows right now: its result, its opened state, or its introduction. */
export function tourCopy(cue: TourCue, expanded: boolean, showingResult: boolean, visitorDriving: boolean): TourCopy {
  if (showingResult && cue.result) {
    return { lead: cue.result.text, changed: true, title: cue.result.title, text: cue.result.text }
  }
  if (expanded && cue.after) {
    return { lead: cue.after, changed: true, title: cue.title, text: cue.after }
  }
  const legendText = cue.legend?.map(entry => `${entry.title} ${entry.text}`).join(' ') ?? ''
  const lead = visitorDriving && cue.manual ? cue.manual : cue.before
  return {
    lead,
    why: cue.why,
    changed: false,
    title: cue.title,
    legend: cue.legend,
    text: [lead, cue.why, legendText].filter(Boolean).join(' '),
  }
}
