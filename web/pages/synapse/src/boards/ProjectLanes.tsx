import type { CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { projectColor, providerColor } from '../threads/threadAppearance'
import type { ThreadMessage } from '../threads/ThreadMessages'
import type { AgentRow } from './FleetBoard'
import '../styles/threads.css'

interface Project { project_path: string; display_name: string | null; active_agents: number | null }
export function ProjectLanes({ projects, agents, messages, onOpen }: { projects: readonly Project[]; agents: readonly AgentRow[]; messages: readonly ThreadMessage[]; onOpen: (path: string) => void }) {
  return <main className="synapse-lanes" aria-label="Threads by project">
    {projects.map(project => <section className="synapse-lane" key={project.project_path} style={{ '--lane-hue': projectColor(project.display_name) } as CSSProperties}>
      <header className="synapse-lane__header"><div><h2>{project.display_name ?? project.project_path}</h2><Button variant="quiet" size="small" onClick={() => onOpen(project.project_path)}>Open in stream</Button></div><span>{project.active_agents ?? '—'} active agents</span></header>
      <div className="synapse-lane__agents">{agents.filter(agent => agent.project_path === project.project_path).map(agent => <div key={agent.agent_id} className="synapse-lane__agent"><span style={{ color: providerColor(agent.model_provider) }}>{agent.display_name ?? agent.agent_id}</span><span>{agent.activity ?? 'Not reported'}</span></div>)}</div>
      <div className="synapse-lane__messages">{messages.filter(message => message.project_path === project.project_path).slice(0, 5).map(message => <article className="cortex-row" data-plain="" key={message.message_id}><div className="cortex-row__main"><div className="cortex-row__chips"><span className="cortex-tag">{message.sender_display_name ?? message.sender_id ?? 'Not reported'}</span><span className="cortex-tag">{message.kind}</span><span>{message.created_at}</span></div><p className="cortex-row__body">{message.body}</p></div></article>)}</div>
    </section>)}
  </main>
}
