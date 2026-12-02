import type { ComponentProps, ReactNode } from 'react'
import { useBalancedColumns } from './balancedColumns'
import './BalancedCardGrid.css'

interface BalancedCardGridItemProps extends ComponentProps<'div'> {
  size?: 'normal' | 'wide' | 'compact'
}

export function BalancedCardGridItem({ size = 'normal', ...props }: BalancedCardGridItemProps) {
  return <div {...props} data-size={size} />
}

export function BalancedCardGrid({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  const { frame, grid, probe } = useBalancedColumns([children])

  return <div ref={frame} className="cortex-balanced-card-frame" data-compact={compact || undefined}>
    <div ref={probe} className="cortex-balanced-card-probe" aria-hidden="true" />
    <div ref={grid} className="cortex-balanced-card-grid">{children}</div>
  </div>
}
