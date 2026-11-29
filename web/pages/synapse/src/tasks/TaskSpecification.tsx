import { useState } from 'react'
import { FactStrip } from '@/core/layout/FactStrip'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { Input, Textarea } from '../../../../../foundation/frontend/src/core/components/FormControls'
import type { SpecificationEdit } from './useShowcaseTasks'

interface TaskSpecificationProps {
  revision: string
  specification: SpecificationEdit
  onRevise: (edit: SpecificationEdit) => void
}

/** Change kinds the mockup offers when a specification is revised. */
const changeKinds = ['scope change', 'bug fix', 'feature', 'refactor', 'docs']
const notRecorded = 'not recorded'

function SpecificationFact({ label, value }: { label: string; value: string | null }) {
  return <div className="cortex-task-board__fact"><span className="cortex-task-view__fact-label">{label}</span><span className="cortex-task-view__fact-value" data-missing={value ? undefined : ''}>{value ?? notRecorded}</span></div>
}

function EditField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="cortex-task-view__edit-field">{label}{children}</label>
}

/** The specification text and its artifact, change kind and test evidence; revising it is a showcase action. */
export function TaskSpecification({ revision, specification, onRevise }: TaskSpecificationProps) {
  const [draft, setDraft] = useState<SpecificationEdit | null>(null)
  const kinds = specification.change_kind && !changeKinds.includes(specification.change_kind) ? [specification.change_kind, ...changeKinds] : changeKinds
  const edit = (field: keyof SpecificationEdit) => (value: string) => setDraft(previous => previous && { ...previous, [field]: value })
  return <section aria-label="Specification" className="cortex-task-board__panel">
    <div className="cortex-task-view__section-bar">
      <span className="cortex-task-view__section-label">Specification · {revision}</span>
      <span className="cortex-task-view__spacer" />
      {!draft && <Button variant="quiet" size="small" onClick={() => setDraft(specification)} title={`Edit the specification. Saving records a showcase revision; ${revision} stays in the ledger unchanged.`}>Revise specification</Button>}
    </div>
    {!draft && <>
      <p className="cortex-task-view__prose">{specification.description ?? 'Not reported'}</p>
      <FactStrip size="wide">
        <SpecificationFact label="artifact" value={specification.artifact_path || null} />
        <SpecificationFact label="change kind" value={specification.change_kind || null} />
        <SpecificationFact label="test evidence" value={specification.test_evidence || null} />
      </FactStrip>
    </>}
    {draft && <>
      <EditField label="title"><Input compact value={draft.title} onChange={event => edit('title')(event.target.value)} /></EditField>
      <EditField label="description and acceptance criteria"><Textarea inline compact rows={7} value={draft.description} onChange={event => edit('description')(event.target.value)} /></EditField>
      <div className="cortex-task-view__edit-grid">
        <EditField label="artifact path"><Input compact value={draft.artifact_path} onChange={event => edit('artifact_path')(event.target.value)} /></EditField>
        <EditField label="change kind"><select className="cortex-select" data-compact="true" value={draft.change_kind} onChange={event => edit('change_kind')(event.target.value)}>{kinds.map(kind => <option key={kind} value={kind}>{kind}</option>)}</select></EditField>
        <EditField label="test evidence"><Input compact value={draft.test_evidence} onChange={event => edit('test_evidence')(event.target.value)} /></EditField>
      </div>
      <div className="cortex-task-view__edit-actions">
        <span className="cortex-task-view__section-note">{revision} stays in the ledger unchanged.</span>
        <span className="cortex-task-view__spacer" />
        <Button variant="quiet" size="small" onClick={() => setDraft(null)}>Cancel</Button>
        <Button variant="primary" size="small" onClick={() => { if (draft.title.trim()) { onRevise({ ...draft, title: draft.title.trim() }); setDraft(null) } }}>Save showcase revision</Button>
      </div>
    </>}
  </section>
}
