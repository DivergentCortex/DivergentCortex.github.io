import type { ReactNode } from 'react'
import './PageHeader.css'

export interface PageHeaderProps {
  title: string
  description: string
  /** Page-wide actions, set at the header's end. */
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return <header className="cortex-page-header">
    <div className="cortex-page-header__text">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
    {actions && <div className="cortex-page-header__actions">{actions}</div>}
  </header>
}
