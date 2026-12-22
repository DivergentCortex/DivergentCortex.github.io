import { useCallback, useEffect, useRef, useState } from 'react'
import type { FocusEvent, ReactElement } from 'react'
import { Tooltip as Primitive } from 'radix-ui'
import type { ValueState } from './RecessedWell'
import './Tooltip.css'

/**
 * Radix closes a tooltip on any scroll of an ancestor of its trigger. Tabbing to a trigger makes the browser
 * scroll it into view just after the tooltip opens, which would close it before a keyboard reader sees it,
 * so a scroll while the trigger holds focus leaves the tooltip open. Escape, a click and blur still close it.
 */
function useFocusScrollHold() {
  const trigger = useRef<Element | null>(null)
  const scrolling = useRef(false)
  const watch = useRef<AbortController | null>(null)
  const release = useCallback(() => {
    watch.current?.abort()
    watch.current = null
    trigger.current = null
  }, [])
  useEffect(() => release, [release])
  const onFocus = useCallback((event: FocusEvent<Element>) => {
    release()
    trigger.current = event.currentTarget
    watch.current = new AbortController()
    window.addEventListener('scroll', () => {
      scrolling.current = true
      window.setTimeout(() => { scrolling.current = false })
    }, { capture: true, signal: watch.current.signal })
  }, [release])
  const holds = useCallback(() => scrolling.current && trigger.current !== null && document.activeElement === trigger.current, [])
  return { onFocus, onBlur: release, holds }
}

export function Tooltip({ text, children }: { text: string; children: ReactElement }) {
  const [offset, setOffset] = useState<number>()
  const [open, setOpen] = useState(false)
  const { onFocus, onBlur, holds } = useFocusScrollHold()
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (node) setOffset(Number.parseFloat(getComputedStyle(node).getPropertyValue('--cortex-space-xs')))
  }, [])
  const change = useCallback((next: boolean) => {
    if (!next && holds()) return
    setOpen(next)
  }, [holds])
  // Radix reports a close only when it differs from the open state of the last render, so a focus and a blur in
  // one tick (a dialog taking focus from its opener) would leave the tooltip open; blur closes it here as well.
  const blur = useCallback(() => {
    onBlur()
    setOpen(false)
  }, [onBlur])
  return <Primitive.Provider><Primitive.Root open={open} onOpenChange={change}>
    <Primitive.Trigger asChild onFocus={onFocus} onBlur={blur}>{children}</Primitive.Trigger>
    <Primitive.Portal><Primitive.Content ref={measure} className="cortex-tooltip" sideOffset={offset}>
      {text}
    </Primitive.Content></Primitive.Portal>
  </Primitive.Root></Primitive.Provider>
}

/** One row of a chart tooltip: the mark's own colour, its name, and the value with its unit. */
export interface TooltipReading {
  color?: string
  /** Left out where the heading already names the mark. */
  name?: string
  value: string
  unit?: string
  /** No value was reported; the row is drawn quieter. */
  missing?: boolean
  /** The served state of the value, which colours it. */
  state?: ValueState
}

/** Past this many readings the list lays itself out in columns. */
const ONE_COLUMN_READINGS = 12

function element(tag: 'div' | 'span', className: string, text?: string): HTMLElement {
  const node = document.createElement(tag)
  node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

/**
 * A heading over one row per reading, or plain lines (legacy signature). Chart vendors receive a safe DOM surface, never interpolated HTML.
 * A long list of readings lays itself out in columns no taller than the window.
 */
export function tooltipSurface(lines: readonly string[], wrapColumns?: boolean): HTMLElement
export function tooltipSurface(heading: string, readings: readonly TooltipReading[]): HTMLElement
export function tooltipSurface(headingOrLines: string | readonly string[], readingsOrWrap?: readonly TooltipReading[] | boolean): HTMLElement {
  if (Array.isArray(headingOrLines)) {
    const surface = document.createElement('div')
    surface.className = 'cortex-tooltip'
    if (readingsOrWrap) surface.dataset.wrap = 'columns'
    for (const line of headingOrLines) {
      const entry = document.createElement('div')
      entry.textContent = line
      surface.append(entry)
    }
    return surface
  }
  const heading = headingOrLines as string
  const readings = Array.isArray(readingsOrWrap) ? readingsOrWrap : []
  const surface = element('div', 'cortex-tooltip')
  surface.dataset.surface = 'chart'
  if (readings.length > ONE_COLUMN_READINGS) surface.dataset.wrap = 'columns'
  if (heading) surface.append(element('div', 'cortex-tooltip__heading', heading))
  if (readings.length === 0) return surface
  const rows = element('div', 'cortex-tooltip__rows')
  for (const { color, name, value, unit, missing, state } of readings) {
    const row = element('div', 'cortex-tooltip__row')
    if (missing) row.dataset.missing = 'true'
    if (state) row.dataset.valueState = state
    if (color) {
      const swatch = element('span', 'cortex-tooltip__swatch')
      swatch.style.color = color
      row.append(swatch)
    }
    if (name !== undefined) row.append(element('span', 'cortex-tooltip__name', name))
    // Value and unit share one cell, so every row ends on the same edge whether or not it has a unit.
    const reading = element('span', 'cortex-tooltip__reading')
    reading.append(element('span', 'cortex-tooltip__value', value))
    if (unit) reading.append(element('span', 'cortex-tooltip__unit', unit))
    row.append(reading)
    rows.append(row)
  }
  surface.append(rows)
  return surface
}
