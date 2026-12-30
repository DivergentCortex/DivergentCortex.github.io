import type { PaneRow } from './seatSignals'

export function codexModelCommand(model: string, effort: string): string {
  if (!/^[a-z0-9][a-z0-9._-]{0,127}$/.test(model) || !/^[a-z][a-z0-9_-]{0,31}$/.test(effort)) {
    throw new Error('Codex returned an invalid model or effort.')
  }
  return `/model ${model} --reasoning=${effort}`
}

export function idleCodexPane(row: PaneRow): boolean {
  return row.harness === 'codex' && row.state === 'idle' && row.reading_status === 'read'
    && Boolean(row.generation_hash) && row.reading_age_seconds != null && row.reading_stale_seconds != null
    && row.reading_age_seconds >= 0 && row.reading_age_seconds <= row.reading_stale_seconds
}

function modelKey(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, '-')
}

export function modelCommandEvidence(row: PaneRow | undefined, expected: { model: string; effort: string; generation: string; sentAt: string }) {
  return row?.generation_hash === expected.generation && row.reading_status === 'read'
    && row.reading_age_seconds != null && row.reading_stale_seconds != null
    && row.reading_age_seconds >= 0 && row.reading_age_seconds <= row.reading_stale_seconds
    && Date.parse(row.last_seen_at ?? '') > Date.parse(expected.sentAt)
    && modelKey(row.model_displayed ?? '') === modelKey(expected.model)
    ? row.effort_displayed?.trim().toLowerCase() === expected.effort ? 'confirmed' : 'model seen'
    : 'awaiting terminal'
}
