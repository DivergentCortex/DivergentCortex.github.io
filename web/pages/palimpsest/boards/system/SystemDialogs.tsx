import { useState, type ReactNode } from 'react'
import { Button } from '@/core/components/Button'
import { HelpButton } from '@/core/components/CardButtons'
import { Dialog, DialogBody } from '@/core/components/Dialog'
import { RecessedWell } from '@/core/components/RecessedWell'
import { displayLabel } from '@/core/format/labels'
import { FactStrip } from '@/core/layout/FactStrip'
import type { ServiceActionName } from '../../data/useServiceActions'
import { servedText } from './systemFace'

const ACTIONS: Record<ServiceActionName, { label: string; variant: 'secondary' | 'primary' | 'consequential' | 'destructive'; confirm?: string; title: string }> = {
  restart: { label: 'Restart', variant: 'consequential', confirm: 'Confirm restart', title: 'Restart. Click again to confirm.' },
  stop: { label: 'Stop', variant: 'destructive', confirm: 'Confirm stop', title: 'Stop. Click again to confirm.' },
  acknowledge: { label: 'Acknowledge', variant: 'secondary', title: 'Mark as seen; it stays open' },
  resolve: { label: 'Resolve', variant: 'primary', title: 'Close this alert' },
}

interface RecordDialogProps {
  title: string
  /** The served row, shown field by field. */
  record: object
  actions: readonly ServiceActionName[]
  onAction: (action: ServiceActionName) => void
  /** How the visitor marked an alert, shown beside the title. */
  mark?: 'new' | 'acknowledged' | 'resolved'
  /** The service's log; the Log button opens it. */
  log?: ReactNode
  onHelp: () => void
  onClose: () => void
}

/** The full served record of one service or alert, with its actions. */
export function RecordDialog({ title, record, actions, onAction, mark, log, onHelp, onClose }: RecordDialogProps) {
  const [armed, setArmed] = useState<ServiceActionName | null>(null)
  const [logOpen, setLogOpen] = useState(false)
  return (
    <Dialog
      open
      onClose={onClose}
      title={title}
      titleAccessory={<>
        {mark && <RecessedWell tone={mark === 'resolved' ? 'ok' : mark === 'acknowledged' ? 'violet' : 'sodium'}><span>{mark}</span></RecessedWell>}
        <HelpButton subject={title} onClick={onHelp} />
      </>}
      focusPanel
    >
      <DialogBody>
        <div className="cortex-row__actions">
          {log && (
            <Button variant="quiet" size="small" aria-expanded={logOpen} onClick={() => setLogOpen(open => !open)}>
              Log
            </Button>
          )}
          {actions.map(name => {
            const { label, variant, confirm, title: hint } = ACTIONS[name]
            return (
              <Button
                key={name}
                variant={variant}
                size="small"
                title={hint}
                onClick={() => {
                  if (confirm && armed !== name) {
                    setArmed(name)
                    return
                  }
                  setArmed(null)
                  onAction(name)
                }}
              >
                {armed === name && confirm ? confirm : label}
              </Button>
            )
          })}
        </div>
        {logOpen && log}
        <FactStrip size="roomy">
          {Object.entries(record).map(([field, value]) => (
            <RecessedWell key={field} tone="quiet" stacked>
              <span className="cortex-row__fact-key">{displayLabel({}, field)}</span>
              <span>{servedText(field, value)}</span>
            </RecessedWell>
          ))}
        </FactStrip>
      </DialogBody>
    </Dialog>
  )
}
