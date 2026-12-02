import { NOT_REPORTED } from './missing'

/**
 * How long ago a served reading was taken, as screen text.
 * The view serves the age; this only picks the unit a person reads fastest:
 * seconds under a minute, then minutes, hours and days. Nothing is derived from other fields.
 */

export function formatAge(seconds: number | null | undefined): string {
  if (seconds == null || Number.isNaN(Number(seconds))) return NOT_REPORTED
  const s = Math.max(0, Math.floor(Number(seconds)))
  if (s < 60) return `${s}s ago`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return m % 60 ? `${h}h ${m % 60}m ago` : `${h}h ago`
  const d = Math.floor(h / 24)
  return h % 24 ? `${d}d ${h % 24}h ago` : `${d}d ago`
}

/** The same display for a view that serves the age in minutes. */
export function formatAgeMinutes(minutes: number | null | undefined): string {
  if (minutes == null || Number.isNaN(Number(minutes))) return NOT_REPORTED
  return formatAge(Number(minutes) * 60)
}
