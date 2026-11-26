import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { messageViewKey, type MessageViews } from '../data/messageViews'
import { showcaseCaptures } from '../data/showcaseData'
import { CardHelpButton } from '../help/CardHelp'
import { SynapseThreads } from './SynapseThreads'
import { ThreadControls } from './ThreadControls'
import { ThreadHandoffBar } from './ThreadHandoffBar'
import type { ThreadMessage } from './ThreadMessages'
import type { ThreadSelection } from './useThreadSelection'

interface ThreadsPanelProps {
  title: string
  label: string
  views: MessageViews
  selection: ThreadSelection
  project_path?: string | null
  handoffMessages: readonly ThreadMessage[]
  openFleet: () => void
  /** Gives each message a Respond control that opens the caller's dialog. */
  onRespond?: (message: ThreadMessage, opener: HTMLElement) => void
}

/** The record the thread capture keeps about its own sampler run. */
const threadCapture = showcaseCaptures.messages.capture as { run?: string; complete?: boolean } | undefined

/** The Watch board's thread list with its filters and hand-off bar. */
export function ThreadsPanel({ title, label, views, selection, project_path = null, handoffMessages, openFleet, onRespond }: ThreadsPanelProps) {
  // The response on screen, as served; a value it does not carry reads "not reported" in the help.
  const shown = views[messageViewKey(selection.filter, selection.order, project_path, selection.topic)] as
    { returned?: number; available?: number; complete?: boolean; service_version?: string | null } | undefined
  const served = {
    'capture.run': threadCapture?.run ?? null,
    'capture.complete': threadCapture?.complete ?? null,
    service_version: shown?.service_version ?? null,
    returned: shown?.returned ?? null,
    available: shown?.available ?? null,
    complete: shown?.complete ?? null,
  }
  return (
    <Card aria-label={label} title={title} scroll
      actions={<>
        <ThreadControls filter={selection.filter} order={selection.order} onFilter={selection.setFilter} onOrder={selection.setOrder} />
        <CardHelpButton entryKey="threads_overview" served={served} />
      </>}
      toolbar={(
        <>
          {selection.topic && <RecessedWell tone="violet" className="synapse-threads__topic-chip" ariaLabel={`Remove the topic filter ${selection.topic}`}
            onClick={() => selection.setTopic(null)}>topic · {selection.topic} ×</RecessedWell>}
          <ThreadHandoffBar messages={handoffMessages} staged={selection.staged} sent={selection.sent} unsent={selection.unsent} unread={selection.unread} counts={selection.counts} clearStaged={selection.clearStaged}
            onCopied={selection.copied} onRead={selection.markRead} onResetSent={selection.resetSent} />
        </>
      )}
      footer={<div className="synapse-threads__foot"><Button variant="quiet" size="small" aria-label="Agent commands" onClick={openFleet}>Agent commands</Button></div>}>
      <SynapseThreads views={views} project_path={project_path} topic={selection.topic} filter={selection.filter} order={selection.order} staged={selection.staged} sent={selection.sent} read={selection.read} onStage={selection.stage}
        onRespond={onRespond} />
    </Card>
  )
}
