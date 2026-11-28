import type { ComponentProps } from 'react'
import { useBalancedColumns } from './balancedColumns'
import './FactStrip.css'

type FactStripProps = ComponentProps<'div'> & { size?: 'compact' | 'wide' | 'roomy' }

/**
 * A row of small fact or field tiles. The track size sets how small a tile may get;
 * the shared balancing chooses the column count, so the last row is never a lone tile
 * when another count avoids it. Children are the tiles themselves, in reading order.
 */
export function FactStrip({ size = 'compact', children, className, ...props }: FactStripProps) {
  const { frame, grid, probe } = useBalancedColumns([children, size])
  return <div ref={frame} className="cortex-fact-strip-frame" data-size={size}>
    <div ref={probe} className="cortex-fact-strip-probe" aria-hidden="true" />
    <div {...props} ref={grid} className={className ? `cortex-fact-strip ${className}` : 'cortex-fact-strip'} data-size={size}>{children}</div>
  </div>
}
