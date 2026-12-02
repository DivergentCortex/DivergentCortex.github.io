import { NOT_REPORTED } from './missing'

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/**
 * A raw ISO instant, in the one timestamp shape every page already uses for a
 * captured reading ("2026-11-29 12:08:26", local time, no T, no Z, no millis) -
 * the same shape captured_ts_local already arrives in. A served field still in
 * machine ISO form reads this way too, so one page never shows two timestamp styles.
 */
export function formatLocalTimestamp(iso: string | null | undefined): string {
  if (!iso) return NOT_REPORTED
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return NOT_REPORTED
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  return `${date} ${time}`
}
