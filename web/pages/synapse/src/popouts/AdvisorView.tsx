import { useState } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { ThreadComposer, type ComposerLabels } from '../threads/ThreadComposer'
import { RadioGroup, type RadioOption } from '../controls/RadioGroup'
import { NOT_REPORTED_TEXT } from '../format/stateTone'
import { readProjectDisplayName, readProjectView, readViewReads } from '../data/postApi'

/** One message of `GET /api/synapse/advisor?view=conversation&project_path=`, keys as served. */
interface AdvisorMessage { message_id: number; sender_id: string | null; recipient_id: string | null; body: string | null; kind: string | null; created_at: string | null }
interface AdvisorConversation { agent_id: string | null; messages: readonly AdvisorMessage[]; total: number | null }
/** `advisor?view=unread-state`, keys as served. */
interface AdvisorUnread { unread_count: number | null; latest_message_id: number | null; last_read_message_id: number | null }
/** `advisor?view=agents`: each live advisor seat as served; only agent_id is relied on, the other keys are shown as served. */
interface AdvisorSeat { agent_id: string; [key: string]: unknown }
/** `advisor?view=attention`: what the advisor is holding for the operator now and earlier. Items are shown as served. */
interface AdvisorAttention { current: readonly Record<string, unknown>[]; earlier: readonly Record<string, unknown>[]; current_count: number | null; earlier_count: number | null }

/** The projects the advisor file holds a conversation for, the advisor's home project (myelindrite) first. */
function advisorProjects(): readonly string[] {
  const paths = readViewReads('advisor', 'conversation').flatMap(read => read.project_path === null ? [] : [read.project_path])
  const home = paths.filter(path => path.endsWith('/myelindrite'))
  return [...home, ...paths.filter(path => !home.includes(path))]
}

/** One attention item's line: the first text field it serves. */
function attentionText(item: Record<string, unknown>): string {
  const text = item.summary ?? item.title ?? item.text ?? item.reason ?? item.body
  return typeof text === 'string' && text ? text : JSON.stringify(item)
}

function AttentionList({ items, empty }: { items: readonly Record<string, unknown>[]; empty: string }) {
  if (items.length === 0) return <p className="cortex-overview__empty">{empty}</p>
  return <ol className="cortex-feed">{items.map((item, index) => <li key={index} className="cortex-feed__item"><span className="cortex-popout__feed-text">{attentionText(item)}</span></li>)}</ol>
}

interface AdvisorViewProps {
  projects: readonly { project_path: string; display_name: string | null }[]
  topics: readonly { project_path: string; topic: string; last_used_at: string | null }[]
  openFleet: () => void
}

const advisorComposerLabels: ComposerLabels = {
  audience: 'all live advisor seats',
  placeholder: 'Ask the advisor: what needs my attention? Clean up this backlog. What shipped?',
  ariaLabel: 'Message to the advisor',
  submit: 'Send to advisor',
}

/** The Advisor's identity in the pop-out header: one role, serving every project. */
export function AdvisorSubtitle() {
  return (
    <span className="cortex-popout__advisor-identity">
      <RecessedWell tone="violet" utilityIcon="advisor">Role: advisor</RecessedWell>
      <RecessedWell tone="quiet">Scope: global, no project</RecessedWell>
      <CardHelpButton entryKey="advisor_overview" />
    </span>
  )
}

/** The Advisor pop-out: the conversation with the advisor role, its live seats, the attention list and its authority. */
export function AdvisorView({ projects, topics, openFleet }: AdvisorViewProps) {
  const advisorPaths = advisorProjects()
  const [project, setProject] = useState<string | null>(advisorPaths[0] ?? null)
  const projectOptions: readonly RadioOption<string | null>[] = advisorPaths.map(path => ({ id: path, label: readProjectDisplayName(path) ?? path }))
  const conversation = readProjectView<AdvisorConversation>('advisor', 'conversation', project)
  const unread = readProjectView<AdvisorUnread>('advisor', 'unread-state', project)
  const seats = readProjectView<{ agents?: readonly AdvisorSeat[] }>('advisor', 'agents', project)?.agents ?? null
  const attention = readProjectView<AdvisorAttention>('advisor', 'attention', project)
  return (
    <div className="cortex-popout__advisor">
      <Card
        title="Conversation"
        actions={
          <>
            {conversation && <RecessedWell tone="violet">{conversation.messages.length} of {conversation.total ?? NOT_REPORTED_TEXT}</RecessedWell>}
            {unread && <RecessedWell tone="quiet">unread {unread.unread_count ?? NOT_REPORTED_TEXT}</RecessedWell>}
            <CardHelpButton entryKey="advisor_conversation" />
          </>
        }
        footer={<ThreadComposer projects={projects} topics={topics} openFleet={openFleet} labels={advisorComposerLabels} />}
      >
        {projectOptions.length > 1 && <RadioGroup label="Project" options={projectOptions} value={project} onChange={setProject} />}
        {conversation
          ? conversation.messages.length === 0
            ? <p className="cortex-overview__empty">The advisor read serves no conversation for this project.</p>
            : <ol className="cortex-feed">{conversation.messages.map(message => (
              <li key={message.message_id} className={`cortex-feed__item${message.recipient_id === conversation.agent_id ? ' cortex-tone--violet' : ''}`}>
                <div className="cortex-popout__feed-line">
                  <RecessedWell tone="quiet" utilityIcon="agent">{message.sender_id ?? NOT_REPORTED_TEXT}</RecessedWell>
                  <RecessedWell tone="quiet" utilityIcon="history">{message.created_at ?? NOT_REPORTED_TEXT}</RecessedWell>
                  {message.kind && <RecessedWell tone="quiet">{message.kind}</RecessedWell>}
                </div>
                <div className="cortex-popout__feed-line"><span className="cortex-popout__feed-text">{message.body ?? NOT_REPORTED_TEXT}</span></div>
              </li>
            ))}</ol>
          : <UnservedNotice>UNSERVED in capture: no GET /api/synapse/advisor?view=conversation response for this project (config/advisor.json).</UnservedNotice>}
      </Card>
      <aside className="cortex-popout__advisor-side" aria-label="Advisor seats, attention and authority">
        <Card title="Live advisor seats" actions={<CardHelpButton entryKey="advisor_seats" />}>
          {seats === null
            ? <UnservedNotice>UNSERVED in capture: no GET /api/synapse/advisor?view=agents response for this project (config/advisor.json).</UnservedNotice>
            : seats.length === 0
              ? <p className="cortex-overview__empty">No advisor seat is live for this project.</p>
              : <ol className="cortex-feed">{seats.map(seat => <li key={seat.agent_id} className="cortex-feed__item"><RecessedWell tone="violet" utilityIcon="advisor">{seat.agent_id}</RecessedWell></li>)}</ol>}
        </Card>
        <Card
          title="Attention"
          actions={
            <>
              {attention && <RecessedWell tone="violet">{attention.current_count ?? NOT_REPORTED_TEXT} now · {attention.earlier_count ?? NOT_REPORTED_TEXT} earlier</RecessedWell>}
              <CardHelpButton entryKey="advisor_attention" />
            </>
          }
        >
          {attention
            ? <>
              <AttentionList items={attention.current} empty="Nothing is waiting on the operator now." />
              {attention.earlier.length > 0 && <AttentionList items={attention.earlier} empty="" />}
            </>
            : <UnservedNotice>UNSERVED in capture: no GET /api/synapse/advisor?view=attention response for this project (config/advisor.json).</UnservedNotice>}
        </Card>
        <Card title="Authority" actions={<CardHelpButton entryKey="advisor_authority" />}>
          <UnservedNotice>UNSERVED in capture: GET /api/synapse/advisor?view=capabilities&agent_id=&lt;agent_id&gt; serves each seat's authority. It is not captured.</UnservedNotice>
        </Card>
      </aside>
    </div>
  )
}
