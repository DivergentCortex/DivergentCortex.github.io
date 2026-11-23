import { NOT_REPORTED, PAL } from '../format/format'
import type { ChartOrModalSpec, UsageFlowRow } from '../data/types'

/*
 * The only client-side grouping on this page. The served flow rows are one per
 * source and model; the sankey needs nodes and links. No value is added,
 * averaged or converted here: each served tracked_tokens becomes one link.
 * Delete this function when the API serves chart-ready nodes and links.
 */

export interface FlowGraphGroup {
  nodes: NonNullable<ChartOrModalSpec['nodes']>
  links: NonNullable<ChartOrModalSpec['links']>
}

export function flowGraphFromRows(rows: readonly UsageFlowRow[]): FlowGraphGroup {
  const sources = Array.from(new Set(rows.map(r => r.source ?? NOT_REPORTED)))
  const models = Array.from(new Set(rows.map(r => r.exact_model ?? NOT_REPORTED)))
  const nodes: FlowGraphGroup['nodes'] = []
  sources.forEach((name, at) => nodes.push({ name, itemStyle: { color: PAL[at % PAL.length] } }))
  models.forEach(name => nodes.push({ name }))
  const links: FlowGraphGroup['links'] = []
  for (const r of rows) {
    links.push({ source: r.source ?? NOT_REPORTED, target: r.exact_model ?? NOT_REPORTED, value: r.tracked_tokens })
  }
  return { nodes, links }
}
