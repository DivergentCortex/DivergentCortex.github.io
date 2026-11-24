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
  projects: readonly ComposerProject[]
  topics: readonly ComposerTopic[]
  openFleet: () => void
  onShowProject?: (project_path: string) => void
  composerLabels?: ComposerLabels
}

/** The thread list with its filters, hand-off bar and composer; the Watch board and the Advisor each give it their own supplied messages response. */
export function ThreadsPanel({ title, label, views, selection, project_path = null, handoffMessages, projects, topics, openFleet, onShowProject, composerLabels }: ThreadsPanelProps) {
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
      footer={<ThreadComposer projects={projects} topics={topics} openFleet={openFleet} reply={selection.reply} labels={composerLabels}
        onShowTopic={(path, value) => { onShowProject?.(path); selection.setFilter('all'); selection.setTopic(value) }} />}>
      <SynapseThreads views={views} project_path={project_path} topic={selection.topic} filter={selection.filter} order={selection.order} staged={selection.staged} sent={selection.sent} read={selection.read} onStage={selection.stage} onReply={selection.setReply} />
    </Card>
  )
}
