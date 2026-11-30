import type { ReactNode } from 'react'
import { Button, type ButtonProps } from './Button'
import { RadioGroup } from './FormControls'
import { RecessedWell } from './RecessedWell'
import './Composer.css'

export interface ComposerMode {
  id: string
  label: string
  /** The mode sends to the listed targets and cannot send without one. */
  needsTargets: boolean
  sendLabel: string
  /** The send button's variant; 'consequential' for a mode whose effect cannot be taken back. */
  sendVariant?: ButtonProps['variant']
}

interface ComposerProps {
  modes: readonly ComposerMode[]
  mode: string
  onMode: (id: string) => void
  /** Shown as pills after "to". `color` is an identity colour for the label. */
  targets: ReadonlyArray<{ label: string; color?: string }>
  /** Shown in place of the pills when the mode needs targets and none are chosen. */
  emptyTargetsText: string
  /** The current mode's inputs: Foundation Input, Select or Textarea. */
  children: ReactNode
  onSend: () => void
  canSend: boolean
  /** Why sending is unavailable, shown as the send button's tooltip. */
  blockedReason?: string
  /** Accessible name of the mode switch. */
  modeLabel?: string
}

/** A mode switch, the targets the message goes to, the mode's inputs and one send button. */
export function Composer({ modes, mode, onMode, targets, emptyTargetsText, children, onSend, canSend, blockedReason, modeLabel = 'Send as' }: ComposerProps) {
  const current = modes.find((candidate) => candidate.id === mode)
  const missingTargets = current?.needsTargets === true && targets.length === 0
  return (
    <div className="cortex-command">
      <div className="cortex-command__route">
        <RadioGroup segmented label={modeLabel} value={mode} onValueChange={onMode}
          options={modes.map((candidate) => ({ value: candidate.id, label: candidate.label }))} />
        <span className="cortex-command__to">to</span>
        <div className="cortex-command__targets">
          {missingTargets
            ? <RecessedWell className="cortex-command__target">{emptyTargetsText}</RecessedWell>
            : targets.map((target) => <RecessedWell key={target.label} tone="violet" className="cortex-command__target" style={{ color: target.color }}>{target.label}</RecessedWell>)}
        </div>
      </div>
      <div className="cortex-command__entry">
        <div className="cortex-command__inputs">{children}</div>
        <Button size="small" variant={current?.sendVariant} disabled={!canSend} title={canSend ? undefined : blockedReason} onClick={onSend}>{current?.sendLabel ?? 'Send'}</Button>
      </div>
    </div>
  )
}
