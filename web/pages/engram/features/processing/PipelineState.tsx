import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { VerdictCard } from '@/core/components/VerdictCard'
import { ControlRow } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import type { ProcessingState } from './api'

export function PipelineKind({ state }: { state: ProcessingState }) {
  const tone = servedValueState(state.kind_state)
  return <Status tone={tone ?? 'missing'}>
    {tone && tone !== 'missing' ? state.kind : state.kind + ': status unavailable'}
  </Status>
}

export function PipelineState({ state, serviceVersion, viewVersion }: {
  state: ProcessingState
  serviceVersion: string | null
  viewVersion?: string | null
}) {
  return <VerdictCard title="Pipeline state"
    state={servedValueState(state.kind_state) ?? 'missing'}
    answer={state.answer ?? state.kind}
    summary={state.explanation ?? undefined}
    headingLevel={2}>
    <ControlRow>
      <RecessedWell>{state.waiting_on_stage ? 'Waiting on ' + state.waiting_on_stage : 'Waiting stage unavailable'}</RecessedWell>
      {serviceVersion && <RecessedWell>Service release {serviceVersion}</RecessedWell>}
      {viewVersion && <RecessedWell>State read version {viewVersion}</RecessedWell>}
      {state.log_target && <RecessedWell>Transitions: {state.log_target}</RecessedWell>}
    </ControlRow>
  </VerdictCard>
}
