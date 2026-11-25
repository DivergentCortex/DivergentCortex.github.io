import type { CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { projectColor, providerColor } from '../threads/threadAppearance'
import { messageViewKey, type MessageViews } from '../data/messageViews'
import { rosterViewKey, type RosterViews } from '../data/rosterViews'
import type { AgentRow } from './FleetBoard'
import '../styles/threads.css'

interface Project { project_path: string; display_name: string | null; active_agents: number | null }

const NOT_REPORTED = String.fromCodePoint(0x2014)

/** One lane per project, each reading the supplied roster and messages responses for that project. */
export function ProjectLanes({ projects, rosterViews, messageViews, onOpen, onOpenAgent }: { projects: readonly Project[]; rosterViews: RosterViews; messageViews: MessageViews; onOpen: (path: string) => void; onOpenAgent: (path: string, agent: AgentRow) => void }) {
  return <main className="synapse-lanes" aria-label="Threads by project">
    {projects.length === 0 && <p className="cortex-overview__empty">Project lanes are not supplied by this capture.</p>}
    {projects.map(project => {
      const roster = rosterViews[rosterViewKey('working', project.project_path)]
      const messages = messageViews[messageViewKey('all', 'newest', project.project_path, null)]
      return <section className="synapse-lane" key={project.project_path} style={{ '--lane-hue': projectColor(project.display_name) } as CSSProperties}>
        <header className="synapse-lane__header"><div><h2 title={project.project_path}>{project.display_name ?? project.project_path.split('/').pop() ?? project.project_path}</h2><Button variant="quiet" size="small" onClick={() => onOpen(project.project_path)}>Open in stream</Button></div><span>{project.active_agents ?? NOT_REPORTED} active agents</span></header>
        <div className="synapse-lane__agents">
          {roster === undefined && <p>No working-agent response is supplied for this project.</p>}
          {roster?.groups.map(group => group.items.map(agent => <button key={agent.agent_id} type="button" className="synapse-lane__agent" aria-label={`Open ${agent.display_name ?? agent.agent_id}`} onClick={() => onOpenAgent(project.project_path, agent)}><span style={{ color: providerColor(agent.model_provider) }}>{agent.display_name ?? agent.agent_id}</span><span>{agent.activity ?? 'Not reported'}</span></button>))}
        </div>
        <div className="synapse-lane__messages">
          {messages === undefined && <p>No messages response is supplied for this project.</p>}
          {messages !== undefined && !messages.complete && <p>{messages.available === undefined ? `${messages.returned} messages shown, the total is not verified` : `${messages.returned} of ${messages.available} messages shown`}</p>}
          {messages?.items.map(message => <article className="cortex-row" data-plain="" key={message.message_id}><div className="cortex-row__main"><div className="cortex-row__chips"><span className="cortex-tag">{message.sender_display_name ?? message.sender_id ?? 'Not reported'}</span><span className="cortex-tag">{message.kind}</span><span>{message.created_at}</span></div><p className="cortex-row__body">{message.body}</p></div></article>)}
        </div>
      </section>
    })}
  </main>
}
