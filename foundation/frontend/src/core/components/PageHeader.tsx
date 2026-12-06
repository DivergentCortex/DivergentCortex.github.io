import type { ReactNode } from 'react'
import './PageHeader.css'

export interface PageHeaderProps {
  title: string
  description: string
  inline?: boolean
  /** Add clearance when the header sits directly against a workspace edge. */
  inset?: boolean
  /** Page-wide actions, set at the header's end. */
  actions?: ReactNode
}

export function PageHeader({ title, description, inline, inset, actions }: PageHeaderProps) {
  return <header className="cortex-page-header" data-inline={inline || undefined} data-inset={inset || undefined}>
    <div className="cortex-page-header__text">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {actions && <div className="cortex-page-header__actions">{actions}</div>}
  </header>
}
