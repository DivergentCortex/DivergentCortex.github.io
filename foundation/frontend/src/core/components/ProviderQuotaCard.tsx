import type { CSSProperties, ReactNode } from 'react'
import './ProviderQuotaCard.css'

interface ProviderQuotaCardProps {
  className?: string
  identity: ReactNode
  status: ReactNode
  actions: ReactNode
  source: ReactNode
  bucket: ReactNode
  value: ReactNode
  unit: ReactNode
  meter: ReactNode
  reset: ReactNode
  footer: ReactNode
  edgeColor: string
  readingColor: string
}

export function ProviderQuotaCard({ className, identity, status, actions, source, bucket, value, unit, meter, reset, footer, edgeColor, readingColor }: ProviderQuotaCardProps) {
  return <div className={['cortex-panel', 'cortex-provider-quota', className].filter(Boolean).join(' ')}
    style={{ '--provider-edge': edgeColor, '--provider-reading': readingColor } as CSSProperties}>
    <span className="cortex-provider-quota__head">
      <span className="cortex-provider-quota__identity">{identity}</span>{status}{actions}
    </span>
    <span className="cortex-provider-quota__source">{source}</span>
    <span className="cortex-provider-quota__body">
      <span className="cortex-provider-quota__metric">
        <span className="cortex-provider-quota__bucket">{bucket}</span>
        <span className="cortex-provider-quota__reading"><span className="cortex-provider-quota__value">{value}</span><span className="cortex-provider-quota__unit">{unit}</span></span>
      </span>
      {meter}{reset}
    </span>
    <span className="cortex-provider-quota__footer">{footer}</span>
  </div>
}
