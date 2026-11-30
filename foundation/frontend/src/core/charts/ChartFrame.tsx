import type { CSSProperties, ReactNode } from 'react'
import './ChartFrame.css'

/** The space a chart keeps while its served data has not arrived, so the card does not jump when it does. */
export function ChartPlaceholder({ height }: { height: string }) {
  return <div className="cortex-chart-placeholder" aria-hidden="true" style={{ '--chart-placeholder-height': height } as CSSProperties} />
}

/** A chart drawn as a thumbnail inside a card that opens it: the card takes the pointer, the chart only shows. */
export function ChartThumbnail({ children }: { children: ReactNode }) {
  return <div className="cortex-chart-thumbnail">{children}</div>
}
