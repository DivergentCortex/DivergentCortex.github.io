import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { FORMAT } from '../format/format'
import type { HeadlineRow } from '../data/types'

/** The four headline figures; the governed-operations card leads and names the served date span. */
export function HeadlineFigures({ row }: { row: HeadlineRow }) {
  return (
    <FigureCardGrid label="Headline figures" density="compact">
      <FigureCard tone="sodium" label="governed operations" value={FORMAT.count(row.operations)} detail={`${row.first_operation_date} to ${row.last_operation_date}`} />
      <FigureCard tone="violet" label="agents governed" value={FORMAT.count(row.agents)} />
      <FigureCard tone="violet" label="tool coverage" value={FORMAT.count(row.tools)} detail="governed tools" />
      <FigureCard tone="violet" label="projects governed" value={FORMAT.count(row.projects)} />
    </FigureCardGrid>
  )
}
