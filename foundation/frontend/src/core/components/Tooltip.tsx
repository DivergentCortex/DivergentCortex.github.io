import { useCallback, useState } from 'react'
import type { ReactElement } from 'react'
import { Tooltip as Primitive } from 'radix-ui'
import './Tooltip.css'

export function Tooltip({ text, children }: { text: string; children: ReactElement }) {
  const [offset, setOffset] = useState<number>()
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (node) setOffset(Number.parseFloat(getComputedStyle(node).getPropertyValue('--cortex-space-xs')))
  }, [])
  return <Primitive.Provider><Primitive.Root>
    <Primitive.Trigger asChild>{children}</Primitive.Trigger>
    <Primitive.Portal><Primitive.Content ref={measure} className="cortex-tooltip" sideOffset={offset}>
      {text}
    </Primitive.Content></Primitive.Portal>
  </Primitive.Root></Primitive.Provider>
}

/** Chart vendors receive a safe DOM surface, never interpolated HTML. */
export function tooltipSurface(lines: readonly string[], wrapColumns = false): HTMLElement {
  const surface = document.createElement('div')
  surface.className = 'cortex-tooltip'
  if (wrapColumns) surface.dataset.wrap = 'columns'
  for (const line of lines) {
    const entry = document.createElement('div')
    entry.textContent = line
    surface.append(entry)
  }
  return surface
}
