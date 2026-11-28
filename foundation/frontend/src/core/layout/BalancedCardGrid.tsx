import type { ReactNode } from 'react'
import './BalancedCardGrid.css'

export function BalancedCardGrid({ children }: { children: ReactNode }) {
  return <div className="cortex-balanced-card-frame"><div className="cortex-balanced-card-grid">{children}</div></div>
}
