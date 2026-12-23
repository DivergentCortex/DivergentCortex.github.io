import type { WellTone } from '@/core/components/RecessedWell'
import type { StatusKey } from '@/core/components/icons/VisageIcons'
import { lastSegmentLabel } from '@/core/format/labels'
import { formatAge, formatLabel, formatLocalTimestamp, NOT_REPORTED } from '../../format/format'
import type { ClaudeAlertRow, CollectorStatusRow, TokenCheckAlertRow } from '../../data/types'

/** The colour a served service state is drawn in. Healthy and idle stay quiet. */
export function toneForState(state: string | null | undefined): WellTone {
  if (state === 'failing' || state === 'unavailable') return 'critical'
  if (state === 'stalled' || state === 'degraded' || state === 'no_reading') return 'warning'
  if (state === 'processing' || state === 'running') return 'violet'
  return 'quiet'
}

export function statusIconForTone(tone: WellTone): StatusKey | undefined {
  if (tone === 'critical') return 'blocked'
  if (tone === 'warning') return 'attention'
  return undefined
}

export function toneForSeverity(severity: string | null | undefined): WellTone {
  if (severity === 'critical') return 'critical'
  if (severity === 'warning') return 'warning'
  return 'frost'
}

/** Identity of a served row, used to select it and to address its actions. */
export function claudeAlertKey(row: ClaudeAlertRow): string {
  return `${row.session_id}-${row.alert_kind}-${row.observed_at}`
}

export function tokenAlertKey(row: TokenCheckAlertRow): string {
  return `${row.exact_model}-${row.alert_kind}-${row.observed_on}`
}

/** One collector is served once per kind of reading it takes. */
export function collectorKey(row: CollectorStatusRow): string {
  return `${row.collector}:${row.kind}`
}

export function claudeAlertTitle(row: ClaudeAlertRow): string {
  return `${formatLabel(row.alert_kind)} · ${lastSegmentLabel(row.project)}`
}

export function tokenAlertTitle(row: TokenCheckAlertRow): string {
  return `${formatLabel(row.alert_kind)} · ${row.exact_model ?? NOT_REPORTED}`
}

/** One served field as modal text: stored instants and ages read as times, everything else as served. */
export function servedText(field: string, value: unknown): string {
  if (value == null || value === '') return NOT_REPORTED
  if (field.endsWith('_at') || field.endsWith('_mtime') || field === 'now') return formatLocalTimestamp(String(value))
  if (field === 'since_success_seconds' || field === 'since_capture_seconds') return formatAge(Number(value))
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
