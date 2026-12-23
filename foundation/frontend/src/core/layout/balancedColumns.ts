import { useLayoutEffect, useRef, type DependencyList } from 'react'

/**
 * Column count that fills each row as evenly as the items allow.
 * A child marked data-size="wide" takes two tracks. The count never exceeds the
 * number of tracks the container can fit, never leaves a lone item on the last row
 * when another count avoids it, and keeps the row widths within one track of each other.
 */
export function columnsForWeights(weights: readonly number[], capacity: number): number {
  if (weights.length < 2) return 1
  let best = 1
  let bestSingletons = Infinity
  let bestSpread = Infinity
  for (let columns = capacity; columns > 1; columns -= 1) {
    let occupied = 0
    let cards = 0
    const rows: { cards: number; occupied: number }[] = []
    for (const span of weights) {
      if (occupied + span > columns) {
        rows.push({ cards, occupied })
        occupied = 0
        cards = 0
      }
      occupied += span
      cards += 1
    }
    if (cards) rows.push({ cards, occupied })
    if (rows.length === 1 && occupied < columns) continue
    const singletons = rows.filter(row => row.cards === 1 && row.occupied < columns).length
    const widths = rows.map(row => row.occupied)
    const spread = Math.max(...widths) - Math.min(...widths)
    if (singletons === 0 && spread <= 1) return columns
    if (singletons < bestSingletons || (singletons === bestSingletons && spread < bestSpread)) {
      best = columns
      bestSingletons = singletons
      bestSpread = spread
    }
  }
  return best
}

export function columnsFor(items: Element[], capacity: number): number {
  return columnsForWeights(items.map(item => (item.getAttribute('data-size') === 'wide' ? 2 : 1)), capacity)
}

/**
 * The tracks each item spans once its row is packed. A wide item takes two; the last item
 * of a row that leaves tracks free takes them too, so no row ends in an empty slot.
 */
export function spansForWeights(weights: readonly number[], columns: number): number[] {
  const spans = weights.map(weight => (columns >= 2 && weight >= 2 ? 2 : 1))
  if (columns < 2) return spans
  let occupied = 0
  let lastInRow = -1
  const closeRow = () => {
    if (lastInRow >= 0 && occupied < columns) spans[lastInRow] += columns - occupied
  }
  spans.forEach((span, index) => {
    if (occupied + span > columns) {
      closeRow()
      occupied = 0
    }
    occupied += span
    lastInRow = index
  })
  closeRow()
  return spans
}

export function spansFor(items: Element[], columns: number): number[] {
  return spansForWeights(items.map(item => (item.getAttribute('data-size') === 'wide' ? 2 : 1)), columns)
}

export function buildBalancedPreStyle(
  weights: readonly number[],
  caps: readonly number[],
  gridClass: string,
  gridId: string,
): { capVars: Record<string, string>; spanCss: string } {
  const capVars: Record<string, string> = {}
  const itemVars = weights.map(() => [] as string[])
  for (const cap of caps) {
    const cols = columnsForWeights(weights, cap)
    capVars[`--balanced-cap-${cap}`] = String(cols)
    spansForWeights(weights, cols).forEach((span, idx) => {
      if (span > 1) itemVars[idx].push(`--balanced-span-${cap}:${span}`)
    })
  }
  const spanCss = itemVars
    .map((vars, idx) => (vars.length
      ? `[data-balanced-id="${gridId}"]>.${gridClass}:not([data-wide-enabled])>:nth-child(${idx + 1}){${vars.join(';')}}`
      : ''))
    .filter(Boolean)
    .join('')
  return { capVars, spanCss }
}

/**
 * Wires a frame, a hidden probe and a grid. The probe's auto-fill track count is the
 * capacity; the grid receives --balanced-columns and data-wide-enabled from columnsFor,
 * and each item its column span from spansFor.
 */
export function useBalancedColumns(deps: DependencyList) {
  const frame = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const probe = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const container = frame.current
    const surface = grid.current
    const measure = probe.current
    if (!container || !surface || !measure) return
    if (surface.dataset.flow === 'column') {
      surface.style.removeProperty('--balanced-columns')
      delete surface.dataset.wideEnabled
      Array.from(surface.children).forEach((item) => {
        ;(item as HTMLElement).style.gridColumn = ''
      })
      return
    }
    const update = () => {
      const tracks = getComputedStyle(measure).gridTemplateColumns.trim().split(/\s+/).length
      const items = Array.from(surface.children)
      const columns = columnsFor(items, tracks)
      surface.style.setProperty('--balanced-columns', String(columns))
      surface.dataset.wideEnabled = columns >= 2 ? 'true' : 'false'
      const spans = spansFor(items, columns)
      items.forEach((item, index) => {
        const { style } = item as HTMLElement
        style.gridColumn = spans[index] > 1 ? `span ${spans[index]}` : ''
      })
    }
    const observer = new ResizeObserver(update)
    observer.observe(container)
    update()
    return () => observer.disconnect()
  }, deps)

  return { frame, grid, probe }
}
