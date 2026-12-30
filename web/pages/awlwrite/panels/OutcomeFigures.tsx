import { FigureCard, FigureCardGrid } from '@/core/components/FigureCard'
import type { SurfaceTone } from '@/core/components/DataSurfaces'
import { FORMAT } from '../format/format'
import type { ByOutcomeRow } from '../data/types'

export const OUTCOME_TONE: Readonly<Record<string, SurfaceTone>> = {
  APPLIED: 'ok',
  REFUSED: 'warning',
  CONFLICT: 'critical',
  PARTIAL: 'warning',
  REBASED: 'violet',
  OBSERVED: 'quiet',
}

/** One figure card per served authorization outcome, in served order, toned by the outcome's name. */
export function OutcomeFigures({ rows }: { rows: readonly ByOutcomeRow[] }) {
  return (
    <FigureCardGrid label="Authorization outcomes" density="compact">
      {rows.map(row => <FigureCard key={row.status} label={row.status.toLowerCase()} value={FORMAT.count(row.operations)} tone={OUTCOME_TONE[row.status] ?? 'quiet'} />)}
    </FigureCardGrid>
  )
}
