import type { ReactNode } from 'react'
import { Button } from './Button'
import { Card } from './Surface'
import { StateMark } from './StateMark'
import { StateValue } from './StateValue'
import type { ValueState } from './RecessedWell'
import './VerdictCard.css'

const ANSWER_BY_STATE: Record<ValueState, string> = {
  info: 'Fine',
  ready: 'Fine',
  good: 'Fine',
  warning: 'Needs you',
  critical: 'Needs you',
  missing: 'Not reported',
}

export interface VerdictCardProps {
  /** The question this card answers, such as a finding or pipeline stage group. */
  title: string
  /** The served state of the answer. Its Foundation treatment colours the card, state mark and figure. */
  state?: ValueState | null
  /** The served answer word, when the provider sends one; otherwise the state's standard word. */
  answer?: string | null
  /** The primary served count or measure, already formatted for display. */
  value?: ReactNode
  /** Names what the primary value counts. */
  valueLabel?: ReactNode
  /** Makes the primary value an action to the list or surface behind it (uses approved Foundation Button). */
  onValueAction?: () => void
  valueActionLabel?: string
  /** One supporting line under the answer. */
  summary?: ReactNode
  /** Help and other header controls. */
  actions?: ReactNode
  /** Supporting figures and rows. */
  children?: ReactNode
  headingLevel?: 2 | 3
}

/** A contained card that leads with the served state and answer, then its primary count and supporting detail. */
export function VerdictCard({
  title,
  state,
  answer,
  value,
  valueLabel,
  onValueAction,
  valueActionLabel,
  summary,
  actions,
  children,
  headingLevel = 3,
}: VerdictCardProps) {
  const settled = state ?? 'missing'
  const measure = value !== undefined && value !== null && (
    <StateValue state={settled}>
      <span className="verdict-card__value">{value}</span>
    </StateValue>
  )
  return <Card title={title} headingLevel={headingLevel} valueState={settled} actions={actions} className="verdict-card">
    <div className="verdict-card__answer">
      <StateValue state={settled}>
        <StateMark state={settled} />
        <span className="verdict-card__answer-word">{answer ?? ANSWER_BY_STATE[settled]}</span>
      </StateValue>
    </div>
    {value !== undefined && value !== null && <div className="verdict-card__measure">
      {onValueAction
        ? <Button compact variant="quiet" className="verdict-card__value-action" onClick={onValueAction} aria-label={valueActionLabel}>
            <StateValue state={settled}><span className="verdict-card__value">{value}</span></StateValue>
            {valueLabel && <span className="verdict-card__value-label">{valueLabel}</span>}
          </Button>
        : <>{measure}{valueLabel && <span className="verdict-card__value-label">{valueLabel}</span>}</>}
    </div>}
    {summary && <p className="verdict-card__summary">{summary}</p>}
    {children}
  </Card>
}
