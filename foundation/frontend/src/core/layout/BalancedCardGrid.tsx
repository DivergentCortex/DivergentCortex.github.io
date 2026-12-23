import { Children, Fragment, isValidElement, useId, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { buildBalancedPreStyle, useBalancedColumns } from './balancedColumns'
import './BalancedCardGrid.css'

const CAP_RANGE = [2, 3, 4, 5, 6, 7, 8] as const

interface BalancedCardGridItemProps extends ComponentProps<'div'> {
  size?: 'normal' | 'wide' | 'compact' | 'dense'
}

export function BalancedCardGridItem({ size = 'normal', ...props }: BalancedCardGridItemProps) {
  return <div {...props} data-size={size} />
}

function collectSizes(node: ReactNode, out: string[]): void {
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) return
    if (child.type === Fragment) {
      collectSizes((child.props as { children?: ReactNode }).children, out)
      return
    }
    const size = (child.props as { size?: string }).size
    out.push(typeof size === 'string' ? size : 'normal')
  })
}

export function BalancedCardGrid({ children, flow = 'grid' }: { children: ReactNode; flow?: 'grid' | 'column' }) {
  const { frame, grid, probe } = useBalancedColumns([children, flow])
  const gridId = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const sizes: string[] = []
  if (flow !== 'column') collectSizes(children, sizes)
  const weights = sizes.map((size) => (size === 'wide' ? 2 : 1))
  const { capVars, spanCss } = flow === 'column'
    ? { capVars: undefined, spanCss: '' }
    : buildBalancedPreStyle(weights, CAP_RANGE, 'cortex-balanced-card-grid', gridId)

  return <div ref={frame} className="cortex-balanced-card-frame" data-balanced-id={gridId}>
    {spanCss && <style>{spanCss}</style>}
    <div ref={probe} className="cortex-balanced-card-probe" aria-hidden="true" />
    <div ref={grid} className="cortex-balanced-card-grid" data-flow={flow === 'column' ? 'column' : undefined} style={capVars as CSSProperties | undefined}>{children}</div>
  </div>
}
