import type { ComponentProps, ReactNode } from 'react'
import { SectionHeader } from '../components/SectionHeader'
import './Page.css'

/** A page's main column: one inset and one gap between its header, strips and sections, on every page. */
export function Page({ className, ...props }: ComponentProps<'main'>) {
  return <main {...props} className={className ? `cortex-page ${className}` : 'cortex-page'} />
}

interface PageSectionProps extends Omit<ComponentProps<'section'>, 'title'> {
  title: string
  /** Served facts about the whole section (a count, a database name), drawn as wells beside the title. */
  meta?: ReactNode
  /** Opens the section's help dialog. */
  onInfo?: () => void
  /** Controls that act on the whole section, at the end of the header row. */
  actions?: ReactNode
}

/** A titled block of a page: the Foundation section header over its cards or rows. */
export function PageSection({ title, meta, onInfo, actions, children, className, ...props }: PageSectionProps) {
  return (
    <section {...props} aria-label={props['aria-label'] ?? title} className={className ? `cortex-page-section ${className}` : 'cortex-page-section'}>
      <SectionHeader title={title} meta={meta} onInfo={onInfo} actions={actions} />
      {children}
    </section>
  )
}
