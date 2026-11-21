/** The captured responses, kept under the same names as the six configuration files. */
export interface SynapseCaptures {
  tasks: Record<string, unknown>
  projects: Record<string, unknown>
  agents: Record<string, unknown>
  messages: Record<string, unknown>
  sessions: Record<string, unknown>
  fleet: Record<string, unknown>
}

export type SynapseSource = keyof SynapseCaptures

/** Return a captured response unchanged. Missing slices fail rather than masquerading as empty data. */
export function capturedSlice(captures: SynapseCaptures, source: SynapseSource, view: string, id?: string): unknown {
  const capture = captures[source]
  const value = source === 'fleet' && view === 'work_status'
    ? (capture.events as Record<string, unknown> | undefined)?.work_status
    : capture[view]

  if (value === undefined) throw new Error(`Missing Synapse capture: ${source}.${view}`)
  if (id === undefined) return value
  if (view !== 'detail' || (source !== 'tasks' && source !== 'sessions')) {
    throw new Error(`Synapse capture does not accept an id: ${source}.${view}`)
  }
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Invalid Synapse detail capture: ${source}.${view}`)
  }
  const detail = (value as Record<string, unknown>)[id]
  if (detail === undefined) throw new Error(`Missing Synapse detail capture: ${source}.${view}.${id}`)
  return detail
}
