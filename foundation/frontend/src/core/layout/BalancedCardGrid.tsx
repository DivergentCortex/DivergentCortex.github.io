import { Children, Fragment, isValidElement, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { columnsForWeights, useBalancedColumns } from './balancedColumns'
import './BalancedCardGrid.css'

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

export function BalancedCardGrid({ children }: { children: ReactNode }) {
  const { frame, grid, probe } = useBalancedColumns([children])
  const sizes: string[] = []
  collectSizes(children, sizes)
  const weights = sizes.map((size) => (size === 'wide' ? 2 : 1))
  const preStyle = {
    '--balanced-cap-2': String(columnsForWeights(weights, 2)),
    '--balanced-cap-3': String(columnsForWeights(weights, 3)),
    '--balanced-cap-4': String(columnsForWeights(weights, 4)),
    '--balanced-cap-5': String(columnsForWeights(weights, 5)),
    '--balanced-cap-6': String(columnsForWeights(weights, 6)),
    '--balanced-cap-7': String(columnsForWeights(weights, 7)),
    '--balanced-cap-8': String(columnsForWeights(weights, 8)),
  } as CSSProperties

  return <div ref={frame} className="cortex-balanced-card-frame">
    <div ref={probe} className="cortex-balanced-card-probe" aria-hidden="true" />
    <div ref={grid} className="cortex-balanced-card-grid" style={preStyle}>{children}</div>
  </div>
}
