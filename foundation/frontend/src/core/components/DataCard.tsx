import type { ComponentProps, ReactNode } from 'react'
import { CircleHelp, Maximize2 } from 'lucide-react'
import { Button } from './Button'
import { RecessedWell } from './RecessedWell'
import { Card } from './Surface'
import { Tooltip } from './Tooltip'
import './DataCard.css'

interface DataCardProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  onInfo: () => void
  /** Opens the card's detail. Leave it out for a card with no detail view, and no expand button shows. */
  onOpen?: () => void
}

export function DataCard({ title, onInfo, onOpen, children, 'aria-label': label, ...section }: DataCardProps) {
  return (
    <Card {...section} title={title} aria-label={label ?? title} data-card-treatment="data" actions={<>
      <Tooltip text={`About ${title}`}>
        <Button compact iconOnly variant="quiet" aria-label={`About ${title}`} onClick={onInfo}>
          <CircleHelp aria-hidden="true" />
        </Button>
      </Tooltip>
      {onOpen && (
        <Tooltip text={`Open ${title}`}>
          <Button compact iconOnly variant="quiet" aria-label={`Open ${title}`} onClick={onOpen}>
            <Maximize2 aria-hidden="true" />
          </Button>
        </Tooltip>
      )}
    </>}>
      {children}
    </Card>
  )
}

export function DataCardReading({ children }: { children: ReactNode }) {
  return <RecessedWell dataLabel="card-reading">{children}</RecessedWell>
}
