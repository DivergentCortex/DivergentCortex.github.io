import type { CSSProperties } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { ProviderName } from '../../../../../foundation/frontend/src/core/components/ProviderName'
import { messageViewKey, type MessageViews } from '../data/messageViews'
import type { ProjectRow } from '../data/activeProjects'
import { rosterViewKey, type RosterViews } from '../data/rosterViews'
import type { AgentRow } from './FleetBoard'
import { Pressable } from '../../../../../foundation/frontend/src/core/components/Pressable'

/** One lane per served active project, each reading the supplied roster and messages responses for that project. */
export function ProjectLanes({ projects, rosterViews, messageViews, onOpen, onOpenAgent, onRespond }: { projects: readonly ProjectRow[]; rosterViews: RosterViews; messageViews: MessageViews; onOpen: (path: string) => void; onOpenAgent: (path: string, agent: AgentRow) => void; onRespond: (message: ThreadMessage, opener: HTMLElement) => void }) {
  return <main className="cortex-lanes" aria-label="Threads by project">
    {projects.length === 0 && <p className="cortex-overview__empty">Project lanes are not supplied by this capture.</p>}
    {projects.map(project => {
      const roster = rosterViews[rosterViewKey('all', project.project_path)]
      const messages = messageViews[messageViewKey('all', 'newest', project.project_path, null)]
      return <section className="cortex-lane" key={project.project_path} style={{ '--lane-hue': project.project_color } as CSSProperties}>
        <header className="cortex-lane__header"><div><h2 title={project.project_path}>{project.display_name}</h2><Button variant="quiet" size="small" onClick={() => onOpen(project.project_path)}>Open in stream</Button></div><span>active agents: {project.active_agents ?? 'not reported'}</span></header>
        <div className="cortex-lane__agents">
          {roster === undefined && <p>No roster response is supplied for this project.</p>}
          {roster?.groups.map(group => group.items.map(agent => <Pressable key={agent.agent_id} className="cortex-lane__agent" aria-label={`Open ${agent.display_name ?? agent.agent_id}`} onClick={() => onOpenAgent(project.project_path, agent)}><ProviderName provider={agent.model_provider}>{agent.display_name ?? agent.agent_id}</ProviderName><span>{agent.activity ?? 'Not reported'}</span></Pressable>))}
        </div>
        <div className="cortex-lane__messages">
          {messages === undefined && <p>No messages response is supplied for this project.</p>}
          {messages !== undefined && !messages.complete && <p>{messages.available === undefined ? `${messages.returned} messages shown, the total is not verified` : `${messages.returned} of ${messages.available} messages shown`}</p>}
          {messages?.items.map(message => (
            <article className="cortex-row" data-plain="" key={message.message_id}>
              <div className="cortex-row__main">
                <div className="cortex-row__chips">
                  <RecessedWell>{message.sender_display_name ?? message.sender_id ?? 'Not reported'}</RecessedWell>
                  <RecessedWell>{message.kind}</RecessedWell>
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
