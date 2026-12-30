import type { StatusKey } from '@/core/components/icons/VisageIcons'
import strings from '../config/legacy.strings.json'

/** Page copy for the Tasks surface, from the page configuration rather than an API response. */
export const taskLabels = strings.tasks

/** Display labels for task status; a status without an entry shows as served. */
const statusWording: Record<string, string> = {
  in_progress: 'in progress', review: 'in review', rework: 'needs rework',
}
export function statusText(status: string): string {
  return statusWording[status] ?? status
}

/** The statuses Tasks draws with a glyph beside their text; every status always shows its text. */
const statusGlyphs: Record<string, StatusKey> = {
  open: 'queued', in_progress: 'working', review: 'reviewing', reviewing: 'reviewing', rework: 'rework', resolved: 'completed',
}
export function statusGlyph(status: string): StatusKey | null {
  return statusGlyphs[status] ?? null
}

/** Ledger entry types and their display labels. */
export const ledgerTypes: readonly (readonly [string, string])[] = [
  ['B', 'operator'], ['R', 'spec'], ['W', 'work'], ['H', 'handoff'], ['V', 'verdict'], ['X', 'rework'],
]

export const notReported = 'Not reported'
