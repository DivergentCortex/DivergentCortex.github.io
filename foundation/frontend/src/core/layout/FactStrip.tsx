import { Children, Fragment, isValidElement, useId, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { buildBalancedPreStyle, useBalancedColumns } from './balancedColumns'
import './FactStrip.css'

const CAP_RANGE = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const

type FactStripProps = ComponentProps<'div'> & { size?: 'compact' | 'wide' | 'roomy' }

function countItems(node: ReactNode): number {
  let count = 0
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      count += countItems((child.props as { children?: ReactNode }).children)
      return
    }
    count += 1
  })
  return count
}

/**
 * A row of small fact or field tiles. The track size sets how small a tile may get;
 * the shared balancing chooses the column count, so the last row is never a lone tile
 * when another count avoids it. Children are the tiles themselves, in reading order.
 */
export function FactStrip({ size = 'compact', children, className, style, ...props }: FactStripProps) {
  const { frame, grid, probe } = useBalancedColumns([children, size])
  const stripId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const weights = Array.from({ length: countItems(children) }, () => 1)
  const { capVars, spanCss } = buildBalancedPreStyle(weights, CAP_RANGE, 'cortex-fact-strip', stripId)

  return <div ref={frame} className="cortex-fact-strip-frame" data-size={size} data-balanced-id={stripId}>
    {spanCss && <style>{spanCss}</style>}
    <div ref={probe} className="cortex-fact-strip-probe" aria-hidden="true" />
    <div {...props} ref={grid} className={className ? `cortex-fact-strip ${className}` : 'cortex-fact-strip'} data-size={size} style={{ ...capVars as CSSProperties, ...style }}>{children}</div>
  </div>
}
