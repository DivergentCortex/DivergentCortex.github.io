import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/animated-icons/visage-icon-set-attempt-4/VisageIcons'
import { showcasePageConfig } from '../data/showcaseData'

/** Page copy for the Tasks surface, from the page configuration rather than an API response. */
export const taskLabels = showcasePageConfig.strings.tasks

/** The mockup's status wording; a status without an entry shows as served. */
const statusWording: Record<string, string> = {
  in_progress: 'in progress', review: 'in review', rework: 'needs rework',
}
export function statusText(status: string): string {
  return statusWording[status] ?? status
}

/** The statuses the mockup draws as a glyph; every other status shows as text. */
const statusGlyphs: Record<string, StatusKey> = {
  open: 'queued', in_progress: 'working', review: 'reviewing', reviewing: 'reviewing', rework: 'rework', resolved: 'completed',
}
export function statusGlyph(status: string): StatusKey | null {
  return statusGlyphs[status] ?? null
}

/** Ledger entry types and the mockup's names for them. */
export const ledgerTypes: readonly (readonly [string, string])[] = [
  ['B', 'operator'], ['R', 'spec'], ['W', 'work'], ['H', 'handoff'], ['V', 'verdict'], ['X', 'rework'],
]

export const notReported = 'Not reported'
