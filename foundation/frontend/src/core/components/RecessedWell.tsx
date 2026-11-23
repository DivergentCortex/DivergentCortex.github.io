import { useId, type CSSProperties, type ReactNode } from 'react'
import { StatusIcon, UtilityIcon, type StatusKey } from './icons/VisageIcons'

export type WellTone = 'quiet' | 'violet' | 'frost' | 'sodium' | 'ok' | 'warning' | 'critical'

export interface RecessedWellProps {
  tone?: WellTone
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

/**
 * Canonical Foundation recessed well (.cortex-metric-pill + .cortex-tone--*).
 * Shared across all pages for card metadata, ranges, coverage, notes, status chips, and stacked metric wells.
 */
export function RecessedWell({
  tone = 'quiet',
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
  const tipId = useId()
  const classes = ['cortex-metric-pill', `cortex-tone--${tone}`, className].filter(Boolean).join(' ')
  const glyph = statusIcon
    ? <span aria-hidden="true"><StatusIcon status={statusIcon} size={iconSize} /></span>
    : utilityIcon
      ? <span aria-hidden="true"><UtilityIcon name={utilityIcon} size={iconSize} /></span>
      : null
  const tipEl = tooltip
    ? <span id={tipId} role="tooltip" className="cortex-metric-pill__tip cortex-tooltip">{tooltip}</span>
    : null

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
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
        {glyph}
        {children}
        {tipEl}
      </button>
    )
  }

  return (
    <span
      className={classes}
      role={role}
      tabIndex={tooltip ? 0 : undefined}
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
      {glyph}
      {children}
      {tipEl}
    </span>
  )
}
