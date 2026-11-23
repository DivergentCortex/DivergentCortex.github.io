import type { ComponentProps, CSSProperties, ReactNode } from 'react'
import { Pill, type SurfaceTone } from './DataSurfaces'
import './ChoiceTile.css'

export function CodeSurface({ children }: { children: ReactNode }) {
  return <pre className="cortex-code">{children}</pre>
}

interface TerminalProps {
  label: string
  title: string
  state: string
  tone?: SurfaceTone
  children: ReactNode
  style?: CSSProperties
  stream?: boolean
  bodyProps?: ComponentProps<'div'>
  actions?: ReactNode
}

export function Terminal({ label, title, state, tone = 'quiet', children, style, stream = false, bodyProps, actions }: TerminalProps) {
  return (
    <section className="cortex-terminal" aria-label={label} style={style}>
      <div className="cortex-terminal__bar"><Pill>{title}</Pill><Pill tone={tone}>{state}</Pill></div>
      <div {...bodyProps} className="cortex-terminal__body" data-stream={stream || undefined}>{children}</div>
      {actions !== undefined && <div className="cortex-terminal__bar">{actions}</div>}
    </section>
  )
}
