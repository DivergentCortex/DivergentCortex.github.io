import type { ReactNode } from 'react'
import './Workspace.css'

export function Workspace({ title, description, children, dataDense = false }: { title: string; description?: string; children: ReactNode; dataDense?: boolean }) {
  return <div className={`cortex-workspace${dataDense ? ' cortex-workspace--data' : ''}`}><header className="cortex-workspace__heading"><h1>{title}</h1>{description && <p>{description}</p>}</header>{children}</div>
}

/** A panel on the workspace. `surface` is `panel` (the raised card, default; `contained` is its older name) or `atmospheric` for no card at all. */
export function WorkspaceSection({ title, caption, actions, children, wide = false, surface = 'panel' }: { title: string; caption?: ReactNode; actions?: ReactNode; children: ReactNode; wide?: boolean; surface?: 'panel' | 'atmospheric' | 'contained' }) {
  return (
    <section className={`cortex-workspace__section${wide ? ' cortex-workspace__section--wide' : ''}${surface === 'atmospheric' ? ' cortex-workspace__section--atmospheric' : ''}`} aria-label={title}>
      <div className="cortex-workspace__section-head">
        <div className="cortex-workspace__section-titles">
          <h2>{title}</h2>
          {caption && <span className="cortex-workspace__section-caption">{caption}</span>}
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
