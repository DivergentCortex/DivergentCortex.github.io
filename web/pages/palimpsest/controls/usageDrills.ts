import type { ChartOrModalSpec, ProjectUsageRow } from '../data/types'
import type { UsageRange } from '../data/usageRequests'
import { NOT_REPORTED, T } from '../format/format'

type ChartPoint = { name?: string; series?: string; data?: unknown; dataIndex?: number }

function missingDrill(title: string, label: string, harness: string): ChartOrModalSpec {
  return {
    kind: 'fields',
    sig: title,
    title,
    units: 'not reported',
    help: 'The selected request does not supply this drill-down.',
    harness,
    fields: [{ label, value: NOT_REPORTED, color: T.steelBright }],
  }
}

export function dayModelsByDate(help: string, project?: string) {
  return (point: ChartPoint): ChartOrModalSpec => {
    const day = point.name
    if (!day) return missingDrill('models', 'models for selected day', 'ranked-bar-drill · level')
    const query = new URLSearchParams({ view: 'day-models', from: day, to: day })
    if (project) query.set('project', project)
    return {
      kind: 'hbars',
      sig: `day-models:${day}`,
      title: `${day} · models`,
      units: 'tokens',
      help,
      harness: 'ranked-bar-drill · level',
      range: day,
      liveDrill: { path: `/upstream/palimpsest/api/usage?${query}`, category: 'exact_model', plot: 'bars' },
    }
  }
}

export function projectDaily(projects: readonly ProjectUsageRow[], range: UsageRange) {
  return (point: ChartPoint): ChartOrModalSpec => {
    const title = `${point.name ?? NOT_REPORTED} · daily tokens`
    const project = point.dataIndex == null ? undefined : projects[point.dataIndex]
    if (!project || !range.from || !range.to) return missingDrill(title, 'daily series for selected project', 'area-trend-drill · level')
    const scope = project.is_remainder ? 'remainder' : project.is_unattributed ? 'unattributed' : 'project'
    if (scope === 'project' && !project.project) return missingDrill(title, 'daily series for selected project', 'area-trend-drill · level')
    const query = new URLSearchParams({ view: 'project-daily', from: range.from, to: range.to, top: '15', scope })
    if (scope === 'project' && project.project) query.set('project', project.project)
    return {
      kind: 'area',
      sig: `project-daily:${query}`,
      title,
      units: 'tokens',
      help: 'Daily tracked tokens for the selected project and range.',
      harness: 'area-trend-drill · level',
      range: `${range.from} → ${range.to}`,
      liveDrill: { path: `/upstream/palimpsest/api/usage?${query}`, category: 'local_date', plot: 'areaLine' },
    }
  }
}
