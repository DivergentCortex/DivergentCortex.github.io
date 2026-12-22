import type { ReactNode } from 'react'
import type { SurfaceTone } from './DataSurfaces'
import type { ValueState } from './RecessedWell'
import './StateValue.css'

export type { ValueState }

/** The SurfaceTone each served state takes on surfaces that accept a tone rather than a value state. */
export const valueStateTone: Record<ValueState, SurfaceTone> = {
  info: 'quiet', ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical', missing: 'quiet',
}

const VALUE_STATES: readonly ValueState[] = ['info', 'ready', 'good', 'warning', 'critical', 'missing']

/** A served state column read as a ValueState. The view decides the band; this only checks the served word. */
export function servedValueState(served: string | null | undefined): ValueState | undefined {
  return VALUE_STATES.find(state => state === served)
}

/** The ink of each served state, for pieces that take a colour, such as a table cell. */
export const valueStateInk: Record<ValueState, string> = {
  info: 'var(--cortex-text-primary)',
  ready: 'var(--cortex-status-ok)',
  good: 'var(--cortex-status-ok)',
  warning: 'var(--cortex-status-warning)',
  critical: 'var(--cortex-status-critical-bright)',
  missing: 'var(--cortex-steel-bright)',
}

/** A number in its served state's colour. Warning and critical values pulse; ready and good values stay still. */
export function StateValue({ state, children }: { state?: ValueState | null; children: ReactNode }) {
  return <span className="cortex-state-value" data-value-state={state ?? undefined}>{children}</span>
}
