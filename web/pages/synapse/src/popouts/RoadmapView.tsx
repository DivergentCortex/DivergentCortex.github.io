import { useState, type CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { FactWell } from '../../../../../foundation/frontend/src/core/components/OverviewModal'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import '../styles/popouts.css'
import { readProjectDisplayName } from '../data/postApi'
import { NOT_REPORTED_TEXT } from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedState } from '../states/UnservedState'
import { projectColor } from '../threads/threadAppearance'
import { readFleetDecisions } from './readers/fleetDecisionsReader'
import type { FleetDecision } from './types'
import { FactStrip } from '@/core/layout/FactStrip'

const ROADMAP_FACTS = ['progress', 'blockers', 'in review', 'roadmap approval']

function DecisionRecord({ decision, id }: { decision: FleetDecision; id: string }) {
  const entries: readonly [string, string | number | null][] = [
    ['rationale', decision.rationale],
    ['consequences', decision.consequences],
    ['source_message_id', decision.source_message_id],
    ['project_path', decision.project_path],
  ]
  return (
    <dl className="synapse-popouts__record" id={id}>
      {entries.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd><RecessedWell tone="quiet" className="synapse-popouts__record-value">{value ?? NOT_REPORTED_TEXT}</RecessedWell></dd>
        </div>
      ))}
    </dl>
  )
}

function DecisionRow({ decision, open, onToggle }: { decision: FleetDecision; open: boolean; onToggle: () => void }) {
  const display_name = readProjectDisplayName(decision.project_path)
  const recordId = `synapse-decision-${decision.decision_id}`
  return (
    <li className="cortex-feed__item cortex-tone--violet">
      <div className="synapse-popouts__feed-line">
        <RecessedWell tone="violet">#{decision.decision_id}</RecessedWell>
        <RecessedWell tone="quiet" utilityIcon="agent">{decision.author_id ?? NOT_REPORTED_TEXT}</RecessedWell>
        <RecessedWell tone="quiet" utilityIcon="history">{decision.created_at ?? NOT_REPORTED_TEXT}</RecessedWell>
        <RecessedWell tone="quiet">
          <span className="cortex-overview__swatch" style={{ '--swatch': projectColor(display_name) } as CSSProperties} />
          <span>{display_name ?? decision.project_path ?? NOT_REPORTED_TEXT}</span>
        </RecessedWell>
      </div>
      <div className="synapse-popouts__feed-line">
        <span className="synapse-popouts__feed-text">{decision.decision_text}</span>
        <Button variant="quiet" size="small" aria-expanded={open} aria-controls={open ? recordId : undefined} onClick={onToggle}>
          {open ? 'Close decision' : 'Read decision'}
        </Button>
      </div>
      {open && <DecisionRecord decision={decision} id={recordId} />}
    </li>
  )
}

/** Roadmap progress, milestones, blockers and next steps with their unserved reads, and the captured decisions. */
export function RoadmapView() {
  const decisions = readFleetDecisions()
  const [openDecision, setOpenDecision] = useState<number | null>(null)
  return (
    <>
      <Card title="Progress and approval" actions={<CardHelpButton entryKey="roadmap_facts" />}>
        <FactStrip size="roomy">
          {ROADMAP_FACTS.map(label => <FactWell key={label} label={label}><UnservedState>not served</UnservedState></FactWell>)}
        </FactStrip>
        <UnservedState>UNSERVED: GET /api/synapse/projects?view=roadmap&project_path=&lt;project_path&gt; serves these per project. The running service refuses the view (400), so none is captured.</UnservedState>
      </Card>
      <div className="synapse-popouts__roadmap">
        <Card className="synapse-popouts__roadmap-card" title="Milestones" actions={<CardHelpButton entryKey="roadmap_milestones" />}>
          <UnservedState>UNSERVED: milestones from GET /api/synapse/projects?view=roadmap are not captured, so there is no milestone row to open.</UnservedState>
        </Card>
        <div className="synapse-popouts__roadmap-column">
          <Card title="Blocking forward movement" actions={<CardHelpButton entryKey="roadmap_blocking" />}>
            <UnservedState>WRONG MEANING: the roadmap read's blocking_items lists every task in rework, at most 10, not what blocks forward movement. No blocker read exists.</UnservedState>
          </Card>
          <Card title="Next steps" actions={<CardHelpButton entryKey="roadmap_next" />}>
            <UnservedState>UNSERVED: current_work from GET /api/synapse/projects?view=roadmap is not captured.</UnservedState>
          </Card>
        </div>
      </div>
      <Card
        title="Recent decisions"
        actions={
          <>
            <RecessedWell tone="violet">{decisions.returned} of {decisions.available} · {decisions.complete ? 'complete' : 'partial'}</RecessedWell>
            <CardHelpButton entryKey="roadmap_decisions" served={{ returned: decisions.returned, available: decisions.available, complete: decisions.complete }} />
          </>
        }
      >
        <ol className="cortex-feed">
          {decisions.items.map(decision => (
            <DecisionRow
              key={decision.decision_id}
              decision={decision}
              open={openDecision === decision.decision_id}
              onToggle={() => setOpenDecision(openDecision === decision.decision_id ? null : decision.decision_id)}
            />
          ))}
        </ol>
      </Card>
    </>
  )
}
