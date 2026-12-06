import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { MyelinDriteSummary } from './MyelinDriteSummary'

const MyelinDriteWorkspace = lazy(async () => {
  const module = await import('./MyelinDriteWorkspace')
  return { default: module.MyelinDriteWorkspace }
})

export function registerMyelinDrite(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: MyelinDriteSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: MyelinDriteWorkspace, immersive: true, bare: true }],
  }
}
