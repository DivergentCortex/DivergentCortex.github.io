import type { ReactNode } from 'react'
import { Button } from './Button'
import { Well } from './Surface'
import './BatchActionBar.css'

export interface BatchAction {
  id: string
  /** Includes its count, e.g. "unsent · 7". */
  label: string
  /** 0 disables the action. */
  count: number
  /** What the action does, shown as its tooltip. */
  title: string
  tone?: 'quiet' | 'attention' | 'critical'
  /** Waiting for the confirming second click. */
  armed?: boolean
  /** Shown while armed, e.g. "confirm reset?". */
  armedLabel?: string
  onRun: () => void
}

interface BatchActionBarProps {
  'aria-label': string
  primary: BatchAction
  /** The left group. */
  actions: readonly BatchAction[]
  /** A small composite control between the groups, e.g. "last [N] [scope] copy". */
  picker?: ReactNode
  /** The right group: state changes that copy nothing. */
  housekeeping: readonly BatchAction[]
  legend?: ReactNode
  /** The result of the last action. */
  note?: ReactNode
}

function Action({ action }: { action: BatchAction }) {
  const armed = action.armed === true
  const unavailable = action.count === 0
  const variant = armed || action.tone === 'critical' ? 'destructive' : action.tone === 'attention' ? 'consequential' : 'quiet'
  return (
    <Button variant={variant} size="small" title={action.title} aria-disabled={unavailable || undefined}
      onClick={unavailable ? undefined : action.onRun}>
      {armed ? action.armedLabel ?? action.label : action.label}
    </Button>
  )
}

/** One primary action and its quieter siblings for acting on many rows at once, each carrying its own count. */
export function BatchActionBar({ 'aria-label': label, primary, actions, picker, housekeeping, legend, note }: BatchActionBarProps) {
  return (
    <Well role="group" aria-label={label} className="cortex-batch">
      <div className="cortex-batch__row">
        <Button size="small" title={primary.title} disabled={primary.count === 0} onClick={primary.onRun}>{primary.label}</Button>
        {actions.map((action) => <Action key={action.id} action={action} />)}
        {picker && <span className="cortex-batch__picker">{picker}</span>}
        <span className="cortex-batch__group">
          {housekeeping.map((action) => <Action key={action.id} action={action} />)}
        </span>
      </div>
      {(legend || note) && (
        <div className="cortex-batch__foot">
          {legend}
          <span className="cortex-batch__note" role="status">{note}</span>
        </div>
      )}
    </Well>
  )
}
