import { Button } from '@/core/components/Button'
import { ControlRow } from '@/core/layout/Workspace'
import { navigate } from '@/core/runtime/navigation'
import type { AreaRegistration } from './registration'

export function AreaSummary({ area }: { area: AreaRegistration }) {
  const Summary = area.Summary
  return (
    <>
      <Summary />
      <ControlRow><Button variant="quiet" onClick={() => navigate(area.route_namespace)}>Open {area.display_name}</Button></ControlRow>
    </>
  )
}
