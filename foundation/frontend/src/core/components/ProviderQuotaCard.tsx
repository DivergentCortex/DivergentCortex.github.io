import type { ReactNode } from 'react'
import { HelpButton, OpenButton } from './CardButtons'
import { Card } from './Surface'
import { StateValue, type ValueState } from './StateValue'
import './ProviderQuotaCard.css'

interface ProviderQuotaCardProps {
  className?: string
  /** The provider's name, the card's title. */
  title: string
  status: ReactNode
  onInfo: () => void
  onOpen?: () => void
  source: ReactNode
  bucket: ReactNode
  value: ReactNode
  unit: ReactNode
  meter: ReactNode
  reset: ReactNode
  /** The provider's identity colour, drawn along the card's top edge. */
  edgeColor: string
  /** The served state of the reading: the number takes its colour, and warning and critical pulse. */
  valueState?: ValueState
}

/** One provider's quota bucket on the shared Card: the reading, its meter and when it resets. */
export function ProviderQuotaCard({ className, title, status, onInfo, onOpen, source, bucket, value, unit, meter, reset, edgeColor, valueState }: ProviderQuotaCardProps) {
  return (
    <Card className={['cortex-provider-quota', className].filter(Boolean).join(' ')} title={title} provider={title} aria-label={title} accent={edgeColor}
      actions={<>{status}<HelpButton subject={title} onClick={onInfo} />{onOpen && <OpenButton subject={title} onClick={onOpen} />}</>}>
      <span className="cortex-provider-quota__source">{source}</span>
      <span className="cortex-provider-quota__metric">
        <span className="cortex-provider-quota__bucket">{bucket}</span>
        <span className="cortex-provider-quota__reading"><span className="cortex-provider-quota__value"><StateValue state={valueState}>{value}</StateValue></span><span className="cortex-provider-quota__unit">{unit}</span></span>
      </span>
      {meter}
      <span className="cortex-provider-quota__reset">{reset}</span>
    </Card>
  )
}
