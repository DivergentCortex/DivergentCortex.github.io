/** One highlighted reading in a combined step: its key matches a `data-tour-reading` attribute on the page. */
export interface TourLegendEntry {
  reading: string
  title: string
  text: string
}

/** A tour step as `config/walkthrough.json` describes it. */
export interface TourCue {
  selector: string
  title: string
  /** What the highlighted control is, in one line. */
  before: string
  /** Why it matters, in one line. */
  why?: string
  /** What to say when the visitor drives the step themselves instead of the tour. */
  manual?: string
  /** What changed once the control is open, shown while the target reports `aria-expanded`. */
  after?: string
  /** A second target that takes over the spotlight and the text once it appears. */
  result?: { selector: string; title: string; text: string }
  /** Readings highlighted together, each in its own colour, with their one-sentence definitions. */
  legend?: readonly TourLegendEntry[]
}

export interface TerminalExample {
  window_title: string
  tab: string
  note: string
  caption: string
  lines: readonly { kind: string; text: string }[]
}

export interface TourRect {
  top: number
  left: number
  width: number
  height: number
}
