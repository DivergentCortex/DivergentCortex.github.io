import type { ComponentProps, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Loader } from '../loading/Loader'
import './DataSurfaces.css'

export type SurfaceTone = 'quiet' | 'violet' | 'frost' | 'sodium' | 'ok' | 'warning' | 'critical'

export function IconBadge({ icon: Icon, children, tone = 'quiet' }: { icon: LucideIcon; children: ReactNode; tone?: SurfaceTone }) {
  return <span className={`cortex-badge cortex-tone--${tone}`}><Icon aria-hidden="true" />{children}</span>
}

/** A round label for a kind, state or count. */
export function Pill({ children, tone = 'quiet', title }: { children: ReactNode; tone?: SurfaceTone; title?: string }) {
  return <span className={`cortex-badge cortex-tone--${tone}`} title={title}>{children}</span>
}

export function MetricPill({ children, tone = 'quiet' }: { children: ReactNode; tone?: SurfaceTone }) {
  return <span className={`cortex-metric-pill cortex-tone--${tone}`}>{children}</span>
}

/** Slots retain the caller's field identities; this owner supplies semantics and density. */
export function Table({ caption, bounded = false, children, ...props }: ComponentProps<'table'> & { caption: string; bounded?: boolean }) {
  return <div className="cortex-table-scroll" data-bounded={bounded || undefined} role="region" aria-label={caption} tabIndex={0}>
    <table {...props} className="cortex-table"><caption>{caption}</caption>{children}</table>
  </div>
}

/** A table cell whose served value takes the colour of what it measures. */
export function ValueCell({ tone, children }: { tone: SurfaceTone; children: ReactNode }) {
  return <td className={`cortex-table__value cortex-tone--${tone}`}>{children}</td>
}

export function Feed({ children, ...props }: ComponentProps<'ol'>) {
  return <ol {...props} className="cortex-feed">{children}</ol>
}

export function FeedItem({ meta, children, tone = 'quiet', direction }: {
  meta: ReactNode; children: ReactNode; tone?: SurfaceTone; direction?: 'incoming' | 'outgoing'
}) {
  return <li className={`cortex-feed__item cortex-tone--${tone}`} data-direction={direction}>
    <div className="cortex-feed__meta">{meta}</div><div className="cortex-feed__body">{children}</div>
  </li>
}

export function TableSkeleton({ label }: { label: string }) {
  return <div className="cortex-table-loading"><Loader variant="skeleton" label={label} /></div>
}
