import './PageHeader.css'

export interface PageHeaderProps {
  title: string
  description: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return <header className="cortex-page-header">
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
}
