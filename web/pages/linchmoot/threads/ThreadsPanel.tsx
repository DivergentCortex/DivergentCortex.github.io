import { useRef } from 'react'
import { Button } from '@/core/components/Button'
import { Card } from '@/core/components/Surface'
import { RecessedWell } from '@/core/components/RecessedWell'
import { isSystemMessage, type MessageView } from '../data/messageViews'
import { Loader } from '@/core/loading/Loader'
import { CardHelpButton } from '../help/CardHelp'
import { ThreadMessages } from './ThreadMessages'
import { SystemMessagesButton, ThreadControls } from './ThreadControls'
import { ThreadHandoffBar } from './ThreadHandoffBar'
import type { ThreadMessage } from './ThreadMessages'
import type { ThreadSelection } from './useThreadSelection'

interface ThreadsPanelProps {
  title: string
  label: string
  view: MessageView | null
  pending: boolean
  error: string | null
  selection: ThreadSelection
  page: number
  onPage: (page: number) => void
  showSystemMessages: boolean
  onToggleSystemMessages: () => void
  openFleet: () => void
  onCompose: (opener: HTMLElement) => void
  /** Gives each message a Respond control that opens the caller's dialog. */
  onRespond?: (message: ThreadMessage, opener: HTMLElement) => void
}


/** The Watch board's thread list with its filters and hand-off bar. */
export function ThreadsPanel({ title, label, view, pending, error, selection, page, onPage, showSystemMessages, onToggleSystemMessages, openFleet, onCompose, onRespond }: ThreadsPanelProps) {
  const body = useRef<HTMLDivElement>(null)
  // The response on screen, as served; a value it does not carry reads "not reported" in the help.
  const shown = view as (MessageView & { service_version?: string }) | null
  const served = {
    service_version: shown?.service_version ?? null,
    returned: shown?.returned ?? null,
    available: shown?.available ?? null,
    complete: shown?.complete ?? null,
  }
  const visible = shown?.items.filter(message => showSystemMessages || !isSystemMessage(message)) ?? []
  const systemHidden = shown != null && visible.length !== shown.items.length
  const visibleIds = new Set(visible.map(message => message.message_id))
  const shownIds = (ids: ReadonlySet<number>) => new Set([...ids].filter(id => visibleIds.has(id)))
  const staged = shownIds(selection.staged)
  const sent = shownIds(selection.sent)
  const unsent = shownIds(selection.unsent)
  const unread = shownIds(selection.unread)
  const counts = systemHidden ? { sent: sent.size, unsent: unsent.size, unread: String(unread.size) } : selection.counts
  const count = systemHidden ? String(visible.length) : shown ? shown.complete || shown.available == null
    ? shown.returned.toLocaleString('en-US')
    : `${shown.returned.toLocaleString('en-US')} of ${shown.available.toLocaleString('en-US')}` : null
  const nextPage = shown?.next_page ?? null
  function changePage(next: number | null) {
    if (next === null) return
    body.current?.scrollTo({ top: 0 })
    onPage(next)
  }
  return (
    <Card aria-label={label} title={title} headingTreatment="elevated" bodyRef={body}
      titleMeta={count && <RecessedWell tone="frost" className="cortex-message-list__count"
        ariaLabel={`${count} messages shown`}>{systemHidden ? `${count} shown` : count}</RecessedWell>} scroll
      actions={<>
        <Button data-walkthrough-target="new-message" variant="primary" size="small" onClick={event => onCompose(event.currentTarget)}>New message</Button>
        <ThreadHandoffBar messages={visible} staged={staged} sent={sent} unsent={unsent} unread={unread} counts={counts} clearStaged={selection.clearStaged}
          onCopied={selection.copied} onRead={selection.markRead} onResetSent={selection.resetSent} />

        <ThreadControls filter={selection.filter} order={selection.order} onFilter={selection.setFilter} onOrder={selection.setOrder} />
        <SystemMessagesButton show={showSystemMessages} onToggle={onToggleSystemMessages} />
        <CardHelpButton entryKey="threads_overview" served={served} />
      </>}
      footer={<div className="cortex-threads__foot">
        {(page > 1 || nextPage != null) && <nav className="cortex-handoff__actions" aria-label="Message pages">
          <Button variant="quiet" size="small" disabled={page === 1 || pending} onClick={() => changePage(page - 1)}>Newer messages</Button>
          <RecessedWell ariaLabel={`Page ${page}`}>Page {page}</RecessedWell>
          <Button variant="quiet" size="small" disabled={nextPage == null || pending} onClick={() => changePage(nextPage)}>Older messages</Button>
        </nav>}
        <Button variant="quiet" size="small" aria-label="Agent commands" onClick={openFleet}>Agent commands</Button>
      </div>}>
      {pending ? <Loader /> : error ? <p role="status">{error}</p> : <ThreadMessages view={view ?? undefined} items={visible} systemHidden={systemHidden} staged={selection.staged} sent={selection.sent} read={selection.read} onStage={selection.stage}
        onRespond={onRespond} />}
    </Card>
  )
}
