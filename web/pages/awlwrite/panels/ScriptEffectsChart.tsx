import { CartesianChart } from '@/core/charts/cartesian/CartesianChart'
import { ContentState } from '@/core/components/ContentState'
import type { AwlwriteView } from '../data/useAwlwriteView'
import type { ScriptEffectPathsRow } from '../data/types'

const EFFECT_COLUMNS = { category: 'effect', value: 'paths' } as const

/** The paths scripts touched, by effect, drawn inside the panel that holds it. Failure, loading and empty states come from Foundation. */
export function ScriptEffectsChart({ view }: { view: AwlwriteView<ScriptEffectPathsRow> }) {
  if (view.failure) return <ContentState status="error" detail={view.failure} onRetry={view.retry} />
  if (view.pending || !view.rows) return <ContentState status="loading" />
  if (view.rows.length === 0) return <ContentState status="empty" />
  return <CartesianChart rows={view.rows} columns={EFFECT_COLUMNS} units="paths" plot="bars" sizing="compact" colorBy="category" label="Paths touched by scripts, by effect." />
}
