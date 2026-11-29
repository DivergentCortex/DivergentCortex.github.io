import { StatusIcon, type StatusKey } from './icons/VisageIcons'
import { Tooltip } from './Tooltip'
import type { ValueState } from './RecessedWell'
import './StateMark.css'

const STATE_ICONS: Record<ValueState, StatusKey> = {
  info: 'idle',
  ready: 'completed',
  good: 'working',
  warning: 'attention',
  critical: 'blocked',
  missing: 'offline',
}

/** A served state as one animated icon, the same size as the card's header buttons; the state's own word is its tooltip and label. */
export function StateMark({ state, label }: { state?: ValueState | null; label: string }) {
  return (
    <Tooltip text={label}>
      <span className="cortex-state-mark" role="img" aria-label={label} data-value-state={state ?? undefined} tabIndex={0}>
        <StatusIcon status={STATE_ICONS[state ?? 'info']} size={20} />
      </span>
    </Tooltip>
  )
}
