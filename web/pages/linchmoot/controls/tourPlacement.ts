import type { TourRect } from './tourTypes'

export type PanelSide = 'below' | 'above' | 'right' | 'left' | 'dock'

export interface PanelPlacement {
  side: PanelSide
  top: number
  left: number
  /** Where the pointer sits along the panel edge that faces the highlighted control. */
  arrow: number
}

interface Size {
  width: number
  height: number
}

const GAP = 16
const EDGE = 12
const ARROW_INSET = 22

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), Math.max(low, high))
}

/** Edge of the viewport the tour controls occupy, and how much room they take. */
export interface ControlsReserve {
  edge: 'top' | 'bottom'
  size: number
}

/** Whether the highlighted controls reach into the strip the tour controls use at the bottom of the screen. */
export function controlsEdge(bounds: TourRect, viewport: Size, size: number): ControlsReserve['edge'] {
  return bounds.top + bounds.height > viewport.height - size ? 'top' : 'bottom'
}

/**
 * Chooses the side of the highlighted controls where the step panel fits without covering them.
 * `reserve` keeps the strip of the viewport the tour controls use free.
 */
export function placePanel(bounds: TourRect, panel: Size, viewport: Size, reserve: ControlsReserve): PanelPlacement {
  const reservedTop = reserve.edge === 'top' ? reserve.size : 0
  const bottom = viewport.height - (reserve.edge === 'bottom' ? reserve.size : 0)
  const centerX = bounds.left + bounds.width / 2
  const centerY = bounds.top + bounds.height / 2
  const right = bounds.left + bounds.width
  const lower = bounds.top + bounds.height
  const offscreen = lower <= 0 || bounds.top >= viewport.height || right <= 0 || bounds.left >= viewport.width

  const across = clamp(centerX - panel.width / 2, EDGE, viewport.width - panel.width - EDGE)
  const down = clamp(centerY - panel.height / 2, reservedTop + EDGE, bottom - panel.height)
  const alongX = clamp(centerX - across, ARROW_INSET, panel.width - ARROW_INSET)
  const alongY = clamp(centerY - down, ARROW_INSET, panel.height - ARROW_INSET)

  if (!offscreen) {
    if (lower + GAP + panel.height <= bottom) return { side: 'below', top: lower + GAP, left: across, arrow: alongX }
    if (bounds.top - GAP - panel.height >= reservedTop + EDGE) return { side: 'above', top: bounds.top - GAP - panel.height, left: across, arrow: alongX }
    if (right + GAP + panel.width <= viewport.width - EDGE) return { side: 'right', top: down, left: right + GAP, arrow: alongY }
    if (bounds.left - GAP - panel.width >= EDGE) return { side: 'left', top: down, left: bounds.left - GAP - panel.width, arrow: alongY }
  }
  return { side: 'dock', top: 0, left: 0, arrow: 0 }
}
