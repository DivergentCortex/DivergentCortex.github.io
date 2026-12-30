import type { ReactNode } from 'react'
import { ContentState } from '@/core/components/ContentState'
import { FiguresDialog } from '@/core/components/FiguresDialog'
import { WorkspaceSection } from '@/core/layout/Workspace'
import type { AwlwriteView } from '../data/useAwlwriteView'

/** One panel on the aWlWrite page: loading, failure, empty and incomplete states come from Foundation, the rows from the served view. */
export function ViewSection<Row>({ title, caption, view, wide = false, surface, figures, children }: {
  title: string
  caption?: string
  view: AwlwriteView<Row>
  wide?: boolean
  surface?: 'panel' | 'atmospheric'
  /** For a panel whose face is a chart: the served figures its Figures key opens, and what the chart shows. */
  figures?: { shows: string; table: (rows: Row[]) => ReactNode }
  children: (rows: Row[]) => ReactNode
}) {
  const actions = figures && !view.failure && view.rows && view.rows.length > 0
    ? <FiguresDialog title={title} description={figures.shows}>{figures.table(view.rows)}</FiguresDialog> : undefined
  return (
    <WorkspaceSection title={title} caption={caption} wide={wide} surface={surface} actions={actions}>
      {view.failure ? <ContentState status="error" detail={view.failure} onRetry={view.retry} /> :
        view.pending || !view.rows ? <ContentState status="loading" /> :
          view.rows.length === 0 ? <ContentState status="empty" /> :
            <>
              {!view.complete && <ContentState status="stale" detail="The service reported an incomplete result." />}
              {children(view.rows)}
            </>}
    </WorkspaceSection>
  )
}
