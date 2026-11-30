import { projectColor } from '../../../../../foundation/frontend/src/core/components/ProjectMark'
import { TaskAccountability } from './TaskAccountability'
import { TaskDetailHeader } from './TaskDetailHeader'
import { TaskDetails } from './TaskDetails'
import { TaskLedger } from './TaskLedger'
import { readLedgerView } from './readers/taskLedgerReader'
import { TaskSpecification } from './TaskSpecification'
import { TaskStatusHistory } from './TaskStatusHistory'
import type { LedgerEntry, TaskDetailResponse, TaskRow } from './types'
import type { SpecificationEdit, useShowcaseTasks } from './useShowcaseTasks'

interface TaskDetailViewProps {
  task: TaskRow
  detail: TaskDetailResponse | null
  showcase: ReturnType<typeof useShowcaseTasks>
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

/** The ledger response for one selection, followed by what the page recorded under that selection. */
function ledgerFor(detail: TaskDetailResponse | null, recorded: (selection: string) => readonly LedgerEntry[]) {
  return (selection: string): readonly LedgerEntry[] | null => {
    const captured = readLedgerView(detail, selection)
    const session = recorded(selection)
    if (captured) return [...captured, ...session]
    return session.length > 0 ? session : null
  }
}

/** One task: its accountability, specification, served fields and ledger. */
export function TaskDetailView({ task, detail, showcase, onBack, onStep, onRevise, onSaveMeta }: TaskDetailViewProps) {
  const revision = detail?.ledger_bundle?.current_revision ?? `revision ${task.revision_seq}`
  const history = detail?.status_history?.status_history
  return <>
    <TaskDetailHeader task={task} project_tone={projectColor(task.project_name)} revision={revision} onBack={onBack} onStep={onStep} />
    <div className="cortex-task-view__columns">
      <div className="cortex-task-view__column">
        <TaskAccountability task={task} accountability={detail?.accountability ?? null} />
        {history && <TaskStatusHistory rows={history} />}
        <TaskSpecification revision={revision} specification={specificationOf(task, detail, showcase.specFor(task.task_id))} onRevise={onRevise} />
        <TaskDetails task={task} onSaveMeta={onSaveMeta} />
      </div>
      <TaskLedger ledgerFor={ledgerFor(detail, selection => showcase.entriesFor(task.task_id, selection))} reviews={detail?.reviews?.reviews ?? null} />
    </div>
  </>
}
