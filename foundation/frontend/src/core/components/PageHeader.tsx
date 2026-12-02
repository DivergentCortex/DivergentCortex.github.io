import type { ReactNode } from 'react'
import './PageHeader.css'

export interface PageHeaderProps {
  title: string
  description?: string
  /** Lets a short title share its row with the action area. */
  inline?: boolean
  /** Page-wide actions, set at the header's end. */
  actions?: ReactNode
}

export function PageHeader({ title, description, actions, inline = false }: PageHeaderProps) {
  return <header className="cortex-page-header" data-inline={inline || undefined}>
    <div className="cortex-page-header__text">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {actions && <div className="cortex-page-header__actions">{actions}</div>}
  </header>
}
