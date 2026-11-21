import { useState } from 'react'
import type { LedgerEntry, TaskRow } from './types'
import { statusText } from './taskPresentation'
import { allLedgerEntries } from './readers/taskLedgerReader'

/** Entries the page records for one task, held under each ledger selection they belong to. */
type RecordedLedgerViews = Readonly<Record<string, readonly LedgerEntry[]>>

export type TaskActionMode = 'reconcile' | 'reassign' | 'release' | 'remove'

export interface TaskActionInput { mode: TaskActionMode; ids: readonly number[]; reason: string; status: string; owner_id: string }

interface TaskOverride {
  status?: string
  owner_id?: string | null
  lane?: string | null
  milestone?: string | null
  title?: string
  description?: string
  artifact_path?: string | null
  removed?: boolean
}

export interface SpecificationEdit { title: string; description: string; artifact_path: string; change_kind: string; test_evidence: string }

/** Where the page shows the outcome of an action it cannot send to a live Synapse. */
export const showcaseActionTime = 'showcase action'
const showcaseNote = 'Showcase action: kept for this session only.'
/** The status the release dialog states it returns a task to (taskLabels.release_note); reassigning states an owner change only. */
const releasedStatus = 'open'

function operatorEntry(title: string, summary: string): LedgerEntry {
  return { type: 'B', label: 'B', created_at: showcaseActionTime, author_id: 'you', title: `Operator · ${title}`, summary }
}

/** The local result of the mockup's task actions: overrides laid over the captured records. */
export function useShowcaseTasks() {
  const [overrides, setOverrides] = useState<ReadonlyMap<number, TaskOverride>>(() => new Map())
  const [entries, setEntries] = useState<ReadonlyMap<number, RecordedLedgerViews>>(() => new Map())
  const [specs, setSpecs] = useState<ReadonlyMap<number, SpecificationEdit>>(() => new Map())

  function patch(task_id: number, change: TaskOverride) {
    setOverrides(previous => new Map(previous).set(task_id, { ...previous.get(task_id), ...change }))
  }
  function record(task_id: number, entry: LedgerEntry) {
    setEntries(previous => {
      const views = previous.get(task_id) ?? {}
      const grown = (selection: string) => [...(views[selection] ?? []), entry]
      return new Map(previous).set(task_id, { ...views, [allLedgerEntries]: grown(allLedgerEntries), [entry.type]: grown(entry.type) })
    })
  }

  function apply(task: TaskRow): TaskRow | null {
    const override = overrides.get(task.task_id)
    if (!override) return task
    if (override.removed) return null
    const { removed: _removed, ...fields } = override
    const reowned = 'owner_id' in fields
    return { ...task, ...fields, owner_presentation: reowned ? null : task.owner_presentation }
  }

  function perform(input: TaskActionInput, current: ReadonlyMap<number, TaskRow>): string {
    const label = input.ids.map(id => `#${id}`).join(', ')
    for (const id of input.ids) {
      const task = current.get(id)
      if (!task) continue
      if (input.mode === 'remove') patch(id, { removed: true })
      else if (input.mode === 'reassign' || input.mode === 'release') {
        const next = input.mode === 'release' ? null : input.owner_id
        patch(id, input.mode === 'release' ? { owner_id: next, status: releasedStatus } : { owner_id: next })
        record(id, operatorEntry(`owner ${task.owner_id ?? 'unassigned'} → ${next ?? 'unassigned'}`, input.reason))
      } else {
        patch(id, { status: input.status })
        record(id, operatorEntry(`${statusText(task.status)} → ${statusText(input.status)}`, input.reason))
      }
    }
    const done = { remove: `Removed ${label}.`, reassign: `Reassigned ${label} to ${input.owner_id}.`, release: `Released ${label} back to the queue.`, reconcile: `Set ${label} to ${statusText(input.status)}.` }[input.mode]
    return `${done} ${showcaseNote}`
  }

  function reviseSpecification(task_id: number, edit: SpecificationEdit): string {
    patch(task_id, { title: edit.title, description: edit.description, artifact_path: edit.artifact_path })
    setSpecs(previous => new Map(previous).set(task_id, edit))
    record(task_id, operatorEntry('Specification revised', edit.description))
    return `Revised the specification of #${task_id}. ${showcaseNote}`
  }

  function saveMeta(task_id: number, lane: string, milestone: string): string {
    patch(task_id, { lane, milestone })
    return `Saved lane and milestone for #${task_id}. ${showcaseNote}`
  }

  return {
    apply, perform, reviseSpecification, saveMeta,
    entriesFor: (task_id: number, selection: string): readonly LedgerEntry[] => entries.get(task_id)?.[selection] ?? [],
    specFor: (task_id: number): SpecificationEdit | undefined => specs.get(task_id),
  }
}
