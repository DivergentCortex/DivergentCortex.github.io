interface PageHeaderProps {
  title: string
  description: string
}

/** The title and description shared by the Palimpsest areas. */
export function PageHeader({ title, description }: PageHeaderProps) {
  return <header style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
    <h1 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '2.25rem', lineHeight: 1.15, color: 'var(--cortex-panel-ink)' }}>{title}</h1>
    <p style={{ margin: 0, color: 'var(--cortex-steel)', maxWidth: '70ch' }}>{description}</p>
  </header>
}
