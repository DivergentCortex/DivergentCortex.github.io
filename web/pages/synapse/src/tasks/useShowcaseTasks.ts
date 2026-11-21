import { useState } from 'react'
import type { LedgerEntry, TaskRow } from './types'
import { statusText } from './taskPresentation'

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

function operatorEntry(title: string, summary: string): LedgerEntry {
  return { type: 'B', label: 'B', created_at: showcaseActionTime, author_id: 'you', title: `Operator · ${title}`, summary }
}

/** The local result of the mockup's task actions: overrides laid over the captured records. */
export function useShowcaseTasks() {
  const [overrides, setOverrides] = useState<ReadonlyMap<number, TaskOverride>>(() => new Map())
  const [entries, setEntries] = useState<ReadonlyMap<number, readonly LedgerEntry[]>>(() => new Map())
  const [specs, setSpecs] = useState<ReadonlyMap<number, SpecificationEdit>>(() => new Map())

  function patch(task_id: number, change: TaskOverride) {
    setOverrides(previous => new Map(previous).set(task_id, { ...previous.get(task_id), ...change }))
  }
  function record(task_id: number, entry: LedgerEntry) {
    setEntries(previous => new Map(previous).set(task_id, [...(previous.get(task_id) ?? []), entry]))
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
      else if (input.mode === 'reassign') {
        patch(id, { owner_id: input.owner_id, status: task.status === 'open' ? 'claimed' : task.status })
        record(id, operatorEntry(`owner ${task.owner_id ?? 'unassigned'} → ${input.owner_id}`, input.reason))
      } else {
        const next = input.mode === 'release' ? 'open' : input.status
        patch(id, input.mode === 'release' ? { status: next, owner_id: null } : { status: next })
        record(id, operatorEntry(`${statusText(task.status)} → ${statusText(next)}`, input.reason))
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
    entriesFor: (task_id: number): readonly LedgerEntry[] => entries.get(task_id) ?? [],
    specFor: (task_id: number): SpecificationEdit | undefined => specs.get(task_id),
  }
}
