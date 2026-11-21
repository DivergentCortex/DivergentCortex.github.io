import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import '../styles/tasks.css'
import type { RosterAgent } from './types'
import { statusText, taskLabels } from './taskPresentation'
import type { TaskActionInput, TaskActionMode } from './useShowcaseTasks'

const dialogTitles: Record<TaskActionMode, string> = { reconcile: 'Status', reassign: 'Reassign', release: 'Release claim', remove: 'Remove' }
const modeNotes: Record<TaskActionMode, string> = { reconcile: taskLabels.status_note, reassign: taskLabels.reassign_note, release: taskLabels.release_note, remove: taskLabels.remove_note }
const focusable = 'button:not([disabled]), select:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex="0"]'

interface TaskActionDialogProps {
  mode: TaskActionMode
  ids: readonly number[]
  selectionLine: string
  assignees: readonly RosterAgent[]
  onApply: (input: TaskActionInput) => void
  onClose: () => void
}

/** The mockup's status, reassign, release and remove dialog; its result is a showcase action. */
export function TaskActionDialog({ mode, ids, selectionLine, assignees, onApply, onClose }: TaskActionDialogProps) {
  const [reason, setReason] = useState('')
  const [status, setStatus] = useState(taskLabels.status_options[0].id)
  const [owner_id, setOwnerId] = useState('')
  const [armed, setArmed] = useState(false)
  const [note, setNote] = useState('')
  const dialog = useRef<HTMLDivElement>(null)
  const reasonField = useRef<HTMLTextAreaElement>(null)
  const idLabel = ids.map(id => `#${id}`).join(', ')
  const subject = ids.length === 1 ? `#${ids[0]}` : String(ids.length)

  useEffect(() => {
    const opener = document.activeElement
    dialog.current?.focus()
    return () => { if (opener instanceof HTMLElement && opener.isConnected) opener.focus() }
  }, [])

  function apply() {
    const trimmed = reason.trim()
    if (!trimmed) { setNote(taskLabels.reason_required); reasonField.current?.focus(); return }
    if (mode === 'remove' && !armed) { setArmed(true); setNote(`Removes ${idLabel} permanently, with their history. Click again to remove.`); return }
    if (mode === 'reassign' && !owner_id) { setNote(taskLabels.choose_owner); return }
    onApply({ mode, ids, reason: trimmed, status, owner_id })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose(); return }
    if (event.key !== 'Tab') return
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>(focusable)]
    const first = items[0]
    const last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }

  const isError = note === taskLabels.reason_required || note === taskLabels.choose_owner
  const noteTone = armed ? 'var(--cortex-status-critical-bright)' : isError ? 'var(--cortex-status-warning)' : 'var(--cortex-steel)'
  const sendLabel = { reconcile: `Set ${subject} to ${statusText(status)}`, reassign: `Reassign ${subject}`, release: `Release ${subject}`, remove: armed ? `Confirm remove ${subject}` : `Remove ${subject}` }[mode]

  return <div className="cortex-dialog-overlay cortex-task-action__overlay" onClick={onClose}>
    <div ref={dialog} className="cortex-dialog cortex-task-action__dialog" role="dialog" aria-modal="true" aria-labelledby="task-action-title" tabIndex={-1} onClick={event => event.stopPropagation()} onKeyDown={onKeyDown}>
      <div className="cortex-dialog-heading cortex-task-action__heading">
        <div><span className="cortex-task-action__eyebrow">{taskLabels.action_impact}</span><h2 id="task-action-title">{dialogTitles[mode]}</h2></div>
        <Button variant="quiet" size="small" onClick={onClose} aria-label={taskLabels.action_close}>×</Button>
      </div>
      <div className="cortex-task-action__context"><span className="cortex-task-action__context-mark" aria-hidden="true">◆</span><span>{selectionLine}</span><span className="cortex-task-action__scope">{taskLabels.action_scope}</span></div>
      {mode === 'reassign' && <select className="cortex-select" data-compact="true" value={owner_id} onChange={event => { setOwnerId(event.target.value); setNote('') }} aria-label="Reassign to">
        <option value="">reassign to...</option>
        {assignees.map(agent => <option key={agent.agent_id} value={agent.agent_id}>{agent.agent_id} · {agent.role ?? 'role not reported'} · {agent.status ?? 'status not reported'}</option>)}
      </select>}
      {mode === 'reconcile' && <div className="cortex-task-action__choices">
        <span className="cortex-field-label">{taskLabels.action_choose_status}</span>
        <div className="cortex-choice-tiles cortex-task-action__choice-grid" role="group" aria-label={taskLabels.action_choose_status}>
          {taskLabels.status_options.map(option => <button key={option.id} type="button" className="cortex-choice-tile cortex-task-action__choice" data-status={option.id} aria-pressed={status === option.id} style={{ '--choice-tone': 'var(--status-tone)' } as CSSProperties} onClick={() => { setStatus(option.id); setNote('') }}>
            <span className="cortex-task-action__choice-icon" aria-hidden="true">{option.icon}</span><span className="cortex-choice-tile__name">{option.label}</span><span className="cortex-choice-tile__meta">{option.description}</span>
          </button>)}
        </div>
      </div>}
      <label className="cortex-task-action__field"><span className="cortex-field-label">{taskLabels.action_reason}</span>
        <span className="cortex-composer cortex-task-action__well" data-compact="true"><textarea ref={reasonField} className="cortex-textarea" data-slot="textarea" rows={3} value={reason} aria-required="true" placeholder={taskLabels.action_reason_hint}
          onChange={event => { setReason(event.target.value); setArmed(false); setNote('') }}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); apply() } }} /></span></label>
      <p className="cortex-task-action__note" role="status" data-attention={isError} style={{ '--task-note-tone': noteTone } as CSSProperties}><span className="cortex-task-action__note-mark" aria-hidden="true">◆</span>{note || modeNotes[mode]}</p>
      <div className="cortex-task-action__buttons">
        <Button variant="quiet" size="small" onClick={onClose}>{taskLabels.action_cancel}</Button>
        <Button variant={mode === 'remove' ? 'consequential' : 'primary'} size="small" onClick={apply}>{sendLabel}</Button>
      </div>
    </div>
  </div>
}
