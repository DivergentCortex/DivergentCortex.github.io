import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from 'react'
import './BalancedCardGrid.css'

interface BalancedCardGridItemProps extends ComponentProps<'div'> {
  size?: 'normal' | 'wide'
}

export function BalancedCardGridItem({ size = 'normal', ...props }: BalancedCardGridItemProps) {
  return <div {...props} data-size={size} />
}

function columnsFor(items: Element[], capacity: number): number {
  for (let columns = capacity; columns > 1; columns -= 1) {
    let occupied = 0
    let cards = 0
    let valid = true
    for (const item of items) {
      const span = columns >= 4 && item.getAttribute('data-size') === 'wide' ? 2 : 1
      if (occupied + span > columns) {
        if (cards === 1) valid = false
        occupied = 0
        cards = 0
      }
      occupied += span
      cards += 1
    }
    if (cards === 1 && items.length > 1) valid = false
    if (valid) return columns
  }
  return 1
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
      surface.dataset.wideEnabled = columns >= 4 ? 'true' : 'false'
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
