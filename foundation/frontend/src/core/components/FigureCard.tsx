import type { ReactNode } from 'react'
import type { SurfaceTone } from './DataSurfaces'
import type { ValueState } from './StateValue'
import './DataSurfaces.css'
import './FigureCard.css'

export interface FigureCardProps {
  label: string
  /** The served figure, already formatted for display. */
  value: ReactNode
  /** Names what the figure counts; `hero` makes it the first thing the eye lands on. */
  detail?: ReactNode
  tone?: SurfaceTone
  /** The served state of the figure: ready or good marks green, warning amber with gentle motion, critical red. */
  valueState?: ValueState | null
  hero?: boolean
}

/** One headline figure on its own contained panel: a mono label, the figure in the display face, a quiet detail line. */
export function FigureCard({ label, value, detail, tone = 'frost', valueState, hero = false }: FigureCardProps) {
  return (
    <article className={`figure-card cortex-tone--${tone}${hero ? ' figure-card--hero' : ''}`} data-value-state={valueState ?? undefined}>
      <span className="figure-card__label">{label}</span>
      <span className="figure-card__value">{value}</span>
      {detail && <span className="figure-card__detail">{detail}</span>}
    </article>
  )
}

/** The row of headline figures. Use `density="compact"` in desktop dashboards so figures stay within one viewport. */
export function FigureCardGrid({ children, label, density }: { children: ReactNode; label: string; density?: 'compact' }) {
  return <section className="figure-card-grid" data-density={density} aria-label={label}>{children}</section>
}
