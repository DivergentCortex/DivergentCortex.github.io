import { Pill, ReadoutCell, type SurfaceTone } from '@/core/components/DataSurfaces'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { Status } from '../library/WorkspaceParts'

export const NOT_REPORTED = 'Unavailable'

function servedState(state: string | null) {
  return servedValueState(state) ?? null
}

export function ServedCount({ value, tone = 'quiet' }: { value: number | null; tone?: SurfaceTone }) {
  return <ReadoutCell tone={tone}>{value}</ReadoutCell>
}

export function ServedStateCount({ value, state, threshold }: {
  value: number | null
  state: string | null
  threshold: number | null
}) {
  return <ReadoutCell valueState={servedState(state) ?? undefined} valueThreshold={threshold?.toString()}>{value}</ReadoutCell>
}

export function ServedState({ value, state }: { value: string | null; state: string | null }) {
  if (value == null) return <RecessedWell valueState="missing">{null}</RecessedWell>
  return <Status tone={servedState(state) ?? 'info'}>{value}</Status>
}

export function ServedStateCell({ value, state }: { value: string | null; state: string | null }) {
  return <ReadoutCell valueState={servedState(state) ?? undefined}>{value}</ReadoutCell>
}

export function ServedText({ value }: { value: string | number | null }) {
  if (value == null || value === '') return <RecessedWell valueState="missing">{null}</RecessedWell>
  return <Pill tone="violet">{value}</Pill>
}

export function ServedFlag({ value }: { value: boolean | null }) {
  if (value == null) return <RecessedWell valueState="missing">{null}</RecessedWell>
  return <Pill tone={value ? 'ok' : 'quiet'}>{value ? 'Yes' : 'No'}</Pill>
}
