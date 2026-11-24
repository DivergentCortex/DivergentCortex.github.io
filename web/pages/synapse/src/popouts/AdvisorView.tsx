import { useState } from 'react'
import { Feed, FeedItem, Pill, type SurfaceTone } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'
import { Toggle } from '../../../../../foundation/frontend/src/core/components/FormControls'
import { FactWell } from '../../../../../foundation/frontend/src/core/components/OverviewModal'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import '../styles/popouts.css'
import { messageViewKey, readAdvisorMessageViews } from '../data/messageViews'
import { showcaseCaptures } from '../data/showcaseData'
import type { ComposerLabels } from '../threads/ThreadComposer'
import { ThreadsPanel } from '../threads/ThreadsPanel'
import { useThreadSelection } from '../threads/useThreadSelection'
import { readAdvisor, readAuthorityDefaults } from './readers/advisorReader'

interface AdvisorViewProps {
  projects: readonly { project_path: string; display_name: string | null }[]
  topics: readonly { project_path: string; topic: string; last_used_at: string | null }[]
  openFleet: () => void
}

const advisorViews = readAdvisorMessageViews(showcaseCaptures)
const advisorComposerLabels: ComposerLabels = {
  placeholder: 'Ask the advisor: what needs my attention? Clean up this backlog. What shipped?',
  ariaLabel: 'Message to the advisor',
  submit: 'Send to advisor',
  attach: 'Attach screenshot',
}

/** The Advisor pop-out: the conversation with the advisor, the advisor seat, the attention list and the authority switches. */
export function AdvisorView({ projects, topics, openFleet }: AdvisorViewProps) {
  const advisor = readAdvisor()
  const selection = useThreadSelection(null)
  const [authority, setAuthority] = useState<Readonly<Record<string, boolean>>>(readAuthorityDefaults)
  return <div className="synapse-popouts__advisor">
    <ThreadsPanel title="Conversation" label="Conversation with the advisor" scope="advisor" views={advisorViews} selection={selection}
      handoffMessages={advisorViews[messageViewKey('all', 'newest', null, null)]?.items ?? []} projects={projects} topics={topics} openFleet={openFleet} composerLabels={advisorComposerLabels} />
    <aside className="synapse-popouts__advisor-side" aria-label="Advisor seat">
      <FactWell label="advisor seat" tone="ok" note={<><span>{advisor.seat.provider}</span><span>{advisor.seat.reach}</span><span>last seen {advisor.seat.last_seen}</span></>}>{advisor.seat.status}</FactWell>
      <Card title="Attention" actions={<Pill tone="warning">example values</Pill>}>
        <Feed>
          {advisor.attention.map(item => <FeedItem key={`${item.meta}|${item.text}`} meta={item.meta} tone={item.tone as SurfaceTone}>{item.text}</FeedItem>)}
        </Feed>
      </Card>
      <Card title="Authority" actions={<Pill tone="warning">example values</Pill>}>
        {advisor.authority.map(control => <Toggle key={control.key} label={control.label} checked={authority[control.key] === true}
          onCheckedChange={next => setAuthority(previous => ({ ...previous, [control.key]: next }))} />)}
      </Card>
    </aside>
  </div>
}
