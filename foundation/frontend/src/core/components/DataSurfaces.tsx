import type { ComponentProps, ReactNode } from 'react'
import { Clock, type LucideIcon } from 'lucide-react'
import { formatStoredTimestamp } from '../format/timestamp'
import { Loader } from '../loading/Loader'
import { FormattedText } from './FormattedText'
import { RecessedWell, type ValueState } from './RecessedWell'
import { Tooltip } from './Tooltip'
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

/**
 * Slots retain the caller's field identities; this owner supplies semantics and density.
 * `pinLast` holds the last column, where a row's action sits, in view while a wide table scrolls sideways.
 */
export function Table({ caption, bounded = false, pinLast = false, children, ...props }: ComponentProps<'table'> & { caption: string; bounded?: boolean; pinLast?: boolean }) {
  return <div className="cortex-table-scroll" data-bounded={bounded || undefined} data-pin-last={pinLast || undefined} role="region" aria-label={caption} tabIndex={0}>
    <table {...props} className="cortex-table"><caption>{caption}</caption>{children}</table>
  </div>
}

/** The strip under a table: the range showing on the left (an indicator, not bare text) and the paging controls on the right. */
export function TableFooter({ summary, children }: { summary?: ReactNode; children?: ReactNode }) {
  return <div className="cortex-table-footer">
    <span className="cortex-table-footer__summary">{summary}</span>
    <span className="cortex-table-footer__actions">{children}</span>
  </div>
}

/** A table cell whose served value takes the colour of what it measures. */
export function ValueCell({ tone, children }: { tone: SurfaceTone; children: ReactNode }) {
  return <td className={`cortex-table__value cortex-tone--${tone}`}>{children}</td>
}

/**
 * A table cell for a served count, identifier, date or range: the value sits in a recessed readout, never as bare text.
 * A served state (`valueState`, with its `valueThreshold`) is drawn by the readout; a value the view did not serve (null or undefined) reads as missing.
 */
export function ReadoutCell({ tone = 'quiet', valueState, valueThreshold, icon: Icon, children }: {
  tone?: SurfaceTone
  valueState?: ValueState
  valueThreshold?: string
  icon?: LucideIcon
  children?: ReactNode
}) {
  const served = children === undefined || children === null ? null : children
  return <td className="cortex-table__readout">
    <RecessedWell tone={tone} valueState={valueState} valueThreshold={valueThreshold}>
      {served === null ? null : <>{Icon && <Icon aria-hidden="true" size={14} />}{served}</>}
    </RecessedWell>
  </td>
}

/** A table cell for the moment a served record carries: the stored wall clock to seconds in a readout with a clock glyph. */
export function StampCell({ value, tone = 'quiet' }: { value: string | null | undefined; tone?: SurfaceTone }) {
  return <ReadoutCell tone={tone} icon={Clock}>{value ? formatStoredTimestamp(value) : null}</ReadoutCell>
}

/** A table cell for a kind, role, category or origin: a round tag in the tone of what it names, never bare text. A value the view did not serve reads as missing. */
export function TagCell({ tone = 'quiet', icon: Icon, children, values, detail, detailFull, oneLine = false }: {
  tone?: SurfaceTone
  /** Keeps the tag's text on one line, for an age or another short reading of several words. */
  oneLine?: boolean
  /** Small text under the tag that tells two rows with the same name apart. */
  detail?: ReactNode
  /** The whole served text the detail line stands for, such as a full command; hover or focus on the detail opens it. */
  detailFull?: string | null
  /** A glyph that names the kind of the tag, drawn before its text. */
  icon?: LucideIcon
  children?: ReactNode
  /** A served list, each entry its own tag in served order; an absent or empty list reads as missing. */
  values?: readonly string[] | null
}) {
  const list = values === undefined ? undefined : values ?? []
  if (list !== undefined) {
    return <td className="cortex-table__tag">
      {list.length === 0
        ? <RecessedWell valueState="missing">{null}</RecessedWell>
        : <span className="cortex-table__tags">{list.map(value => <Pill key={value} tone={tone}>{value}</Pill>)}</span>}
    </td>
  }
  return <td className="cortex-table__tag" data-one-line={oneLine || undefined}>
    {children === undefined || children === null || children === ''
      ? <RecessedWell valueState="missing">{null}</RecessedWell>
      : <Pill tone={tone}>{Icon && <Icon aria-hidden="true" />}{children}</Pill>}
    {detail && (detailFull
      ? <Tooltip text={detailFull}><span className="cortex-table__detail" tabIndex={0}>{detail}</span></Tooltip>
      : <span className="cortex-table__detail">{detail}</span>)}
  </td>
}

/** A table cell for one long line, such as a command or a served reason with its state: the start shows in a readout, and hover or focus opens the whole text. A text the view did not serve reads as missing. */
export function ClippedCell({ text, valueState }: { text: string | null | undefined; valueState?: ValueState }) {
  return <td className="cortex-table__readout">
    {text
      ? <Tooltip text={text}><span className="cortex-table__clip" tabIndex={0}><RecessedWell valueState={valueState}><span>{text}</span></RecessedWell></span></Tooltip>
      : <RecessedWell valueState="missing">{null}</RecessedWell>}
  </td>
}

/** A table cell for served written text: sentences sit in the Foundation reading wells exactly as served. A text the view did not serve reads as missing. */
export function ProseCell({ text }: { text: string | null | undefined }) {
  return <td className="cortex-table__prose">
    {text ? <FormattedText text={text} /> : <RecessedWell valueState="missing">{null}</RecessedWell>}
  </td>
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
