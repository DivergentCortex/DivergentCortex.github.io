import { useEffect, useState } from 'react'
import type { TourCue, TourRect } from './tourTypes'

export interface TourTarget extends TourRect {
  /** The reading colour the stylesheet assigns this control, when it has one. */
  color: string | null
}

export interface TourAnchors {
  targets: TourTarget[]
  bounds: TourRect
  expanded: boolean
  showingResult: boolean
  panel: { width: number; height: number }
  viewport: { width: number; height: number }
}

function isElement(value: HTMLElement | null): value is HTMLElement {
  return value !== null
}

function rectOf(element: HTMLElement): TourRect {
  const { top, left, width, height } = element.getBoundingClientRect()
  return { top, left, width, height }
}

/** The smallest box that holds every highlighted control. */
function enclosing(rects: readonly TourRect[]): TourRect {
  let top = Infinity
  let left = Infinity
  let bottom = -Infinity
  let right = -Infinity
  for (const rect of rects) {
    top = Math.min(top, rect.top)
    left = Math.min(left, rect.left)
    bottom = Math.max(bottom, rect.top + rect.height)
    right = Math.max(right, rect.left + rect.width)
  }
  return { top, left, width: right - left, height: bottom - top }
}

/**
 * Finds the real controls a step points at, marks them for assistive technology, and reports where they sit.
 * The host is the open dialog when the step lives inside one, so the spotlight and panel share its layer.
 */
export function useTourAnchors(cue: TourCue, id: string, inDialog: boolean, panel: HTMLElement | null, probe: HTMLElement | null) {
  const [host, setHost] = useState<HTMLElement>(document.body)
  const [anchors, setAnchors] = useState<TourAnchors | null>(null)
  const [origin, setOrigin] = useState({ left: 0, top: 0 })

  useEffect(() => {
    let frame = 0
    let marked: HTMLElement[] = []
    let lead: HTMLElement | null = null
    let describedBy: string | null = null

    function release() {
      for (const element of marked) element.removeAttribute('data-walkthrough-highlight')
      if (lead) {
        if (describedBy === null) lead.removeAttribute('aria-describedby')
        else lead.setAttribute('aria-describedby', describedBy)
      }
      marked = []
      lead = null
      describedBy = null
    }

    function mark(nextLead: HTMLElement | null, holes: HTMLElement[]) {
      const unchanged = nextLead === lead && holes.length === marked.length && holes.every((hole, index) => hole === marked[index])
      if (unchanged) return
      release()
      if (!nextLead) return
      lead = nextLead
      describedBy = nextLead.getAttribute('aria-describedby')
      nextLead.setAttribute('aria-describedby', [describedBy, id].filter(Boolean).join(' '))
      marked = holes
      for (const hole of holes) hole.setAttribute('data-walkthrough-highlight', '')
      nextLead.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }

    function measure() {
      const scope = inDialog ? Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).at(-1) ?? document.body : document.body
      setHost(current => current === scope ? current : scope)
      // A dialog that is moved with a transform becomes the reference for fixed elements inside it; the probe shows by how much.
      const place = probe?.getBoundingClientRect()
      const shift = { left: place?.left ?? 0, top: place?.top ?? 0 }
      setOrigin(current => current.left === shift.left && current.top === shift.top ? current : shift)
      const result = cue.result ? scope.querySelector<HTMLElement>(cue.result.selector) : null
      const nextLead = result ?? scope.querySelector<HTMLElement>(cue.selector)
      const legendHoles = cue.legend?.map(entry => scope.querySelector<HTMLElement>(`[data-tour-reading="${entry.reading}"]`)).filter(isElement)
      const holes = result ? [result] : legendHoles?.length ? legendHoles : nextLead ? [nextLead] : []
      mark(holes[0] ?? null, holes)
      const seen = holes.filter(hole => hole.getBoundingClientRect().height > 0)
      if (seen.length === 0) {
        setAnchors(null)
        return
      }
      const targets = seen.map(hole => ({
        ...rectOf(hole),
        color: getComputedStyle(hole).getPropertyValue('--tour-reading-color').trim() || null,
      }))
      const next: TourAnchors = {
        targets,
        bounds: enclosing(targets),
        expanded: nextLead?.getAttribute('aria-expanded') === 'true',
        showingResult: Boolean(result),
        panel: { width: panel?.offsetWidth ?? 0, height: panel?.offsetHeight ?? 0 },
        viewport: { width: window.innerWidth, height: window.innerHeight },
      }
      setAnchors(current => current && JSON.stringify(current) === JSON.stringify(next) ? current : next)
    }

    function schedule() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }

    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-expanded'] })
    const resize = new ResizeObserver(schedule)
    if (panel) resize.observe(panel)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, true)
    measure()
    return () => {
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule, true)
      window.cancelAnimationFrame(frame)
      release()
    }
  }, [cue, id, inDialog, panel, probe])

  return { host, anchors, origin }
}
