import { useLayoutEffect, useRef, type DependencyList } from 'react'

/**
 * Column count that fills each row as evenly as the items allow.
 * A child marked data-size="wide" takes two tracks. The count never exceeds the
 * number of tracks the container can fit, never leaves a lone item on the last row
 * when another count avoids it, and keeps the row widths within one track of each other.
 */
export function columnsFor(items: Element[], capacity: number): number {
  if (items.length < 2) return 1
  let best = 1
  let bestSingletons = Infinity
  let bestSpread = Infinity
  for (let columns = capacity; columns > 1; columns -= 1) {
    let occupied = 0
    let cards = 0
    const rows: { cards: number; occupied: number }[] = []
    for (const item of items) {
      const span = item.getAttribute('data-size') === 'wide' ? 2 : 1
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

/**
 * Wires a frame, a hidden probe and a grid. The probe's auto-fill track count is the
 * capacity; the grid receives --balanced-columns and data-wide-enabled from columnsFor.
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
    const update = () => {
      const tracks = getComputedStyle(measure).gridTemplateColumns.trim().split(/\s+/).length
      const columns = columnsFor(Array.from(surface.children), tracks)
      surface.style.setProperty('--balanced-columns', String(columns))
      surface.dataset.wideEnabled = columns >= 2 ? 'true' : 'false'
    }
    const observer = new ResizeObserver(update)
    observer.observe(container)
    update()
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { frame, grid, probe }
}
