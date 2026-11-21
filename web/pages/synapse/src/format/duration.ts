/** Render ISO duration units without changing their values. */
export function formatDuration(value: string | number | null): string | number | null {
  if (typeof value !== 'string') return value
  const match = /^P(?:(\d+(?:\.\d+)?)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(value)
  if (!match || !match.slice(1).some(Boolean)) return value
  return [match[1] && `${match[1]}d`, match[2] && `${match[2]}h`, match[3] && `${match[3]}m`, match[4] && `${match[4]}s`].filter(Boolean).join(' ')
}
