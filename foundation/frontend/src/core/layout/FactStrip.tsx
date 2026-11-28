import type { ComponentProps } from 'react'
import './FactStrip.css'

type FactStripProps = ComponentProps<'div'> & { size?: 'compact' | 'wide' | 'roomy' }

export function FactStrip({ size = 'compact', children, ...props }: FactStripProps) {
  return <div {...props} className="cortex-fact-strip" data-size={size}>{children}</div>
}
