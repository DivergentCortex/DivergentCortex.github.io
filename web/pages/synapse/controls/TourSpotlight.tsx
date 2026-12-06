import { useId, type CSSProperties } from 'react'
import type { TourTarget } from './useTourAnchors'
import type { TourRect } from './tourTypes'
import './TourSpotlight.css'

/** Room kept around a highlighted control so its own outline and shadow stay inside the light. */
const SPOTLIGHT_MARGIN = 6
/** Stacked controls (the colour-coded readings) sit close together, so their rings stay tight and never overlap. */
const STACKED_MARGIN = 2

function box(rect: TourRect, margin: number): CSSProperties {
  return {
    x: rect.left - margin,
    y: rect.top - margin,
    width: rect.width + margin * 2,
    height: rect.height + margin * 2,
  }
}

/**
 * Dims the whole page except the highlighted controls, rings each one in its reading colour,
 * and shows a pointer on the control the tour is about to click. The page underneath stays fully interactive.
 */
export function TourSpotlight({ targets, pointer }: { targets: readonly TourTarget[]; pointer: TourRect | null }) {
  const maskId = `synapse-tour-mask-${useId().replaceAll(':', '')}`
  const margin = targets.length > 1 ? STACKED_MARGIN : SPOTLIGHT_MARGIN
  return (
    <svg className="synapse-tour-scrim" aria-hidden="true" focusable="false">
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="100%" height="100%" fill="white" />
          {targets.map((target, index) => <rect key={index} className="synapse-tour-scrim__hole" style={box(target, margin)} fill="black" />)}
        </mask>
      </defs>
      <rect className="synapse-tour-scrim__veil" x="0" y="0" width="100%" height="100%" mask={`url(#${maskId})`} />
      {targets.map((target, index) => (
        <rect key={index} className="synapse-tour-scrim__ring" style={{ ...box(target, margin), '--tour-ring-color': target.color ?? undefined } as CSSProperties} />
      ))}
      {pointer && (
        <g className="synapse-tour-pointer" style={{ translate: `${pointer.left + pointer.width / 2}px ${pointer.top + pointer.height / 2}px` }}>
          <circle className="synapse-tour-pointer__wave" cx="0" cy="0" r="6" />
          <circle className="synapse-tour-pointer__dot" cx="0" cy="0" r="5" />
        </g>
      )}
    </svg>
  )
}
