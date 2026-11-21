import { useState, type CSSProperties } from 'react'
import { providerColor } from './threadAppearance'

export interface AgentRow {
  agent_id: string
  display_name: string | null
  role: string | null
  activity: string | null
  last_seen_display: string | null
  model_provider: string | null
}

export function FleetBoard({ agents }: { agents: readonly AgentRow[] }) {
  const [agent, setAgent] = useState<AgentRow | null>(null)
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set())
  function toggle(agent_id: string) {
    setSelected(previous => {
      const next = new Set(previous)
      if (next.has(agent_id)) next.delete(agent_id)
      else next.add(agent_id)
      return next
    })
  }
  if (agent) return <div className="cortex-task-board__panel">
    <button className="cortex-overview__back" type="button" onClick={() => setAgent(null)}>← Fleet</button>
    <h3>{agent.display_name ?? agent.agent_id}</h3>
    <div className="cortex-fact"><span className="cortex-fact__label">Role</span><span>{agent.role ?? 'Not reported'}</span></div>
    <div className="cortex-fact"><span className="cortex-fact__label">Activity</span><span>{agent.activity ?? 'Not reported'}</span></div>
    <div className="cortex-fact"><span className="cortex-fact__label">Last seen</span><span>{agent.last_seen_display ?? 'Not reported'}</span></div>
  </div>
  return <>
    <div className="synapse-fleet-toolbar"><span className="cortex-overview__subtitle">Select an agent to see details</span></div>
    <div className="cortex-overview__grid">
      {agents.map(item => <article className="cortex-fleet-card" key={item.agent_id} style={{ '--fleet-card-bg': 'var(--cortex-control-recess)', '--fleet-card-shadow': 'var(--cortex-panel-well)', '--fleet-seat-color': providerColor(item.model_provider), '--fleet-status-color': 'var(--cortex-steel-bright)' } as CSSProperties}>
        <button type="button" className="cortex-select-box cortex-fleet-card__select" data-state={selected.has(item.agent_id) ? 'staged' : 'empty'} aria-pressed={selected.has(item.agent_id)} aria-label={'Select ' + item.agent_id} onClick={() => toggle(item.agent_id)} />
        <button type="button" className="cortex-fleet-card__open" onClick={() => setAgent(item)}>
          <span className="cortex-fleet-card__head"><span className="cortex-fleet-card__name">{item.display_name ?? item.agent_id}</span><span className="cortex-fleet-card__status">{item.activity ?? 'Not reported'}</span></span>
          <span className="cortex-fleet-card__identity-icons"><span className="cortex-fleet-card__identity" data-role={item.role ?? undefined}>{item.role ?? 'Not reported'}</span></span>
          <span className="cortex-fleet-card__tasks"><span className="cortex-fleet-card__task-ref">Task not reported</span></span>
          <span className="cortex-fleet-card__stats"><span className="cortex-fleet-card__activity-label">Last seen</span><span>{item.last_seen_display ?? 'Not reported'}</span></span>
          <span className="cortex-fleet-card__context" aria-label="Context reading unavailable"><span className="cortex-meter" aria-hidden="true" /><span>—</span></span>
        </button>
      </article>)}
    </div>
    <div className="cortex-agent-actions"><span>Agent commands</span><button type="button" className="cortex-button" data-variant="quiet" data-size="small" disabled><span className="cortex-button__face">Skill</span></button><button type="button" className="cortex-button" data-variant="quiet" data-size="small" disabled><span className="cortex-button__face">Whisper</span></button></div>
  </>
}
