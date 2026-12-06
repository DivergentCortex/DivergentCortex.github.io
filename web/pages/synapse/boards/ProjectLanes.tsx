import type { CSSProperties } from 'react'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Button } from '@/core/components/Button'
import type { ThreadMessage } from '../threads/ThreadMessages'
import { ProviderName } from '@/core/components/ProviderName'
import { isSystemMessage, useMessages } from '../data/messageViews'
import { Loader } from '@/core/loading/Loader'
import type { ProjectRow } from '../data/activeProjects'
import type { AgentRow } from './FleetBoard'
import { Pressable } from '@/core/components/Pressable'

/** One lane per served active project, each reading the supplied roster and messages responses for that project. */
interface LaneActions {
  showSystemMessages: boolean
  onOpen: (path: string) => void
  onOpenAgent: (path: string, agent: AgentRow) => void
  onRespond: (message: ThreadMessage, opener: HTMLElement) => void
}

export function ProjectLanes({ projects, ...actions }: { projects: readonly ProjectRow[] } & LaneActions) {
  return <section className="cortex-lanes" aria-label="Threads by project">
    {projects.length === 0 && <p className="cortex-overview__empty">No project lanes are available.</p>}
    {projects.map(project => <ProjectLane key={project.project_path} project={project} {...actions} />)}
  </section>
}

function ProjectLane({ project, showSystemMessages, onOpen, onOpenAgent, onRespond }: { project: ProjectRow } & LaneActions) {
  const { data: messages, pending, error } = useMessages(project.project_path)
  const visible = messages?.items.filter(message => showSystemMessages || !isSystemMessage(message)) ?? []
  const systemHidden = messages != null && visible.length !== messages.items.length
  return <section className="cortex-lane"  style={{ '--lane-hue': project.project_color } as CSSProperties}>
        <header className="cortex-lane__header"><div><h2 title={project.project_path}>{project.display_name}</h2><Button variant="quiet" size="small" onClick={() => onOpen(project.project_path)}>Open in stream</Button></div><span>active agents: {project.active_agents ?? 'not reported'}</span></header>
        <div className="cortex-lane__agents">
          {project.agents.map(agent => <Pressable key={agent.agent_id} className="cortex-lane__agent" aria-label={`Open ${agent.display_name ?? agent.agent_id}`} onClick={() => onOpenAgent(project.project_path, agent)}><ProviderName provider={agent.model_provider}>{agent.display_name ?? agent.agent_id}</ProviderName><span>{agent.activity ?? 'Not reported'}</span></Pressable>)}
        </div>
        <div className="cortex-lane__messages">
          {pending && <Loader />}
          {error && <p role="status">{error}</p>}
          {systemHidden && <RecessedWell tone="quiet">{visible.length} shown · System messages hidden</RecessedWell>}
          {!systemHidden && messages && !messages.complete && <RecessedWell tone="quiet">{messages.available === undefined ? `${messages.returned} messages shown` : `${messages.returned} of ${messages.available} messages shown`}</RecessedWell>}
          {visible.map(message => (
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
}
