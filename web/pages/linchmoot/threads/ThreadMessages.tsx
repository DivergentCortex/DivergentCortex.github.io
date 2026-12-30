import { useRef, useState } from 'react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { Thumbnails } from '@/core/components/Thumbnails'
import { Activity, Bot, ChevronDown, ChevronUp, Compass, Dot, Megaphone, MessageCircleReply, MessageSquareReply, Paperclip, Server, UserRound, type LucideIcon } from 'lucide-react'
import { RecessedWell, type WellTone } from '@/core/components/RecessedWell'
import { MessageColumnHeader, MessageRow } from '@/core/components/MessageRow'
import { SelectBox } from '@/core/components/SelectBox'
import { projectColor } from '@/core/components/ProjectMark'
import { Tooltip } from '@/core/components/Tooltip'
import { ProviderName, providerColor } from '@/core/components/ProviderName'
import { isSystemMessage, type MessageView } from '../data/messageViews'
import { EditMessageDialog } from './EditMessageDialog'
import { IncidentBrief } from './IncidentBrief'
import walkthrough from '../config/walkthrough.json'
import './ThreadMessages.css'

/** Fields used by the thread row, with the names returned by LinchMoot. */
export interface ThreadMessage {
  message_id: number
  project_name: string | null
  project_path: string
  sender_id: string | null
  sender_display_name: string | null
  sender_model_provider: string | null
  sender_role: string | null
  advisor_sent_at: string | null
  kind: string | null
  topic: string | null
  body: string | null
  created_at: string | null
  operator_unread: boolean | null
  response_requested: number | boolean | null
  edited_at: string | null
  unread_agent_count: number | null
  /** Screenshots stored with the message, as LinchMoot serves them. */
  attachment_count?: number | null
  attachments?: readonly { name: string; caption?: string | null }[] | null
}

export interface ThreadMessageResponse {
  items: readonly ThreadMessage[]
  returned: number
  available: number
  complete: boolean
}

const KIND_TONE: Readonly<Record<string, WellTone>> = {
  announcement: 'frost',
  proposal: 'frost',
  decision: 'ok',
  critique: 'warning',
  steering: 'violet',
  question: 'quiet',
}

const KIND_ICON: Readonly<Partial<Record<string, LucideIcon>>> = {
  announcement: Megaphone,
  status: Activity,
  steering: Compass,
}

function MessageSender({ message }: { message: ThreadMessage }) {
  const operator = message.sender_id === 'synapse-operator'
  const system = isSystemMessage(message)
  const provider = providerColor(message.sender_model_provider)
  const Mark = operator ? UserRound : system ? Server : Bot
  const accent = operator ? 'var(--cortex-threshold-bloom)' : system ? 'var(--cortex-steel-bright)' : provider
  const name = message.sender_display_name ?? (operator ? 'Operator' : message.sender_id ?? '—')
  return <IdentityLabel accent={accent} primary>
    {!operator && !system && provider
      ? <ProviderName provider={message.sender_model_provider} live={false}>{name}</ProviderName>
      : <>{message.sender_id && <Mark size={14} aria-hidden />}<span>{name}</span></>}
  </IdentityLabel>
}

function MessageKind({ message }: { message: ThreadMessage }) {
  const kind = message.kind ?? ''
  const Icon = KIND_ICON[kind]
  const label = kind === 'steering' && message.sender_id === 'synapse-operator' ? 'Operator steering'
    : kind === 'status' ? 'Status update' : kind.replaceAll('_', ' ') || '—'
  return <RecessedWell tone={KIND_TONE[kind] ?? 'quiet'} className="cortex-message__kind">
    {Icon && <Icon size={12} aria-hidden />}<span>{label}</span>
  </RecessedWell>
}

/** Render the current page of LinchMoot messages with reply, expansion, and revision controls. */
export function ThreadMessages({ view, items, systemHidden, staged, sent = new Set(), read = new Set(), onStage, onRespond }: { view: MessageView | undefined; items: readonly ThreadMessage[]; systemHidden: boolean; staged: ReadonlySet<number>; sent?: ReadonlySet<number>; read?: ReadonlySet<number>; onStage: (message_id: number) => void; onRespond?: (message: ThreadMessage, opener: HTMLElement) => void }) {
  const [expanded, setExpanded] = useState<ReadonlySet<number>>(() => new Set())
  const [editing, setEditing] = useState<ThreadMessage | null>(null)
  const editOpener = useRef<HTMLElement | null>(null)

  function toggle(message_id: number) {
    setExpanded(previous => {
      const next = new Set(previous)
      if (next.has(message_id)) next.delete(message_id)
      else next.add(message_id)
      return next
    })
  }

  return (
    <>
      {view === undefined && <ContentState status="unavailable" detail="No messages response is supplied for this selection." />}
      {items.length > 0 && <MessageColumnHeader identity={['ID', 'Project', 'Sender', 'Type', 'Reply requested']} preview="Topic or preview" time="Time" actions="Actions" />}
      {view !== undefined && items.length === 0 && <ContentState status="empty" detail={systemHidden
        ? 'This page contains only system messages.'
        : 'No messages on this page.'} />}
      {items.map(message => {
        const open = expanded.has(message.message_id)
        const meta = [
          message.edited_at != null ? 'revised' : null,
          message.unread_agent_count ? `unread by ${message.unread_agent_count} ${message.unread_agent_count === 1 ? 'agent' : 'agents'}` : null,
          message.advisor_sent_at != null ? `sent ${message.advisor_sent_at}` : null,
        ].filter(Boolean).join(' · ')
        const title = message.topic?.trim() || undefined
        const incident = import.meta.env.VITE_SHOWCASE && message.message_id === walkthrough.arrival_id && !message.edited_at
        const body = message.body ?? ''
        return (
          <MessageRow key={message.message_id}
            expanded={open}
            metadataColumns
            collapsed="header"
            headerPreview={(incident ? walkthrough.incident.title : title || body.trim()).split(/\r?\n/, 1)[0]}
            tone={message.response_requested ? 'warning' : 'plain'}
            staged={staged.has(message.message_id)}
            sent={sent.has(message.message_id)}
            select={<SelectBox state={sent.has(message.message_id) ? 'done' : staged.has(message.message_id) ? 'staged' : 'empty'}
              onToggle={() => onStage(message.message_id)}
              labels={{
                empty: `Stage message ${message.message_id} for the hand-off`,
                staged: `Message ${message.message_id} is staged. Select to unstage`,
                done: `Message ${message.message_id} was sent to the advisor. Select to stage it again`,
              }} />}
            header={(
              <>
                <span className="cortex-message__field" title={`Message #${message.message_id}`}>
                  <RecessedWell className="cortex-message__id">#{message.message_id}</RecessedWell>
                </span>
                <span className="cortex-message__field" title={message.project_name ?? message.project_path}>
                  <IdentityLabel accent={projectColor(message.project_name)}><span>{message.project_name ?? message.project_path}</span></IdentityLabel>
                </span>
                <span className="cortex-message__field"
                  data-demo-message-accent={import.meta.env.VITE_SHOWCASE ? (
                    message.response_requested ? 'reply' : message.sender_id === 'synapse-operator' ? 'operator' :
                      isSystemMessage(message) ? 'system' : 'update'
                  ) : undefined} title={message.sender_id ?? message.sender_display_name ?? undefined}>
                  <MessageSender message={message} />
                </span>
                <span className="cortex-message__field" title={message.kind ?? 'Message type unavailable'}>
                  <MessageKind message={message} />
                </span>
                <span className="cortex-message__field" data-response>
                  {!!message.response_requested && <RecessedWell tone="warning" tooltip="Response requested" tipPos="below"
                    role="img" ariaLabel="Response requested" iconOnly><MessageCircleReply size={14} aria-hidden /></RecessedWell>}
                </span>
              </>
            )}
            headerActions={<>
              {onRespond && <Button variant="secondary" size="small" iconOnly aria-label={`Respond to message ${message.message_id}`}
                title="Respond" onClick={event => onRespond(message, event.currentTarget)}><MessageSquareReply size={14} aria-hidden /></Button>}
              <Button variant="quiet" size="small" iconOnly aria-expanded={open} aria-label={open ? 'Collapse message' : 'Expand message'}
                data-walkthrough-target={`message-${message.message_id}`} title={open ? 'Collapse' : 'Expand'} onClick={() => toggle(message.message_id)}>
                {open ? <ChevronUp size={14} aria-hidden /> : <ChevronDown size={14} aria-hidden />}
              </Button>
            </>}
            headerEnd={(
              <>
                <span className="cortex-message__flag">
                  {!!message.attachment_count && <RecessedWell tone="frost" role="img" iconOnly tooltip="Screenshot attached" tipPos="below"
                    ariaLabel={`${message.attachment_count} ${message.attachment_count === 1 ? 'screenshot' : 'screenshots'} attached`}><Paperclip size={14} aria-hidden /></RecessedWell>}
                </span>
                <span className="cortex-message__flag cortex-tone--sodium">
                  {message.operator_unread && !read.has(message.message_id) && <Tooltip text="Unread"><span role="img" aria-label="Unread"><Dot size={20} aria-hidden /></span></Tooltip>}
                </span>
                <span className="cortex-message__time">
                  <RecessedWell><time dateTime={message.created_at ?? undefined}>{message.created_at ?? '—'}</time></RecessedWell>
                </span>
              </>
            )}
            meta={meta === '' ? undefined : meta}
            title={incident ? undefined : title}
            replaceBody={incident}
            children={incident && open ? <IncidentBrief />
              : open && message.attachments?.length ? <Thumbnails label={`Screenshots on message ${message.message_id}`}
                items={message.attachments.map(attachment => ({ id: attachment.name, src: `/api/linchmoot/attachments/${attachment.name}`, label: attachment.caption || attachment.name }))} /> : undefined}
            /* System announcements are served with the body as their topic; the title already shows it. */
            body={body.trim() === title ? undefined : body}
            actions={open ? <Button variant="quiet" size="small" onClick={event => {
              editOpener.current = event.currentTarget
              setEditing(message)
            }}>Edit message</Button> : undefined} />
        )
      })}
      {editing && <EditMessageDialog message={editing} returnFocus={editOpener} onClose={() => setEditing(null)} />}
    </>
  )
}
