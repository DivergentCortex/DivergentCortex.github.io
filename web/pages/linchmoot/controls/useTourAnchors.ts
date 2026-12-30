import { useEffect, useState } from 'react'
import type { TourCue, TourRect } from './tourTypes'

export interface TourTarget extends TourRect {
  /** The reading colour the stylesheet assigns this control, when it has one. */
  color: string | null
  /** True when the highlighted control expects a direct click or interaction from the visitor. */
  actionable: boolean
}

export interface TourAnchors {
  targets: TourTarget[]
  bounds: TourRect
  expanded: boolean
  showingResult: boolean
  actionable: boolean
  panel: { width: number; height: number }
  viewport: { width: number; height: number }
}

function isElement(value: HTMLElement | null): value is HTMLElement {
  return value !== null
}

function isClickableTarget(element: HTMLElement): boolean {
  if (element.matches('button:not(:disabled):not([aria-expanded="true"]), input[type="checkbox"]:not(:disabled):not(:checked), a[href], [role="button"]:not([aria-disabled="true"])')) {
    return true
  }
  return Boolean(element.matches('[aria-label="Invoke skill"][role="group"]'))
}

function rectOf(element: HTMLElement): TourRect {
  const { top, left, width, height } = element.getBoundingClientRect()
  return { top, left, width, height }
}

/** True when another part of the page, such as a sticky table header, is drawn over the middle of the control. */
function isCovered(element: HTMLElement): boolean {
  const { top, left, width, height } = element.getBoundingClientRect()
  if (height === 0) return false
  const x = left + width / 2
  const y = top + height / 2
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false
  const upper = document.elementsFromPoint(x, y).find(candidate => !candidate.closest('[data-tour-layer]')) ?? null
  return upper !== null && upper !== element && !element.contains(upper) && !upper.contains(element)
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
 * The overlay always portals to document.body so fixed coordinates span the full viewport and never add
 * scrollbars or clip inside a dialog's scroll container. When `active` is false (during unobstructed page
 * preview), no target is scrolled or marked.
 */
export function useTourAnchors(cue: TourCue, id: string, inDialog: boolean, active: boolean, panel: HTMLElement | null) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [anchors, setAnchors] = useState<TourAnchors | null>(null)
  useEffect(() => {
    setHost(document.body)
    return () => setHost(null)
  }, [])

  useEffect(() => {
    if (!active) {
      setAnchors(null)
      return
    }
    let frame = 0
    let settleFrame = 0
    let marked: HTMLElement[] = []
    let lead: HTMLElement | null = null
    let describedBy: string | null = null
    let centered: HTMLElement | null = null

    function release() {
      for (const element of marked) {
        element.removeAttribute('data-walkthrough-highlight')
        element.removeAttribute('data-tour-actionable')
      }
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
      if (unchanged) return false
      release()
      if (!nextLead) return false
      lead = nextLead
      describedBy = nextLead.getAttribute('aria-describedby')
      nextLead.setAttribute('aria-describedby', [describedBy, id].filter(Boolean).join(' '))
      marked = holes
      for (const hole of holes) {
        hole.setAttribute('data-walkthrough-highlight', '')
        if (isClickableTarget(hole)) hole.setAttribute('data-tour-actionable', '')
      }
      nextLead.scrollIntoView({
        block: cue.centerOnEntry ? 'center' : 'nearest', inline: 'nearest',
        behavior: cue.centerOnEntry && !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto',
      })
      return true
    }

    function measure() {
      const scope = inDialog ? Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).at(-1) ?? document.body : document.body
      const result = cue.result ? scope.querySelector<HTMLElement>(cue.result.selector) : null
      const nextLead = result ?? scope.querySelector<HTMLElement>(cue.selector)
      const legendHoles = cue.legend?.map(entry => scope.querySelector<HTMLElement>(`[data-tour-reading="${entry.reading}"]`)).filter(isElement)
      // Once a thread message opens, illuminate the evidence, not its disclosure button.
      // Keep nextLead as the action anchor so existing expansion and playback semantics remain intact.
      const message = nextLead?.matches('[data-walkthrough-target^="message-"]') && nextLead.getAttribute('aria-expanded') === 'true'
        ? nextLead.closest<HTMLElement>('.cortex-message') : null
      const holes = result ? [result] : legendHoles?.length ? legendHoles : message ? [message] : nextLead ? [nextLead] : []
      const scrolled = mark(message ?? holes[0] ?? null, holes)
      const seen = holes.filter(hole => hole.getBoundingClientRect().height > 0)
      // A control tucked under a sticky header is scrolled to the middle of the view once, so the frame sits on what the visitor can see.
      const covered = seen.find(isCovered)
      if (covered && covered !== centered) {
        centered = covered
        covered.scrollIntoView({ block: 'center', inline: 'nearest' })
        window.cancelAnimationFrame(settleFrame)
        settleFrame = window.requestAnimationFrame(measure)
        return
      }
      if (seen.length === 0) {
        setAnchors(null)
        return
      }
      const targets = seen.map(hole => ({
        ...rectOf(hole),
        color: getComputedStyle(hole).getPropertyValue('--tour-reading-color').trim() || null,
        actionable: isClickableTarget(hole),
      }))
      const next: TourAnchors = {
        targets,
        bounds: enclosing(targets),
        expanded: nextLead?.getAttribute('aria-expanded') === 'true',
        showingResult: Boolean(result),
        actionable: targets.some(target => target.actionable),
        panel: { width: panel?.offsetWidth ?? 0, height: panel?.offsetHeight ?? 0 },
        viewport: { width: window.innerWidth, height: window.innerHeight },
      }
      setAnchors(current => current && JSON.stringify(current) === JSON.stringify(next) ? current : next)
      if (scrolled) {
        window.cancelAnimationFrame(settleFrame)
        settleFrame = window.requestAnimationFrame(measure)
      }
    }

    function schedule() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }

    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-expanded', 'aria-pressed'] })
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
      window.cancelAnimationFrame(settleFrame)
      release()
    }
  }, [cue, id, inDialog, active, panel])

  return { host, anchors }
}
