import { isValidElement, useId, type CSSProperties, type ReactNode } from 'react'
import { isNotReportedText } from '../format/missing'
import { StatusIcon, UtilityIcon, type StatusKey } from './icons/VisageIcons'
import './DataSurfaces.css'
import './Tooltip.css'

export type WellTone = 'quiet' | 'violet' | 'frost' | 'sodium' | 'ok' | 'warning' | 'critical'
/** A served state. ready is fully available, such as an unused quota; good is fine; warning is close to a limit; critical is at or past it. */
export type ValueState = 'info' | 'ready' | 'good' | 'warning' | 'critical' | 'missing'

export interface RecessedWellProps {
  tone?: WellTone
  valueState?: ValueState
  valueThreshold?: string
  utilityIcon?: string
  statusIcon?: StatusKey
  iconSize?: number
  tooltip?: string
  title?: string
  tipPos?: 'above' | 'below'
  role?: string
  dataLabel?: string
  ariaLabel?: string
  onClick?: () => void
  stacked?: boolean
  iconOnly?: boolean
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

/** True when the well's content is only the not-reported word, directly or inside one wrapping element such as a span. */
function readsNotReported(node: ReactNode): boolean {
  if (typeof node === 'string') return isNotReportedText(node)
  if (isValidElement<{ children?: ReactNode }>(node)) return readsNotReported(node.props.children)
  return false
}

/**
 * Canonical Foundation recessed well (.cortex-metric-pill + .cortex-tone--*).
 * Use for values that need an inset readout, including counts, timestamps, ranges and coverage.
 * Titles, identity and prose use their own Foundation treatments.
 */
export function RecessedWell({
  tone = 'quiet',
  valueState: suppliedValueState,
  valueThreshold,
  utilityIcon,
  statusIcon,
  iconSize = 14,
  tooltip,
  title,
  tipPos = 'above',
  role,
  dataLabel,
  ariaLabel,
  onClick,
  stacked = false,
  iconOnly = false,
  className,
  style,
  children,
}: RecessedWellProps) {
  const missingValue = (!iconOnly && children === null) || (suppliedValueState !== undefined && children == null) || (!iconOnly && readsNotReported(children))
  const valueState = missingValue ? 'missing' : suppliedValueState
  const tipId = useId()
  const classes = ['cortex-metric-pill', `cortex-tone--${tone}`, className].filter(Boolean).join(' ')
  const stateIcons: Partial<Record<ValueState, StatusKey>> = { ready: 'completed', good: 'completed', warning: 'attention', critical: 'blocked', missing: 'offline' }
  const effectiveIcon = valueState ? stateIcons[valueState] : statusIcon
  const glyph = effectiveIcon
    ? <span aria-hidden="true"><StatusIcon status={effectiveIcon} size={iconSize} /></span>
    : !valueState && utilityIcon
      ? <span aria-hidden="true"><UtilityIcon name={utilityIcon} size={iconSize} /></span>
      : null
  const stateLabel = valueState && <span className="cortex-value-state-label">{valueState}{valueThreshold !== undefined && `: threshold ${valueThreshold}`}: </span>
  const content = valueState === 'missing' ? 'not reported' : children
  const tipEl = tooltip
    ? <span id={tipId} role="tooltip" className="cortex-metric-pill__tip cortex-tooltip">{tooltip}</span>
    : null

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        data-value-state={valueState}
        data-has-tip={tooltip ? 'true' : undefined}
        data-tip-pos={tooltip && tipPos === 'below' ? 'below' : undefined}
        data-stacked={stacked ? 'true' : undefined}
        data-icon-only={iconOnly ? 'true' : undefined}
        data-label={dataLabel}
        title={title}
        aria-label={ariaLabel}
        aria-describedby={tooltip ? tipId : undefined}
        onClick={onClick}
        style={style}
      >
        {stateLabel}
        {glyph}
        {content}
        {tipEl}
      </button>
    )
  }

  return (
    <span
      className={classes}
      role={role}
      tabIndex={tooltip ? 0 : undefined}
      data-value-state={valueState}
      data-has-tip={tooltip ? 'true' : undefined}
      data-tip-pos={tooltip && tipPos === 'below' ? 'below' : undefined}
      data-stacked={stacked ? 'true' : undefined}
      data-icon-only={iconOnly ? 'true' : undefined}
      data-label={dataLabel}
      title={title}
      aria-label={ariaLabel}
      aria-describedby={tooltip ? tipId : undefined}
      style={style}
    >
      {stateLabel}
      {glyph}
      {content}
      {tipEl}
    </span>
  )
}
