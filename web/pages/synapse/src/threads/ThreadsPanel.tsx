import type { MessageViews } from '../data/messageViews'
import { SynapseThreads } from './SynapseThreads'
import { ThreadComposer, type ComposerLabels } from './ThreadComposer'
import { ThreadControls } from './ThreadControls'
import { ThreadHandoffBar } from './ThreadHandoffBar'
import type { ThreadMessage } from './ThreadMessages'
import type { ThreadSelection } from './useThreadSelection'

interface ComposerProject { project_path: string; display_name: string | null }
interface ComposerTopic { project_path: string; topic: string; last_used_at: string | null }

interface ThreadsPanelProps {
  title: string
  label: string
  scope?: 'advisor'
  views: MessageViews
  selection: ThreadSelection
  project_path?: string | null
  handoffMessages: readonly ThreadMessage[]
  projects: readonly ComposerProject[]
  topics: readonly ComposerTopic[]
  openFleet: () => void
  onShowProject?: (project_path: string) => void
  composerLabels?: ComposerLabels
}

/** The thread list with its filters, hand-off bar and composer; the Watch board and the Advisor each give it their own supplied messages response. */
export function ThreadsPanel({ title, label, scope, views, selection, project_path = null, handoffMessages, projects, topics, openFleet, onShowProject, composerLabels }: ThreadsPanelProps) {
  return <section className="synapse-threads" aria-label={label} data-scope={scope}>
    <ThreadControls title={title} filter={selection.filter} order={selection.order} onFilter={selection.setFilter} onOrder={selection.setOrder} />
    {selection.topic && <button type="button" className="cortex-chip-bar__chip" onClick={() => selection.setTopic(null)}>topic · {selection.topic} ×</button>}
    <ThreadHandoffBar messages={handoffMessages} staged={selection.staged} sent={selection.sent} unsent={selection.unsent} unread={selection.unread} hasProjection={selection.hasProjection} unreadLabel={selection.unreadLabel} clearStaged={selection.clearStaged}
      onCopied={selection.copied} onRead={selection.markRead} onResetSent={selection.resetSent} />
    <SynapseThreads views={views} project_path={project_path} topic={selection.topic} filter={selection.filter} order={selection.order} staged={selection.staged} sent={selection.sent} read={selection.read} onStage={selection.stage} onReply={selection.setReply} />
    <ThreadComposer projects={projects} topics={topics} openFleet={openFleet} reply={selection.reply} labels={composerLabels}
      onShowTopic={(path, value) => { onShowProject?.(path); selection.setFilter('all'); selection.setTopic(value) }} />
  </section>
}
