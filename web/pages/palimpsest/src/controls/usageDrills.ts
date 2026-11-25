import type { CaptureEnvelope, ChartOrModalSpec, UsageDayModelRow } from '../data/types'
import { formatTokens, NOT_REPORTED, T } from '../format/format'

type ChartPoint = { name?: string; series?: string; data?: unknown }

function missingDrill(title: string, label: string, harness: string): ChartOrModalSpec {
  return {
    kind: 'fields',
    sig: title,
    title,
    units: 'not reported',
    help: 'The captured response does not supply this drill-down.',
    harness,
    fields: [{ label, value: NOT_REPORTED, color: T.steelBright }],
  }
}

export function dayModelsByDate(captures: Readonly<Record<string, CaptureEnvelope<UsageDayModelRow>>>, help: string) {
  return (point: ChartPoint): ChartOrModalSpec => {
    const day = point.name ?? NOT_REPORTED
    const capture = captures[day]
    if (!capture || capture.error || !Array.isArray(capture.rows)) {
      return missingDrill(`${day} · models`, 'models for selected day', 'ranked-bar-drill · level')
    }
    return {
      kind: 'hbars',
      sig: `day-models:${day}`,
      title: `${day} · models`,
      units: 'tokens',
      fmt: formatTokens,
      help,
      harness: 'ranked-bar-drill · level',
      range: day,
      cats: capture.rows.map(row => row.exact_model ?? NOT_REPORTED),
      values: capture.rows.map(row => row.tracked_tokens),
      returned: capture.returned ?? null,
      available: capture.available ?? null,
      complete: capture.complete ?? null,
    }
  }
}

export interface ProjectDailyRow {
  project: string | null
  is_unattributed: boolean
  is_remainder: boolean
  top_projects: number | null
  local_date: string
  tracked_tokens: number | null
  from_date: string
  to_date: string
  day_contributing_rows: number | null
  day_tracked_token_rows: number | null
}

export function projectDaily(
  projects: readonly import('../data/types').ProjectUsageRow[],
  captures: Readonly<Record<string, CaptureEnvelope<ProjectDailyRow>>>,
) {
  return (point: ChartPoint & { dataIndex?: number }): ChartOrModalSpec => {
    const title = `${point.name ?? NOT_REPORTED} · daily tokens`
    const project = point.dataIndex == null ? undefined : projects[point.dataIndex]
    const key = project?.is_remainder ? 'remainder' : project?.is_unattributed ? 'unattributed' :
      project?.project != null ? `project:${project.project}` : null
    const capture = key == null ? undefined : captures[key]
    if (!capture || capture.error || !Array.isArray(capture.rows)) {
      return missingDrill(title, 'daily series for selected project', 'area-trend-drill · level')
    }
    return {
      kind: 'area',
      sig: `project-daily:${key}`,
      title,
      units: 'tokens',
      help: 'Daily tracked tokens for the selected project and captured range.',
      harness: 'area-trend-drill · level',
      cats: capture.rows.map(row => row.local_date),
      series: [{ name: 'tracked_tokens', color: T.luminous, data: capture.rows.map(row => row.tracked_tokens) }],
      returned: capture.returned ?? null,
      available: capture.available ?? null,
      complete: capture.complete ?? null,
    }
  }
}
