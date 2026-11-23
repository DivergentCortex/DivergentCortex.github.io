import type { ChartOrModalSpec, UsageDayModelRow } from '../data/types'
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

/** The served models of one day, in the order the day-models response carries them. */
export function dayModels(rows: readonly UsageDayModelRow[], help: string) {
  return (point: ChartPoint): ChartOrModalSpec => {
    const day = point.name ?? NOT_REPORTED
    const served: UsageDayModelRow[] = []
    for (const row of rows) if (row.local_date === point.name) served.push(row)
    if (served.length === 0) return missingDrill(`${day} · models`, 'models for selected day', 'ranked-bar-drill · level')
    const cats: string[] = []
    const values: (number | null)[] = []
    for (const row of served) {
      cats.push(row.exact_model ?? NOT_REPORTED)
      values.push(row.tracked_tokens)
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
      cats,
      values,
      returned: served[0].day_models,
    }
  }
}

export function projectDaily(point: ChartPoint): ChartOrModalSpec {
  return missingDrill(`${point.name ?? NOT_REPORTED} · daily tokens`, 'daily series for selected project', 'area-trend-drill · level')
}
