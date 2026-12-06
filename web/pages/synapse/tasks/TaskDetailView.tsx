import { useState } from 'react'
import { TaskRevisionDialog } from './TaskRevisionDialog'
import { projectColor } from '@/core/components/ProjectMark'
import { TaskAccountability } from './TaskAccountability'
import { TaskDetailHeader } from './TaskDetailHeader'
import { TaskDetails } from './TaskDetails'
import { TaskLedger } from './TaskLedger'
import { readLedgerView } from './readers/taskLedgerReader'
import { TaskSpecification } from './TaskSpecification'
import { TaskStatusHistory } from './TaskStatusHistory'
import type { TaskDetailResponse, TaskRow } from './types'

interface TaskDetailViewProps {
  revisionDraft?: string
  onRevisionSaved?: () => void
  task: TaskRow
  detail: TaskDetailResponse | null
  onBack: () => void
  onStep?: (direction: 'previous' | 'next') => void
}

export function TaskDetailView({ task, detail, onBack, onStep, revisionDraft, onRevisionSaved }: TaskDetailViewProps) {
  const [revise, setRevise] = useState(false)
  const revision = detail?.ledger_bundle?.current_revision ?? `revision ${task.revision_seq}`
  const history = detail?.status_history?.status_history
  const specification = detail?.ledger_bundle?.effective_specification
  return <>
    <TaskDetailHeader task={task} project_tone={projectColor(task.project_name)} revision={revision} onBack={onBack} onStep={onStep} />
    <div className="cortex-task-view__columns">
      <div className="cortex-task-view__column">
        <TaskAccountability task={task} accountability={detail?.accountability ?? null} />
        {history && <TaskStatusHistory rows={history} />}
        <TaskSpecification onRevise={import.meta.env.VITE_SHOWCASE && specification ? () => setRevise(true) : undefined} revision={revision} description={specification?.description ?? task.description}
          facts={[['artifact', specification?.artifact_path ?? task.artifact_path],
            ['change kind', specification?.change_kind ?? null], ['test evidence', specification?.test_evidence ?? null]]} />
        <TaskDetails task={task} />
      </div>
      <TaskLedger ledgerFor={selection => readLedgerView(detail, selection)}
        servedTypes={Object.keys(detail?.ledger_bundle?.ledger_views ?? {})} reviews={detail?.reviews?.reviews ?? null} />
    </div>
    {revise && <TaskRevisionDialog task={task} revision={revision} initialAddition={revisionDraft ?? ''}
      onSaved={onRevisionSaved} onClose={() => setRevise(false)} />}
  </>
}
