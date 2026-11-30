import { Loader } from '../loading/Loader'
import { RecessedWell, type WellTone } from './RecessedWell'
import './StatusCard.css'

export type StatusCardState = 'ok' | 'warning' | 'critical' | 'idle'

/** Prop names are the SQL column names of the status card view (Rule 0). */
export interface StatusCardProps {
  status_card_label: string
  status_card_value: string
  status_card_state: StatusCardState
  status_card_detail: string
}

/** The well tone for each served card state; idle reads quiet. */
const STATE_TONE: Record<StatusCardState, WellTone> = { ok: 'ok', warning: 'warning', critical: 'critical', idle: 'quiet' }

export function StatusCard({
  status_card_label,
  status_card_value,
  status_card_state,
  status_card_detail,
}: StatusCardProps) {
  return (
    <article className={`status-card status-card--${status_card_state}`}>
      <div className="status-card__head">
        <span className="status-card__label">{status_card_label}</span>
        <RecessedWell tone={STATE_TONE[status_card_state]} className="status-card__state">{status_card_state}</RecessedWell>
      </div>
      <span className="status-card__value">{status_card_value}</span>
      <p className="status-card__detail">{status_card_detail}</p>
    </article>
  )
}

export function StatusCardSkeleton() {
  return <div className="status-card status-card--loading"><Loader variant="skeleton" label="Loading status card" /></div>
}
