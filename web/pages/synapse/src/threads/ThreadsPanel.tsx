import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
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
  projects?: readonly ComposerProject[]
  topics?: readonly ComposerTopic[]
  openFleet: () => void
  /** Gives the panel its own composer, whose entry row each message's Respond fills. */
  composerLabels?: ComposerLabels
  /** Gives each message a Respond control that opens the caller's dialog. */
  onRespond?: (message: ThreadMessage, opener: HTMLElement) => void
}

const NO_PROJECTS: readonly ComposerProject[] = []
const NO_TOPICS: readonly ComposerTopic[] = []

/** The thread list with its filters and hand-off bar; the Watch board and the Advisor each give it their own supplied messages response. */
export function ThreadsPanel({ title, label, views, selection, project_path = null, handoffMessages, projects = NO_PROJECTS, topics = NO_TOPICS, openFleet, composerLabels, onRespond }: ThreadsPanelProps) {
  return (
    <Card aria-label={label} title={title} scroll
      actions={<ThreadControls filter={selection.filter} order={selection.order} onFilter={selection.setFilter} onOrder={selection.setOrder} />}
      toolbar={(
        <>
          {selection.topic && <RecessedWell tone="violet" ariaLabel={`Remove the topic filter ${selection.topic}`}
            onClick={() => selection.setTopic(null)}>topic · {selection.topic} ×</RecessedWell>}
          <ThreadHandoffBar messages={handoffMessages} staged={selection.staged} sent={selection.sent} unsent={selection.unsent} unread={selection.unread} counts={selection.counts} clearStaged={selection.clearStaged}
            onCopied={selection.copied} onRead={selection.markRead} onResetSent={selection.resetSent} />
        </>
      )}
      footer={composerLabels
        ? <ThreadComposer projects={projects} topics={topics} openFleet={openFleet} reply={selection.reply} labels={composerLabels}
          onShowTopic={(_project_path, value) => { selection.setFilter('all'); selection.setTopic(value) }} />
        : <div className="synapse-threads__foot"><Button variant="quiet" size="small" aria-label="Agent commands" onClick={openFleet}>Agent commands</Button></div>}>
      <SynapseThreads views={views} project_path={project_path} topic={selection.topic} filter={selection.filter} order={selection.order} staged={selection.staged} sent={selection.sent} read={selection.read} onStage={selection.stage}
        onReply={composerLabels ? selection.setReply : undefined} onRespond={onRespond} />
    </Card>
  )
}
