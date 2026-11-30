import type { ReactNode } from 'react'
import { HelpButton, OpenButton } from './CardButtons'
import { Card } from './Surface'
import { StateValue, type ValueState } from './StateValue'
import { StateMark } from './StateMark'
import './ProviderQuotaCard.css'

interface ProviderQuotaCardProps {
  className?: string
  /** The provider's name, the card's title. */
  title: string
  /** The served state's own word (open, capped, stale), shown as the state icon's tooltip. */
  statusLabel: string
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
  /** The served state of the reading: it picks the card's glow, the header's state icon and the number's colour; warning and critical pulse. */
  valueState?: ValueState
  /** Another of the provider's buckets in a served state the face should not hide (capped, for one), under the reset line. The primary bucket stays the reading. */
  secondary?: ReactNode
}

/** One provider's quota bucket on the shared Card: the reading, its meter and when it resets. */
export function ProviderQuotaCard({ className, title, statusLabel, onInfo, onOpen, source, bucket, value, unit, meter, reset, edgeColor, valueState, secondary }: ProviderQuotaCardProps) {
  return (
    <Card className={['cortex-provider-quota', className].filter(Boolean).join(' ')} title={title} provider={title} aria-label={title} accent={edgeColor} valueState={valueState}
      actions={<><StateMark state={valueState} label={statusLabel} /><HelpButton subject={title} onClick={onInfo} />{onOpen && <OpenButton subject={title} onClick={onOpen} />}</>}>
      <span className="cortex-provider-quota__source">{source}</span>
      <span className="cortex-provider-quota__metric">
        <span className="cortex-provider-quota__bucket">{bucket}</span>
        <span className="cortex-provider-quota__reading"><span className="cortex-provider-quota__value"><StateValue state={valueState}>{value}</StateValue></span><span className="cortex-provider-quota__unit">{unit}</span></span>
      </span>
      {meter}
      <span className="cortex-provider-quota__reset">{reset}</span>
      {secondary && <span className="cortex-provider-quota__secondary">{secondary}</span>}
    </Card>
  )
}
