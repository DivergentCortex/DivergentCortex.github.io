/** One highlighted reading in a combined step: its key matches a `data-tour-reading` attribute on the page. */
export interface TourLegendEntry {
  reading: string
  title: string
  text: string
}

/** A tour step as `config/walkthrough.json` describes it. */
export interface TourCue {
  /** Recenter the view when a dialog hands focus back to the workspace. */
  centerOnEntry?: boolean
  selector: string
  /** A navigation control to activate before presenting the scenario. */
  navigation?: boolean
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
  /** The scenario time of a story beat, such as 01:21, shown beside the step count. */
  clock?: string
  /** The storyboard times, such as 19:03 and 19:06, that one story beat covers when rows are combined. */
  rows?: readonly string[]
  /** The project whose Threads the beat reads from; a story without one uses the story project. */
  project?: string
  /** The LinchMoot view the beat opens and works in, instead of reading Threads. */
  page?: 'fleet' | 'tasks' | 'settings'
  /** The task the Tasks view opens on. */
  task?: { id: number; project: string }
  /** True when the visitor, or the tour for them, must click the highlighted control before the beat can move on. */
  act?: boolean
  /** A task beat that revises the specification: the text added, and the cue shown once the revision is saved. */
  revise?: { draft: string; saved: TourStepText }
  /** A representative record shown beside the step when the demo data holds no screen for the feature. */
  example?: TerminalExample
}

/** The words of a step that follows another in the same beat. */
export interface TourStepText {
  selector: string
  title: string
  before: string
  why?: string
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
