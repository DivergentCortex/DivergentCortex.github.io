import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { LinchMootSummary } from './LinchMootSummary'
const LinchMootWorkspace = lazy(() => import('./LinchMootWorkspace').then(module => ({ default: module.LinchMootWorkspace })))

export function registerLinchMoot(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: LinchMootSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: LinchMootWorkspace, immersive: true, bare: true }],
  }
}
