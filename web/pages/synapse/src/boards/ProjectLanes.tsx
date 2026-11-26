import type { CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { providerColor } from '../threads/threadAppearance'
import { messageViewKey, type MessageViews } from '../data/messageViews'
import type { ProjectRow } from '../data/activeProjects'
import { rosterViewKey, type RosterViews } from '../data/rosterViews'
import type { AgentRow } from './FleetBoard'
import '../styles/threads.css'

/** One lane per served active project, each reading the supplied roster and messages responses for that project. */
export function ProjectLanes({ projects, rosterViews, messageViews, onOpen, onOpenAgent, onRespond }: { projects: readonly ProjectRow[]; rosterViews: RosterViews; messageViews: MessageViews; onOpen: (path: string) => void; onOpenAgent: (path: string, agent: AgentRow) => void; onRespond: (message: ThreadMessage, opener: HTMLElement) => void }) {
  return <main className="synapse-lanes" aria-label="Threads by project">
    {projects.length === 0 && <p className="cortex-overview__empty">Project lanes are not supplied by this capture.</p>}
    {projects.map(project => {
      const roster = rosterViews[rosterViewKey('working', project.project_path)]
      const messages = messageViews[messageViewKey('all', 'newest', project.project_path, null)]
      return <section className="synapse-lane" key={project.project_path} style={{ '--lane-hue': project.project_color } as CSSProperties}>
        <header className="synapse-lane__header"><div><h2 title={project.project_path}>{project.display_name}</h2><Button variant="quiet" size="small" onClick={() => onOpen(project.project_path)}>Open in stream</Button></div><span>seats: {project.seats}</span></header>
        <div className="synapse-lane__agents">
          {roster === undefined && <p>No working-agent response is supplied for this project.</p>}
          {roster?.groups.map(group => group.items.map(agent => <button key={agent.agent_id} type="button" className="synapse-lane__agent" aria-label={`Open ${agent.display_name ?? agent.agent_id}`} onClick={() => onOpenAgent(project.project_path, agent)}><span style={{ color: providerColor(agent.model_provider) }}>{agent.display_name ?? agent.agent_id}</span><span>{agent.activity ?? 'Not reported'}</span></button>))}
        </div>
        <div className="synapse-lane__messages">
          {messages === undefined && <p>No messages response is supplied for this project.</p>}
          {messages !== undefined && !messages.complete && <p>{messages.available === undefined ? `${messages.returned} messages shown, the total is not verified` : `${messages.returned} of ${messages.available} messages shown`}</p>}
          {messages?.items.map(message => (
            <article className="cortex-row" data-plain="" key={message.message_id}>
              <div className="cortex-row__main">
                <div className="cortex-row__chips">
                  <span className="cortex-tag">{message.sender_display_name ?? message.sender_id ?? 'Not reported'}</span>
                  <span className="cortex-tag">{message.kind}</span>
                  <span>{message.created_at}</span>
                </div>
                <p className="cortex-row__body">{message.body}</p>
                <Button variant="secondary" size="small" aria-label={`Respond to message ${message.message_id}`}
                  onClick={event => onRespond(message, event.currentTarget)}>Respond</Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    })}
  </main>
}
