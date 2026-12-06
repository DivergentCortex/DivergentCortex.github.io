import walkthrough from '../config/walkthrough.json'

/** Orientation entries 1 and 2 are placeholders: the context and identity readings stand in for them. */
const OPENING = walkthrough.orientation.length - 2 +
  walkthrough.context_readings.length + walkthrough.identity_readings.length
const POSTED = OPENING + (walkthrough.steps.length - 1)

/** Every step the tour can show, in the order it shows them. */
export const TOUR_STEP_COUNT = POSTED + 4 + walkthrough.stories.length

export interface TourPlace {
  orientation: number | null
  profileReading: number
  tourIndex: number | null
  arrivalVisible: boolean
  handoffPosted: boolean
  reviewingTask: boolean
  taskVerified: boolean
  analysisFinish: boolean
  /** Which of the stories after the threat investigation is showing; null before them. */
  storyStop: number | null
}

/** Where the visitor is in the tour, counted from one. */
export function tourStepNumber(place: TourPlace): number {
  const contexts = walkthrough.context_readings.length
  const identities = walkthrough.identity_readings.length
  if (place.storyStop !== null) return POSTED + 4 + 1 + place.storyStop
  if (place.reviewingTask) return POSTED + (place.taskVerified ? 3 : 2)
  if (place.orientation !== null) {
    const { orientation, profileReading } = place
    if (orientation === 0) return 1
    if (orientation === 1) return 2 + profileReading
    if (orientation === 2) return 2 + contexts + profileReading
    return 2 + contexts + identities + (orientation - 3)
  }
  if (place.analysisFinish) return POSTED + 4
  if (place.handoffPosted) return POSTED + 1
  const index = place.arrivalVisible ? 3 : place.tourIndex ?? 1
  return Math.max(OPENING, OPENING + index)
}
