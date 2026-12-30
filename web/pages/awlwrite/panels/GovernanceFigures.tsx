import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import { FORMAT } from '../format/format'
import type { ManifestsRow } from '../data/types'

const FIGURES = [
  { field: 'manifests', label: 'review manifests', tone: 'violet' },
  { field: 'applied_edits', label: 'applied edits', tone: 'ok' },
  { field: 'rebased_edits', label: 'rebased edits', tone: 'violet' },
  { field: 'conflicts', label: 'conflicts', tone: 'violet' },
  { field: 'recoveries', label: 'recoveries', tone: 'violet' },
  { field: 'tasks', label: 'tasks covered', tone: 'violet' },
] as const satisfies readonly { field: keyof ManifestsRow; label: string; tone: string }[]

/** The served review-manifest counts, one figure card each. */
export function GovernanceFigures({ row }: { row: ManifestsRow }) {
  return (
    <FigureCardGrid label="Resource governance" density="compact">
      {FIGURES.map(({ field, label, tone }) => <FigureCard key={field} label={label} value={FORMAT.count(row[field])} tone={tone} />)}
    </FigureCardGrid>
  )
}
