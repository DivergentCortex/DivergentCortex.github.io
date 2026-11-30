/** The chart palette and text the spec charts draw with. Pages that draw spec charts read these, never their own copies. */
export const MONO = "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"

export const T = {
  s1: '#5EE7FF',
  s2: '#9B6BFF',
  s3: '#7FD9A8',
  s4: '#A8A5C4',
  steelBright: '#ADA9C4',
  steel: '#8A8AA8',
  slate: '#2A2A3A',
  edge: '#6E6B85',
  elevated: '#1F1F2B',
  bloom: '#C4A8FF',
  luminous: '#9B6BFF',
  glowRest: 'rgba(155,107,255,0.25)',
  text: '#D6D6E6',
  ok: '#3DFFB0',
  warn: '#FFC93D',
  crit: '#FF4D6A',
  critBright: '#FF8FA3',
  sodium: '#FF9E1B',
} as const

export const PAL = [T.s1, T.s2, T.s3, T.s4, T.sodium] as const

/** What a chart says for a value the source did not report. */
export const CHART_NOT_REPORTED = 'not reported'

/** A served count as display text, grouped by thousands. */
export function formatChartCount(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return CHART_NOT_REPORTED
  return v.toLocaleString('en-US')
}
