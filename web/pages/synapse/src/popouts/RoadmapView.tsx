import { useState, type CSSProperties } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { FactWell } from '../../../../../foundation/frontend/src/core/components/OverviewModal'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Card } from '../../../../../foundation/frontend/src/core/components/Surface'
import { readCapturedProjectPaths, readProjectDisplayName, readProjectView } from '../data/postApi'
import { RadioGroup, type RadioOption } from '../controls/RadioGroup'
import { NOT_REPORTED_TEXT } from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { DisclosureNotice, UnservedNotice } from '../../../../../foundation/frontend/src/core/components/UnservedNotice'
import { ProjectSwatch } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { readFleetDecisions } from './readers/fleetDecisionsReader'
import type { FleetDecision } from './types'
import { FactStrip } from '@/core/layout/FactStrip'

/** One task row as `projects?view=roadmap` serves it under current_work, blocking_items and milestones. */
interface RoadmapTask { task_id: number; title: string; status: string; owner_id: string | null; priority: number | null; milestone: string | null; created_at: string | null }

/** `GET /api/synapse/projects?view=roadmap&project_path=`, keys as served. */
interface RoadmapResponse {
  ok: boolean
  project_path: string
  stage: string | null
  total_tasks: number | null
  resolved_tasks: number | null
  resolved_pct: number | null
  in_review_count: number | null
  blocker_count: number | null
  approval_required: boolean | null
  current_work: readonly RoadmapTask[]
  blocking_items: readonly RoadmapTask[]
  milestones: readonly Record<string, unknown>[]
}

function TaskLines({ items, empty }: { items: readonly RoadmapTask[]; empty: string }) {
  if (items.length === 0) return <p className="cortex-overview__empty">{empty}</p>
  return <ol className="cortex-feed">{items.map(item => <li key={item.task_id} className="cortex-feed__item">
    <div className="cortex-popout__feed-line">
      <RecessedWell tone="violet">#{item.task_id}</RecessedWell>
      <RecessedWell tone="quiet">{item.status}</RecessedWell>
      <RecessedWell tone="quiet" utilityIcon="agent">{item.owner_id ?? 'unassigned'}</RecessedWell>
    </div>
    <div className="cortex-popout__feed-line"><span className="cortex-popout__feed-text">{item.title}</span></div>
  </li>)}</ol>
}

/** Progress, blockers, review and approval as `projects?view=roadmap` serves them for one project. */
function RoadmapFacts({ roadmap }: { roadmap: RoadmapResponse }) {
  const facts: readonly [string, string][] = [
    ['stage', roadmap.stage ?? NOT_REPORTED_TEXT],
    ['progress', roadmap.resolved_tasks === null || roadmap.total_tasks === null ? NOT_REPORTED_TEXT : `${roadmap.resolved_tasks} of ${roadmap.total_tasks} resolved${roadmap.resolved_pct === null ? '' : ` · ${roadmap.resolved_pct}%`}`],
    ['blockers', roadmap.blocker_count === null ? NOT_REPORTED_TEXT : String(roadmap.blocker_count)],
    ['in review', roadmap.in_review_count === null ? NOT_REPORTED_TEXT : String(roadmap.in_review_count)],
    ['roadmap approval', roadmap.approval_required === null ? NOT_REPORTED_TEXT : roadmap.approval_required ? 'required' : 'not required'],
  ]
  return <FactStrip size="roomy">{facts.map(([label, value]) => <FactWell key={label} label={label}>{value}</FactWell>)}</FactStrip>
}

function DecisionRecord({ decision, id }: { decision: FleetDecision; id: string }) {
  const entries: readonly [string, string | number | null][] = [
    ['rationale', decision.rationale],
    ['consequences', decision.consequences],
    ['source_message_id', decision.source_message_id],
    ['project_path', decision.project_path],
  ]
  return (
    <dl className="cortex-popout__record" id={id}>
      {entries.map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd><RecessedWell tone="quiet" className="cortex-popout__record-value">{value ?? NOT_REPORTED_TEXT}</RecessedWell></dd>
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
      <div className="cortex-popout__feed-line">
        <RecessedWell tone="violet">#{decision.decision_id}</RecessedWell>
        <RecessedWell tone="quiet" utilityIcon="agent">{decision.author_id ?? NOT_REPORTED_TEXT}</RecessedWell>
        <RecessedWell tone="quiet" utilityIcon="history">{decision.created_at ?? NOT_REPORTED_TEXT}</RecessedWell>
        <RecessedWell tone="quiet">
          <ProjectSwatch project={display_name} />
          <span>{display_name ?? decision.project_path ?? NOT_REPORTED_TEXT}</span>
        </RecessedWell>
      </div>
      <div className="cortex-popout__feed-line">
        <span className="cortex-popout__feed-text">{decision.decision_text}</span>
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
  const projects = readCapturedProjectPaths().filter(path => readProjectView('projects', 'roadmap', path) !== null)
  const [project, setProject] = useState<string | null>(projects[0] ?? null)
  const roadmap = readProjectView<RoadmapResponse>('projects', 'roadmap', project)
  const projectOptions: readonly RadioOption<string | null>[] = projects.map(path => ({ id: path, label: readProjectDisplayName(path) ?? path }))
  return (
    <>
      {projectOptions.length > 0 && <RadioGroup label="Project" options={projectOptions} value={project} onChange={setProject} />}
      <Card title="Progress and approval" actions={<CardHelpButton entryKey="roadmap_facts" />}>
        {roadmap ? <RoadmapFacts roadmap={roadmap} /> : <UnservedNotice>UNSERVED in capture: no GET /api/synapse/projects?view=roadmap response for this project (config/data/post_api/projects.json).</UnservedNotice>}
      </Card>
      <div className="cortex-popout__roadmap">
        <Card className="cortex-popout__roadmap-card" title="Milestones" actions={<CardHelpButton entryKey="roadmap_milestones" />}>
          {roadmap
            ? roadmap.milestones.length === 0
              ? <p className="cortex-overview__empty">The roadmap read serves no milestones for this project.</p>
              : <ol className="cortex-feed">{roadmap.milestones.map((milestone, index) => <li key={index} className="cortex-feed__item"><span className="cortex-popout__feed-text">{String(milestone.milestone ?? milestone.title ?? milestone.label ?? NOT_REPORTED_TEXT)}</span></li>)}</ol>
            : <UnservedNotice>UNSERVED in capture: no roadmap read for this project.</UnservedNotice>}
        </Card>
        <div className="cortex-popout__roadmap-column">
          <Card title="Blocking forward movement" actions={<CardHelpButton entryKey="roadmap_blocking" />}>
            <DisclosureNotice kind="wrongMeaning">the roadmap read's blocking_items lists every task in rework, at most 10, not what blocks forward movement. No blocker read exists.</DisclosureNotice>
            {roadmap && <TaskLines items={roadmap.blocking_items} empty="The roadmap read serves no task in rework for this project." />}
          </Card>
          <Card title="Next steps" actions={<CardHelpButton entryKey="roadmap_next" />}>
            {roadmap ? <TaskLines items={roadmap.current_work} empty="The roadmap read serves no current work for this project." /> : <UnservedNotice>UNSERVED in capture: no roadmap read for this project.</UnservedNotice>}
          </Card>
        </div>
      </div>
      {decisions ? <Card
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
      </Card> : <Card title="Recent decisions" actions={<CardHelpButton entryKey="roadmap_decisions" />}>
        <UnservedNotice>UNSERVED in capture: no GET /api/synapse/fleet?view=decisions response (config/data/post_api/fleet.json)</UnservedNotice>
      </Card>}
    </>
  )
}
