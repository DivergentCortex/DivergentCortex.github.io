import type { ChartOrModalSpec } from '../data/types'
import { NOT_REPORTED, T } from '../format/format'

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

export function dayModels(point: ChartPoint): ChartOrModalSpec {
  return missingDrill(`${point.name ?? NOT_REPORTED} · models`, 'models for selected day', 'ranked-bar-drill · level')
}

export function modelDaily(point: ChartPoint): ChartOrModalSpec {
  return missingDrill(`${point.name ?? NOT_REPORTED} · daily tokens`, 'daily series for selected model', 'area-trend-drill · level')
}

export function projectDaily(point: ChartPoint): ChartOrModalSpec {
  return missingDrill(`${point.name ?? NOT_REPORTED} · daily tokens`, 'daily series for selected project', 'area-trend-drill · level')
}
