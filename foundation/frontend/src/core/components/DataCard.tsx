import { StateValue, type ValueState } from './StateValue'
import type { ComponentProps, ReactNode } from 'react'
import { HelpButton, OpenButton } from './CardButtons'
import { RecessedWell } from './RecessedWell'
import { Card } from './Surface'
import './DataCard.css'

interface DataCardProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  onInfo: () => void
  /** Opens the card's detail. Leave it out for a card with no detail view, and no expand button shows. */
  onOpen?: () => void
  /** A served provider, agent or collector name: the title takes its identity colour and animated mark. */
  provider?: string | null
}

export function DataCard({ title, provider, onInfo, onOpen, children, 'aria-label': label, ...section }: DataCardProps) {
  return (
    <Card {...section} title={title} provider={provider} aria-label={label ?? title} data-card-treatment="data" actions={<>
      <HelpButton subject={title} onClick={onInfo} />
      {onOpen && <OpenButton subject={title} onClick={onOpen} />}
    </>}>
      {children}
    </Card>
  )
}

export function DataCardReading({ children, valueState }: { children: ReactNode; valueState?: ValueState }) {
  return <RecessedWell dataLabel="card-reading">{valueState ? <StateValue state={valueState}>{children}</StateValue> : children}</RecessedWell>
}
