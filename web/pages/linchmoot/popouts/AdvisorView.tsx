import { RecessedWell } from '@/core/components/RecessedWell'
import { Card, Well } from '@/core/components/Surface'
import { Feed, FeedItem } from '@/core/components/DataSurfaces'
import { IdentityLabel } from '@/core/components/IdentityLabel'
import { SectionHeader } from '@/core/components/SectionHeader'
import { CardHelpButton } from '../help/CardHelp'
import { ContentState } from '@/core/components/ContentState'
import { MessageDialog } from '@/core/components/MessageDialog'
import { useEffect, useRef, useState } from 'react'
import { linchmootRequest, useLinchMootResponse } from '../data/liveApi'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from '../boards/OperatorSession'
import { Button } from '@/core/components/Button'
import { fetchResponse, sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { useQueryClient } from '@tanstack/react-query'
import { DirectMessageDialog } from '../threads/DirectMessageDialog'
import { activityTone, statusIconKey } from '../format/stateTone'
import { logError } from '@modules/tslogger/browser'
import '@/core/components/Popouts.css'

interface AdvisorViewProps {
  openFleet: () => void
}

export function AdvisorSubtitle() {
  return <span className="cortex-popout__advisor-identity">
    <RecessedWell tone="violet" utilityIcon="advisor">Role: advisor</RecessedWell>
    <CardHelpButton entryKey="advisor_overview" />
  </span>
}

interface AdvisorMessage {
  message_id: number
  sender_id: string
  body: string
  created_at: string
  attachments?: readonly { name: string; caption: string | null }[]
}
interface AdvisorSeat {
  agent_id: string
  display_name: string | null
  activity: string | null
  runtime_presence: string | null
  routing_suppressed: boolean
  advisor_reachable: boolean | null
  capabilities: readonly { capability: string; effective_enabled: boolean; authority_state: string | null }[]
}
interface Conversation { agent_id: string | null; messages: readonly AdvisorMessage[]; total: number }
interface Attention { current: readonly AdvisorMessage[]; earlier: readonly AdvisorMessage[]; current_count: number; earlier_count: number }
interface Recipient { agentId: string; label: string }

interface AdvisorAttachment { name: string; caption: string | null }
interface AttachmentBody { name: string; caption?: string | null; mime?: string | null; bytes?: number | null; content?: string | null }

function AdvisorAttachmentDialog({ attachment, onClose }: { attachment: AdvisorAttachment; onClose: () => void }) {
  const [data, setData] = useState<AttachmentBody | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    fetchResponse<AttachmentBody>(linchmootRequest('advisor', 'attachment', { name: attachment.name }), controller.signal)
      .then(result => { if (!controller.signal.aborted) setData(result) })
      .catch(failure => {
        if (controller.signal.aborted) return
        const message = failure instanceof Error ? failure.message : 'Could not load attachment.'
        logError(new Error(message), { source: 'LinchMoot advisor attachment' })
        setError(message)
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [attachment.name])

  return <MessageDialog open title={attachment.caption || attachment.name} onClose={onClose} widePreview>
    <div className="cortex-respond__result">
      <RecessedWell tone="frost">{attachment.name}{data?.bytes != null ? ` · ${data.bytes.toLocaleString()} bytes` : ''}</RecessedWell>
      {loading && <ContentState status="loading" detail="Loading attachment…" />}
      {!loading && error && <ContentState status="unavailable" detail={error} />}
      {!loading && !error && data?.content != null && <Well className="cortex-respond__preview" role="region" aria-label="Attachment preview" tabIndex={0}>{data.content}</Well>}
      <div className="cortex-respond__actions">
        <Button variant="primary" size="small" onClick={onClose}>Done</Button>
      </div>
    </div>
  </MessageDialog>
}

function AdvisorMessages({ messages, onOpenAttachment }: { messages: readonly AdvisorMessage[]; onOpenAttachment?: (attachment: AdvisorAttachment) => void }) {
  return messages.length ? <Feed aria-label="Advisor messages">{messages.map(message => {
    const outgoing = message.sender_id === 'dashboard-operator'
    return <FeedItem key={message.message_id} direction={outgoing ? 'outgoing' : 'incoming'}
      tone={outgoing ? 'violet' : 'frost'} meta={<>
        <IdentityLabel accent={outgoing ? 'var(--cortex-threshold-bloom)' : 'var(--cortex-data-frost)'} primary>
          <span>{outgoing ? 'Operator' : message.sender_id}</span>
        </IdentityLabel>
        <time dateTime={message.created_at}>{message.created_at}</time>
      </>}>
      <p data-walkthrough-target={message.body.startsWith('Overnight recap') ? 'advisor-recap' : undefined}>{message.body}</p>
      {message.attachments?.map(attachment => <p key={attachment.name}>
        {import.meta.env.VITE_SHOWCASE && onOpenAttachment
          ? <Button variant="secondary" size="small" onClick={() => onOpenAttachment(attachment)}>{attachment.caption || attachment.name}</Button>
          : <Button href={linchmootRequest('advisor', 'attachment', { name: attachment.name })}
            target="_blank" rel="noopener noreferrer" variant="secondary" size="small">{attachment.caption || attachment.name}</Button>}
      </p>)}
    </FeedItem>
  })}</Feed> : <ContentState status="empty" detail="LinchMoot returned no messages." />
}

export function AdvisorView({ openFleet }: AdvisorViewProps) {
  const [recipient, setRecipient] = useState<Recipient | null>(null)
  const [openAttachment, setOpenAttachment] = useState<AdvisorAttachment | null>(null)
  const conversationBody = useRef<HTMLDivElement>(null)
  const client = useQueryClient()
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const authenticated = !session.isError && session.data?.authenticated === true
  const seats = useLinchMootResponse<{ agents: readonly AdvisorSeat[] }>('advisor', 'agents', undefined, authenticated)
  const conversation = useLinchMootResponse<Conversation>('advisor', 'conversation', undefined, authenticated)
  const agentId = conversation.data?.agent_id
  const attention = useLinchMootResponse<Attention>('advisor', 'attention', undefined, authenticated && Boolean(agentId))
  const currentSeat = seats.data?.agents.find(seat => seat.agent_id === agentId)
  const recipientName = currentSeat?.display_name ?? agentId
  const helpSeat = currentSeat ?? seats.data?.agents[0]
  const sessionDetail = session.error?.message ?? 'Sign in to LinchMoot to open the Advisor office.'
  const hasHistory = Boolean(conversation.data?.messages.length)

  useEffect(() => {
    const body = conversationBody.current
    if (hasHistory && body) body.scrollTop = body.scrollHeight
  }, [hasHistory])

  async function post(body: string, target: Recipient) {
    const result = await sendJson<{ ok: boolean; message_id: number }>('/api/linchmoot/advisor/message', {
      body, agent_id: target.agentId,
    }, { headers: await operatorWriteHeaders() })
    if (!result.ok || !Number.isInteger(result.message_id)) throw new Error('LinchMoot did not confirm the advisor message.')
    void client.invalidateQueries({ queryKey: ['api-response', linchmootRequest('advisor', 'conversation')] })
    return { posted: `Sent message #${result.message_id}` }
  }
  return <div className="cortex-popout__advisor">
    <Card title="Fleet conversation" headingTreatment="elevated" scroll bodyRef={conversationBody}
      toolbar={<>
        <OperatorSession />
        {agentId === null && <div role="status"><RecessedWell tone="warning" utilityIcon="advisor">No advisor currently reachable</RecessedWell></div>}
      </>}
      titleMeta={conversation.data && <RecessedWell tone="frost">{conversation.data.messages.length} of {conversation.data.total}</RecessedWell>}
      actions={<CardHelpButton entryKey="advisor_conversation" served={conversation.data && {
        agent_id: conversation.data.agent_id,
        total: conversation.data.total,
      }} />}
      footer={<div className="cortex-respond__actions">
        <Button variant="quiet" size="small" onClick={openFleet}>Agent commands</Button>
        <Button size="small" disabled={!authenticated || !agentId}
          title={agentId ? undefined : 'A reachable advisor is required to send a message'}
          onClick={() => { if (agentId) setRecipient({ agentId, label: recipientName ?? agentId }) }}>Message advisor</Button>
      </div>}>
      {conversation.data ? <AdvisorMessages messages={conversation.data.messages} onOpenAttachment={setOpenAttachment} />
        : <ContentState status={conversation.pending || session.isPending ? 'loading' : 'unavailable'}
          detail={conversation.error ?? sessionDetail} />}
    </Card>
    <aside className="cortex-popout__advisor-side" aria-label="Advisor seats, attention and authority">
      <Card title="Live advisor seats" actions={<CardHelpButton entryKey="advisor_seats" served={helpSeat && {
        agent_id: helpSeat.agent_id,
        display_name: helpSeat.display_name,
        activity: helpSeat.activity,
        runtime_presence: helpSeat.runtime_presence,
        advisor_reachable: helpSeat.advisor_reachable,
        routing_suppressed: helpSeat.routing_suppressed,
      }} />}>
        {seats.data?.agents.length ? <Feed aria-label="Live advisor seats">{seats.data.agents.map(seat => (
          <FeedItem key={seat.agent_id} meta={<IdentityLabel primary><span>{seat.display_name ?? seat.agent_id}</span></IdentityLabel>}>
            <RecessedWell tone={activityTone(seat.activity)} statusIcon={statusIconKey(seat.activity)}>{seat.activity ?? 'Not reported'}</RecessedWell>
            {seat.advisor_reachable !== null && <RecessedWell tone={seat.advisor_reachable ? 'ok' : 'warning'}>
              {seat.advisor_reachable ? 'Reachable' : 'Unreachable'}
            </RecessedWell>}
          </FeedItem>
        ))}</Feed> : <ContentState status={seats.pending ? 'loading' : seats.data ? 'empty' : 'unavailable'}
          detail={seats.error ?? (authenticated ? 'No live advisor seats returned.' : sessionDetail)} />}
      </Card>
      <Card title="Current advisor’s attention" actions={<CardHelpButton entryKey="advisor_attention" served={attention.data && {
        current_count: attention.data.current_count,
        earlier_count: attention.data.earlier_count,
      }} />}>
        {attention.data ? <>
          <SectionHeader title="Current session" meta={<RecessedWell tone="frost">{attention.data.current_count}</RecessedWell>} />
          <AdvisorMessages messages={attention.data.current} onOpenAttachment={setOpenAttachment} />
          <SectionHeader title="Earlier sessions" meta={<RecessedWell>{attention.data.earlier_count}</RecessedWell>} />
          <AdvisorMessages messages={attention.data.earlier} onOpenAttachment={setOpenAttachment} />
        </> : <ContentState status={attention.pending || conversation.pending || session.isPending ? 'loading' : 'unavailable'}
          detail={attention.error ?? conversation.error ?? (authenticated ? 'No current advisor is available to resolve the attention queue.' : sessionDetail)} />}
      </Card>
      <Card title="Authority" actions={<CardHelpButton entryKey="advisor_authority" served={helpSeat && {
        agent_id: helpSeat.agent_id,
        capabilities: helpSeat.capabilities.map(capability => capability.capability),
      }} />}>
        {seats.data?.agents.length ? <Feed aria-label="Advisor capabilities">{seats.data.agents.map(seat => (
          <FeedItem key={seat.agent_id} meta={<IdentityLabel primary><span>{seat.display_name ?? seat.agent_id}</span></IdentityLabel>}>
            {seat.capabilities.map(capability => <RecessedWell key={capability.capability} tone={capability.effective_enabled ? 'ok' : 'quiet'}>
              {capability.capability} · {capability.authority_state ?? (capability.effective_enabled ? 'Enabled' : 'Disabled')}
            </RecessedWell>)}
            {seat.capabilities.length === 0 && <RecessedWell>No capabilities returned</RecessedWell>}
          </FeedItem>
        ))}</Feed> : <ContentState status={seats.pending ? 'loading' : seats.data ? 'empty' : 'unavailable'}
          detail={seats.error ?? (authenticated ? 'No advisor authority records returned.' : sessionDetail)} />}
      </Card>
    </aside>
    {recipient && <DirectMessageDialog title="Message advisor" destination={recipient.label}
      onSend={body => post(body, recipient)} onClose={() => setRecipient(null)} />}
    {openAttachment && <AdvisorAttachmentDialog attachment={openAttachment} onClose={() => setOpenAttachment(null)} />}
  </div>
}
