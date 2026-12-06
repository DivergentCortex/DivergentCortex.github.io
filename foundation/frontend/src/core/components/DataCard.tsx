import { StateValue, type ValueState } from './StateValue'
import type { ComponentProps, ReactNode } from 'react'
import { HelpButton, OpenButton } from './CardButtons'
import { RecessedWell } from './RecessedWell'
import { Card } from './Surface'
import './DataCard.css'

interface DataCardProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  heading?: ReactNode
  density?: 'compact'
  onInfo?: () => void
  /** Opens the card's detail. Leave it out for a card with no detail view, and no expand button shows. */
  onOpen?: () => void
  /** The destination name when the open action leads to another view. */
  openSubject?: string
  /** Lets a chart fill a card with a transparent surface and minimal insets. */
  chartSurface?: 'transparent'
  /** A served provider, agent or collector name: the title takes its identity colour and animated mark. */
  provider?: string | null
}

export function DataCard({ title, heading, density, provider, onInfo, onOpen, openSubject = title, chartSurface, children, 'aria-label': label, ...section }: DataCardProps) {
  return (
    <Card {...section} title={heading ?? title} provider={provider} aria-label={label ?? title} data-card-treatment="data" data-density={density} data-chart-surface={chartSurface}
      actions={onInfo || onOpen ? <>
        {onInfo && <HelpButton subject={title} onClick={onInfo} />}
        {onOpen && <OpenButton subject={openSubject} onClick={onOpen} />}
      </> : undefined}>
      {children}
    </Card>
  )
}

export function DataCardReading({ children, valueState }: { children: ReactNode; valueState?: ValueState }) {
  return <RecessedWell dataLabel="card-reading">{valueState ? <StateValue state={valueState}>{children}</StateValue> : children}</RecessedWell>
}
