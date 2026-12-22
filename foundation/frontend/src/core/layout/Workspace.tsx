import type { ReactNode } from 'react'
import { RecessedWell } from '../components/RecessedWell'
import { Hero, type HeroProps } from './Hero'
import './Workspace.css'

export function Workspace({ title, description, hero, children, dataDense = false, density, singleColumn = false }: {
  title: string
  description?: string
  /** Opens the page with its title and description over full-bleed media instead of the plain heading. */
  hero?: Pick<HeroProps, 'media' | 'actions' | 'lead'>
  children: ReactNode
  dataDense?: boolean
  density?: 'dashboard'
  /** Keep the reading order vertical when individual bands manage their own columns. */
  singleColumn?: boolean
}) {
  const classes = [
    'cortex-workspace',
    dataDense ? 'cortex-workspace--data' : '',
    density === 'dashboard' ? 'cortex-workspace--dashboard' : '',
  ].filter(Boolean).join(' ')
  return <div className={classes} data-single-column={singleColumn || undefined}>
    {hero
      ? <Hero title={title} description={description} {...hero} />
      : <header className="cortex-workspace__heading"><h1>{title}</h1>{description && <p>{description}</p>}</header>}
    {children}
  </div>
}

/**
 * A horizontal row of related panels in a dashboard workspace; `grow` claims the remaining viewport height for a bounded table or ledger.
 * With `scroll`, a growing band is the desktop scroll region for everything under the fixed figures; narrow screens flow naturally.
 */
export function WorkspaceBand({ children, columns, grow = false, scroll = false }: {
  children: ReactNode
  columns?: 2 | 3 | 'summary' | 'governance'
  grow?: boolean
  scroll?: boolean
}) {
  return (
    <div className={grow ? 'cortex-workspace-band cortex-workspace-band--grow' : 'cortex-workspace-band'}
      data-columns={columns !== undefined ? String(columns) : undefined}
      data-scroll={scroll || undefined} tabIndex={scroll ? 0 : undefined}>
      {children}
    </div>
  )
}

/** Side-by-side pairing inside a panel, such as compact figures beside a chart or paired charts. */
export function WorkspaceSplit({ children, ratio = 'even' }: { children: ReactNode; ratio?: 'even' | 'figuresChart' }) {
  return <div className="cortex-workspace-split" data-ratio={ratio}>{children}</div>
}

/** A panel on the workspace. `surface` is `panel` (the raised card, default; `contained` is its older name) or `atmospheric` for no card at all. */
export function WorkspaceSection({ title, caption, actions, children, wide = false, surface = 'panel' }: { title: string; caption?: ReactNode; actions?: ReactNode; children: ReactNode; wide?: boolean; surface?: 'panel' | 'atmospheric' | 'contained' }) {
  return (
    <section className={`cortex-workspace__section${wide ? ' cortex-workspace__section--wide' : ''}${surface === 'atmospheric' ? ' cortex-workspace__section--atmospheric' : ''}`} aria-label={title}>
      <div className="cortex-workspace__section-head">
        <div className="cortex-workspace__section-titles">
          <h2>{title}</h2>
          {caption && <span className="cortex-workspace__section-caption">{typeof caption === 'string' ? <RecessedWell>{caption}</RecessedWell> : caption}</span>}
        </div>
        {actions && <div className="cortex-workspace__section-actions">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

export function ControlRow({ children }: { children: ReactNode }) {
  return <div className="cortex-control-row">{children}</div>
}

export function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return <div className="cortex-field"><label htmlFor={htmlFor}>{label}</label>{children}</div>
}
