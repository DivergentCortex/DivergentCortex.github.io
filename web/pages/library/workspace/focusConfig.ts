/* A workflow that shows some domains of a product's one config: their groups, their
 * steps, the connectors between those steps, and each scenario's steps inside them
 * when at least four remain.
 * Interim: replaced by the engine's workflow focus once Flow Storm ships it. */

type Step = string | { node: string }
type Related = string | { node: string }
type Node = { id: string; group?: string; domain?: string; detail?: { related?: Related[] } }
type Config = {
  select?: string
  domains?: Record<string, unknown>
  groups?: { id: string; domain?: string }[]
  nodes?: Node[]
  edges?: { from: string; to: string }[]
  scenarios?: { steps: Step[] }[]
}

const MIN_STEPS = 4

export function focusConfig<T extends object>(config: T, domains?: readonly string[], select?: string): T {
  const source = config as Config
  if (!domains?.length) return select ? { ...config, select } : config
  const keep = new Set(domains)
  const groups = (source.groups ?? []).filter(group => group.domain && keep.has(group.domain))
  const groupIds = new Set(groups.map(group => group.id))
  const kept = (source.nodes ?? []).filter(node => (node.group && groupIds.has(node.group)) || (node.domain && keep.has(node.domain)))
  const ids = new Set(kept.map(node => node.id))
  const inside = (item: Step | Related) => ids.has(typeof item === 'string' ? item : item.node)
  // Related steps outside the workflow stay in the full map; here they would point at nothing.
  const nodes = kept.map(node => node.detail?.related ? { ...node, detail: { ...node.detail, related: node.detail.related.filter(inside) } } : node)
  const edges = (source.edges ?? []).filter(edge => ids.has(edge.from) && ids.has(edge.to))
  // Dropping steps from the middle of a scenario would make it jump between unconnected
  // steps, so a focused workflow keeps only the longest unbroken run inside it.
  const scenarios = (source.scenarios ?? []).map(s => ({ ...s, steps: longestRun(s.steps, inside) })).filter(s => s.steps.length >= MIN_STEPS)
  const chosen = [select, source.select].find(id => id && ids.has(id)) ?? nodes[0]?.id
  return {
    ...config,
    domains: Object.fromEntries(Object.entries(source.domains ?? {}).filter(([id]) => keep.has(id))),
    groups, nodes, edges, scenarios, select: chosen,
  } as T
}

function longestRun<S>(steps: readonly S[], inside: (step: S) => boolean): S[] {
  let best: S[] = [], run: S[] = []
  for (const step of steps) {
    if (inside(step)) { run.push(step); if (run.length > best.length) best = run } else run = []
  }
  return [...best]
}
