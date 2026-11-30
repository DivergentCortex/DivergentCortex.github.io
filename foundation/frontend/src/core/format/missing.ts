/** The one word every page shows for a value the view did not serve. A served zero is a number and never reads this way. */
export const NOT_REPORTED = 'not reported'

/** True when a piece of screen text is the not-reported word, so Foundation can draw it as missing rather than as a value. */
export function isNotReportedText(text: string): boolean {
  return text.trim().toLowerCase() === NOT_REPORTED
}
