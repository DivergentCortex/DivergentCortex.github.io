import type { ComponentProps, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Loader } from '../loading/Loader'
import { RecessedWell } from './RecessedWell'
import './DataSurfaces.css'

export type SurfaceTone = 'quiet' | 'violet' | 'frost' | 'sodium' | 'ok' | 'warning' | 'critical'

export function IconBadge({ icon: Icon, children, tone = 'quiet' }: { icon: LucideIcon; children: ReactNode; tone?: SurfaceTone }) {
  return <RecessedWell tone={tone}><Icon aria-hidden="true" />{children}</RecessedWell>
}

/** A label for a kind, state or count, held in the Foundation recessed well. */
export function Pill({ children, tone = 'quiet', title }: { children: ReactNode; tone?: SurfaceTone; title?: string }) {
  return <RecessedWell tone={tone} title={title}>{children}</RecessedWell>
}

export function MetricPill({ children, tone = 'quiet' }: { children: ReactNode; tone?: SurfaceTone }) {
  return <RecessedWell tone={tone}>{children}</RecessedWell>
}

/** Slots retain the caller's field identities; this owner supplies semantics and density. */
export function Table({ caption, children, ...props }: ComponentProps<'table'> & { caption: string }) {
  return <div className="cortex-table-scroll" role="region" aria-label={caption} tabIndex={0}>
    <table {...props} className="cortex-table"><caption>{caption}</caption>{children}</table>
  </div>
}

export function Feed({ children, ...props }: ComponentProps<'ol'>) {
  return <ol {...props} className="cortex-feed">{children}</ol>
}

export function FeedItem({ meta, children, tone = 'quiet' }: { meta: ReactNode; children: ReactNode; tone?: SurfaceTone }) {
  return <li className={`cortex-feed__item cortex-tone--${tone}`}><div className="cortex-feed__meta">{meta}</div><div>{children}</div></li>
}

export function TableSkeleton({ label }: { label: string }) {
  return <div className="cortex-table-loading"><Loader variant="skeleton" label={label} /></div>
}
