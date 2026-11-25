import { Pill } from '../../../../../foundation/frontend/src/core/components/DataSurfaces'

interface FleetHealthCapture {
  ok?: boolean
  server_time?: string | null
  health_status?: {
    overall?: string | null
    tasks?: { rework?: number | null }
    thread?: { unresolved?: number | null }
  }
}

export function CapturedHealth({ health }: { health: unknown }) {
  const capture = health as FleetHealthCapture | null | undefined
  const overall = capture?.health_status?.overall
  const server_time = capture?.server_time
  if (capture?.ok !== true || !overall || !server_time) {
    return <Pill title="This sample does not include a timestamped fleet health response.">Health data unavailable</Pill>
  }

  const rework = capture.health_status?.tasks?.rework
  const unresolved = capture.health_status?.thread?.unresolved
  const reasons = rework != null && unresolved != null
    ? `${rework} rework tasks, ${unresolved} unresolved thread entries`
    : 'Reason not reported'
  return <Pill title={`Historical fleet health, not live. ${reasons}.`}>Captured {server_time} | {overall}: {reasons}</Pill>
}
