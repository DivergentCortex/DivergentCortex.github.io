import '../styles/tasks.css'
import { projectColor } from '../threads/threadAppearance'
import { TaskAccountability } from './TaskAccountability'
import { TaskDetailHeader } from './TaskDetailHeader'
import { TaskDetails } from './TaskDetails'
import { TaskLedger } from './TaskLedger'
import { TaskSpecification } from './TaskSpecification'
import { TaskStatusHistory } from './TaskStatusHistory'
import type { LedgerEntry, TaskDetailResponse, TaskRow } from './types'
import type { SpecificationEdit, useShowcaseTasks } from './useShowcaseTasks'

interface TaskDetailViewProps {
  task: TaskRow
  detail: TaskDetailResponse | null
  showcase: ReturnType<typeof useShowcaseTasks>
  project_name: string | null
  position: string
  onBack: () => void
  onStep: (direction: 'previous' | 'next') => void
  onRevise: (edit: SpecificationEdit) => void
  onSaveMeta: (lane: string, milestone: string) => void
}

function specificationOf(task: TaskRow, detail: TaskDetailResponse | null, edit: SpecificationEdit | undefined): SpecificationEdit {
  const effective = detail?.ledger_bundle?.effective_specification
  return edit ?? {
    title: task.title,
    description: effective?.description ?? task.description ?? '',
    artifact_path: effective?.artifact_path ?? task.artifact_path ?? '',
    change_kind: effective?.change_kind ?? '',
    test_evidence: effective?.test_evidence ?? '',
  }
}

function ledgerOf(detail: TaskDetailResponse | null, recorded: readonly LedgerEntry[]): readonly LedgerEntry[] | null {
  const captured = detail?.ledger_bundle?.ledger
  if (captured) return [...captured, ...recorded]
  return recorded.length > 0 ? recorded : null
}

/** One task: its accountability, specification, served fields and ledger. */
export function TaskDetailView({ task, detail, showcase, project_name, position, onBack, onStep, onRevise, onSaveMeta }: TaskDetailViewProps) {
  const revision = detail?.ledger_bundle?.current_revision ?? `revision ${task.revision_seq}`
  const history = detail?.status_history?.status_history
  return <>
    <TaskDetailHeader task={task} project_name={project_name} project_tone={projectColor(project_name)} revision={revision} position={position} onBack={onBack} onStep={onStep} />
    <div className="synapse-tasks__columns">
      <div className="synapse-tasks__column">
        <TaskAccountability task={task} accountability={detail?.accountability ?? null} />
        {history && <TaskStatusHistory rows={history} />}
        <TaskSpecification revision={revision} specification={specificationOf(task, detail, showcase.specFor(task.task_id))} onRevise={onRevise} />
        <TaskDetails task={task} onSaveMeta={onSaveMeta} />
      </div>
      <TaskLedger ledger={ledgerOf(detail, showcase.entriesFor(task.task_id))} reviews={detail?.reviews?.reviews ?? null} />
    </div>
  </>
}
