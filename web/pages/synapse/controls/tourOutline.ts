import walkthrough from '../config/walkthrough.json'

/** Orientation entries 1 and 2 are placeholders: the context and identity readings stand in for them. */
const SEGMENT = walkthrough.orientation.length - 2 +
  walkthrough.context_readings.length + walkthrough.identity_readings.length

/** Every step the tour can show, in the order it shows them: the story beats, with the Fleet segment inside one of them. */
export const TOUR_STEP_COUNT = walkthrough.stories.length + SEGMENT

export interface TourPlace {
  /** The step of the Fleet segment that is showing; null while a story beat is. */
  orientation: number | null
  profileReading: number
  /** The beat showing, or, during the Fleet segment, the beat the segment follows. */
  storyStop: number | null
}

/** Where the visitor is in the tour, counted from one. */
export function tourStepNumber(place: TourPlace): number {
  const contexts = walkthrough.context_readings.length
  const identities = walkthrough.identity_readings.length
  const before = walkthrough.fleet_segment_after + 1
  if (place.orientation !== null) {
    const { orientation, profileReading } = place
    if (orientation === 0) return before + 1
    if (orientation === 1) return before + 2 + profileReading
    if (orientation === 2) return before + 2 + contexts + profileReading
    return before + 2 + contexts + identities + (orientation - 3)
  }
  const index = place.storyStop ?? 0
  return index + 1 + (index > walkthrough.fleet_segment_after ? SEGMENT : 0)
}
