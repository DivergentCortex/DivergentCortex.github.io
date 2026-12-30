import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { FactWell } from '@/core/components/OverviewModal'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card, Well } from '@/core/components/Surface'
import { useProjectRegistry, useLinchMootResponse } from '../data/liveApi'
import { Select } from '@/core/components/FormControls'
import { NOT_REPORTED_TEXT } from '../format/stateTone'
import { CardHelpButton } from '../help/CardHelp'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { ProjectSwatch } from '@/core/components/ProjectMark'
import { useFleetDecisions } from './readers/fleetDecisionsReader'
import type { FleetDecision } from './types'
import { FactStrip } from '@/core/layout/FactStrip'

/** One task row as `projects?view=roadmap` serves it under current_work, blocking_items and milestones. */
interface RoadmapTask { task_id: number; title: string; status: string; owner_id: string | null; priority: number | null; milestone: string | null; created_at: string | null }

/** `GET /api/linchmoot/projects?view=roadmap&project_path=`, keys as served. */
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
  milestones: readonly { milestone: string; total_tasks: number; resolved_tasks: number; resolved_pct: number | null }[]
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
    ['rework', roadmap.blocker_count === null ? NOT_REPORTED_TEXT : String(roadmap.blocker_count)],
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
          <dd>{key === 'rationale' || key === 'consequences'
            ? <Well><p className="cortex-respond__preview">{value ?? NOT_REPORTED_TEXT}</p></Well>
            : <RecessedWell tone="quiet" className="cortex-popout__record-value">{value ?? NOT_REPORTED_TEXT}</RecessedWell>}</dd>
        </div>
      ))}
    </dl>
  )
}

function DecisionRow({ decision, display_name, open, onToggle }: { decision: FleetDecision; display_name: string | null; open: boolean; onToggle: () => void }) {
  const recordId = `linchmoot-decision-${decision.decision_id}`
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
        <Button data-walkthrough-target={`decision-${decision.decision_id}`} variant="quiet" size="small" aria-expanded={open} aria-controls={open ? recordId : undefined} onClick={onToggle}>
          {open ? 'Close decision' : 'Read decision'}
        </Button>
      </div>
      {open && <DecisionRecord decision={decision} id={recordId} />}
    </li>
  )
}

export function RoadmapView({ initialProject = null }: { initialProject?: string | null }) {
  const [openDecision, setOpenDecision] = useState<number | null>(null)
  const registry = useProjectRegistry()
  const projects = registry.data?.projects ?? []
  const [selectedProject, setProject] = useState<string | null>(initialProject)
  const project = selectedProject ?? registry.data?.active_project ?? projects[0]?.project_path ?? null
  const decisionsRead = useFleetDecisions(project)
  const decisions = decisionsRead.data
  const roadmapRead = useLinchMootResponse<RoadmapResponse>('projects', 'roadmap', { project_path: project }, project !== null)
  const roadmap = roadmapRead.data
  const projectOptions = projects.map(row => ({ value: row.project_path, label: row.display_name ?? row.project_path }))
  return (
    <>
      {projectOptions.length > 0 && <Select compact fitTrigger label="Roadmap project" options={projectOptions} value={project ?? ''}
        onValueChange={path => { setOpenDecision(null); setProject(path) }} />}
      <Card title="Progress and approval" headingTreatment="elevated" actions={<CardHelpButton entryKey="roadmap_facts" />}>
        {roadmap ? <RoadmapFacts roadmap={roadmap} /> : <UnservedNotice>{roadmapRead.error ?? registry.error ?? (roadmapRead.pending || registry.pending ? 'Loading roadmap…' : 'Roadmap unavailable')}</UnservedNotice>}
      </Card>
      <div className="cortex-popout__roadmap">
        <Card className="cortex-popout__roadmap-card" title="Milestones" actions={<CardHelpButton entryKey="roadmap_milestones" />}>
          {roadmap
            ? roadmap.milestones.length === 0
              ? <p className="cortex-overview__empty">The roadmap read serves no milestones for this project.</p>
              : <ol className="cortex-feed">{roadmap.milestones.map(milestone => <li key={milestone.milestone} className="cortex-feed__item">
                <span className="cortex-popout__feed-text">{milestone.milestone}</span>
                <div><RecessedWell tone="frost">{milestone.resolved_tasks} of {milestone.total_tasks} resolved</RecessedWell>
                  {milestone.resolved_pct != null && <RecessedWell>{milestone.resolved_pct}%</RecessedWell>}</div>
              </li>)}</ol>
            : <UnservedNotice>{roadmapRead.error ?? 'Roadmap unavailable'}</UnservedNotice>}
        </Card>
        <div className="cortex-popout__roadmap-column">
          <Card title="Work in rework" actions={<CardHelpButton entryKey="roadmap_blocking" />}>
            {roadmap ? <TaskLines items={roadmap.blocking_items} empty="LinchMoot returned no tasks in rework." />
              : <UnservedNotice>{roadmapRead.error ?? 'Roadmap unavailable'}</UnservedNotice>}
          </Card>
          <Card title="Current work" actions={<CardHelpButton entryKey="roadmap_next" />}>
            {roadmap ? <TaskLines items={roadmap.current_work} empty="The roadmap read serves no current work for this project." /> : <UnservedNotice>{roadmapRead.error ?? 'Roadmap unavailable'}</UnservedNotice>}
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
        {decisions.items.length === 0 && <p className="cortex-overview__empty">LinchMoot returned no decisions for this project.</p>}
        <ol className="cortex-feed">
          {decisions.items.map(decision => (
            <DecisionRow
              key={decision.decision_id}
              decision={decision}
              display_name={projects.find(row => row.project_path === decision.project_path)?.display_name ?? null}
              open={openDecision === decision.decision_id}
              onToggle={() => setOpenDecision(openDecision === decision.decision_id ? null : decision.decision_id)}
            />
          ))}
        </ol>
      </Card> : <Card title="Recent decisions" actions={<CardHelpButton entryKey="roadmap_decisions" />}>
        <UnservedNotice>{decisionsRead.error ?? 'Recent decisions unavailable'}</UnservedNotice>
      </Card>}
    </>
  )
}
