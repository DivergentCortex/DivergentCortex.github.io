import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { AxonSummary } from './AxonSummary'

const AxonWorkspace = lazy(async () => {
  const module = await import('./AxonWorkspace')
  return { default: module.AxonWorkspace }
})

export function registerAxon(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: AxonSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: AxonWorkspace, immersive: true, bare: true }],
  }
}
