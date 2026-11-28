import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import './BalancedCardGrid.css'

interface BalancedCardGridItemProps extends ComponentProps<'div'> {
  size?: 'normal' | 'wide' | 'compact'
}

export function BalancedCardGridItem({ size = 'normal', ...props }: BalancedCardGridItemProps) {
  return <div {...props} data-size={size} />
}

function columnsFor(items: Element[], capacity: number): number {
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

export function BalancedCardGrid({ children }: { children: ReactNode }) {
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
  }, [children])

  return <div ref={frame} className="cortex-balanced-card-frame">
    <div ref={probe} className="cortex-balanced-card-probe" aria-hidden="true" />
    <div ref={grid} className="cortex-balanced-card-grid">{children}</div>
  </div>
}
