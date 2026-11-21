import { useState } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/popouts.css'
import { messageViewKey, readAdvisorMessageViews, readSentMessageIds } from '../data/messageViews'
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

/** The Advisor pop-out body of Synapse Watch.dc.html: the conversation with the advisor, the advisor seat, the attention list and the authority switches. */
export function AdvisorView({ projects, topics, openFleet }: AdvisorViewProps) {
  const advisor = readAdvisor()
  const selection = useThreadSelection(readSentMessageIds(showcaseCaptures))
  const [authority, setAuthority] = useState<Readonly<Record<string, boolean>>>(readAuthorityDefaults)
  return <div className="synapse-popouts__advisor">
    <ThreadsPanel title="Conversation" label="Conversation with the advisor" scope="advisor" views={advisorViews} selection={selection}
      handoffMessages={advisorViews[messageViewKey('all', 'newest', null, null)]?.items ?? []} projects={projects} topics={topics} openFleet={openFleet} composerLabels={advisorComposerLabels} />
    <aside className="synapse-popouts__advisor-side" aria-label="Advisor seat">
      <div className="cortex-fact" data-tone="ok">
        <span className="cortex-fact__label">advisor seat</span>
        <span className="cortex-fact__value">{advisor.seat.status}</span>
        <span className="cortex-fact__note"><span>{advisor.seat.provider}</span><span>{advisor.seat.reach}</span><span>last seen {advisor.seat.last_seen}</span></span>
      </div>
      <section className="cortex-card">
        <div className="cortex-card__head"><h2 className="cortex-card__title">Attention</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--warning">example values</span></div></div>
        <div className="cortex-card__body synapse-popouts__card-body">
          <ol className="cortex-feed">
            {advisor.attention.map(item => <li className={`cortex-feed__item cortex-tone--${item.tone}`} key={`${item.meta}|${item.text}`}><div className="cortex-feed__meta">{item.meta}</div><div>{item.text}</div></li>)}
          </ol>
        </div>
      </section>
      <section className="cortex-card">
        <div className="cortex-card__head"><h2 className="cortex-card__title">Authority</h2><div className="cortex-card__actions"><span className="cortex-badge cortex-tone--warning">example values</span></div></div>
        <div className="cortex-card__body synapse-popouts__card-body">
          {advisor.authority.map(control => <label className="cortex-toggle-label" key={control.key}>
            <button type="button" role="switch" className="cortex-toggle" data-state={authority[control.key] ? 'checked' : 'unchecked'} aria-checked={authority[control.key] === true} aria-label={control.label} onClick={() => setAuthority(previous => ({ ...previous, [control.key]: !previous[control.key] }))}><span className="cortex-toggle__thumb" /></button>
            <span>{control.label}</span>
          </label>)}
        </div>
      </section>
      <div className="synapse-popouts__advisor-actions">
        <Button variant="quiet" size="small">Recent actions</Button>
        <Button variant="quiet" size="small">Handoffs</Button>
      </div>
    </aside>
  </div>
}
