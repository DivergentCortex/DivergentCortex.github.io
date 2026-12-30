import { useId, type CSSProperties } from 'react'
import type { TourTarget } from './useTourAnchors'
import type { TourRect } from './tourTypes'
import type { TourPresentationPhase } from './useTourPresentationPhase'
import './TourSpotlight.css'

/** Room kept around a highlighted control so its own outline and shadow stay inside the light. */
const SPOTLIGHT_MARGIN = 6
/** Stacked controls (the colour-coded readings) sit close together, so their rings stay tight and never overlap. */
const STACKED_MARGIN = 2
/** Outer breathing halo around a clickable target. */
const PULSE_MARGIN = 11

function box(rect: TourRect, margin: number): CSSProperties {
  return {
    x: rect.left - margin,
    y: rect.top - margin,
    width: rect.width + margin * 2,
    height: rect.height + margin * 2,
  }
}

/**
 * Dims the whole page except the highlighted controls, rings each one in its reading colour, pulses
 * interactive click targets, and shows a pointer on the control the tour is about to click.
 */
export function TourSpotlight({
  targets, pointer, phase, actionable = false,
}: {
  targets: readonly TourTarget[]
  pointer: TourRect | null
  phase: Exclude<TourPresentationPhase, 'preview'>
  actionable?: boolean
}) {
  const maskId = `linchmoot-tour-mask-${useId().replaceAll(':', '')}`
  const margin = targets.length > 1 ? STACKED_MARGIN : SPOTLIGHT_MARGIN
  return (
    <svg className="linchmoot-tour-scrim" data-phase={phase} aria-hidden="true" focusable="false">
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          {targets.map((target, index) => <rect key={index} className="linchmoot-tour-scrim__hole" style={box(target, margin)} fill="black" />)}
        </mask>
      </defs>
      <rect className="linchmoot-tour-scrim__veil" x="0" y="0" width="100%" height="100%" mask={`url(#${maskId})`} />
      {targets.map((target, index) => {
        const ringColor = target.color ?? undefined
        const shouldPulse = actionable || target.actionable
        return (
          <g key={index}>
            {shouldPulse && (
              <rect className="linchmoot-tour-scrim__pulse"
                style={{ ...box(target, PULSE_MARGIN), '--tour-ring-color': ringColor } as CSSProperties} />
            )}
            <rect className="linchmoot-tour-scrim__ring"
              data-actionable={shouldPulse || undefined}
              style={{ ...box(target, margin), '--tour-ring-color': ringColor } as CSSProperties} />
          </g>
        )
      })}
      {pointer && (
        <g className="linchmoot-tour-pointer" style={{ translate: `${pointer.left + pointer.width / 2}px ${pointer.top + pointer.height / 2}px` }}>
          <circle className="linchmoot-tour-pointer__wave" cx="0" cy="0" r="6" />
          <path className="linchmoot-tour-pointer__dot" d="M0 0 L0 19 L5 14 L10 23 L14 21 L9 12 L16 12 Z" />
        </g>
      )}
    </svg>
  )
}
