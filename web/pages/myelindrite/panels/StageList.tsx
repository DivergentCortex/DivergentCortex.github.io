import type { StageRow } from '../data/types'

interface StageListProps { stages: StageRow[]; provider: string | null; live?: boolean }

/** The stepper that carries launch progress: mark by state, name, value. */
export function StageList({ stages, provider, live = false }: StageListProps) {
  return (
    <ol className="cortex-readiness" aria-live={live ? 'polite' : undefined}>
      {stages.map(stage => (
        <li key={stage.stage_name} className="cortex-readiness__step" data-state={stage.stage_state}>
          <span className="cortex-readiness__mark" />
          <span className="cortex-readiness__name">{stage.stage_name}</span>
          <span className="cortex-readiness__value">{stage.stage_state === 'pending' ? 'Waiting' : stage.stage_state === 'active' ? 'In progress...' : stage.stage_value || (stage.stage_name === 'Provider started' ? provider ?? '' : '')}</span>
        </li>
      ))}
    </ol>
  )
}
