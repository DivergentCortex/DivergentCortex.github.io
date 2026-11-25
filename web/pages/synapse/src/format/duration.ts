/** Label a served duration with its units without changing its value: ISO text keeps its parts, a bare number is the served seconds. */
export function formatDuration(value: string | number | null): string | null {
  if (value === null) return null
  if (typeof value === 'number') return `${value} s`
  const match = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(value)
  if (!match || !match.slice(1).some(Boolean)) return value
  return [match[1] && `${match[1]}d`, match[2] && `${match[2]}h`, match[3] && `${match[3]}m`, match[4] && `${match[4]}s`].filter(Boolean).join(' ')
}
