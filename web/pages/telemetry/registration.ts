import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { TelemetrySummary } from './TelemetrySummary'

const TelemetryWorkspace = lazy(async () => {
  const module = await import('./TelemetryWorkspace')
  return { default: module.TelemetryWorkspace }
})

export function registerTelemetry(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: TelemetrySummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: TelemetryWorkspace, immersive: true, bare: true }],
  }
}
