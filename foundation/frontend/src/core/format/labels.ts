/**
 * The display layer's one place for screen labels. Served column names and enum values stay raw
 * everywhere else (SQL, views, API, fixtures, code); a page passes its own label map, kept in its
 * config, and help dialogs keep showing the raw name beside the label.
 */
import { NOT_REPORTED } from './missing'

export type LabelMap = Readonly<Record<string, string>>

/** The screen label for a served name or value. Unmapped values read with underscores as spaces. */
export function displayLabel(labels: LabelMap, raw: string | null | undefined): string {
  if (raw == null || raw === '') return NOT_REPORTED
  return labels[raw] ?? raw.replace(/_/g, ' ')
}

/**
 * The short screen label for a served slash-separated name: the text after its last `/`, so a project path reads as
 * its folder and `anthropic/claude` reads as `claude`. The served value is unchanged; help shows it whole.
 */
export function lastSegmentLabel(raw: string | null | undefined): string {
  if (raw == null || raw === '') return NOT_REPORTED
  const trimmed = raw.replace(/\/+$/, '')
  return trimmed.slice(trimmed.lastIndexOf('/') + 1) || raw
}

/** The served name behind a mapped label, for a tooltip or help line; nothing when the value has no label. */
export function rawNameTip(labels: LabelMap, raw: string | null | undefined): string | undefined {
  if (raw == null || raw === '' || !labels[raw]) return undefined
  return `${labels[raw]} is served as ${raw}`
}
