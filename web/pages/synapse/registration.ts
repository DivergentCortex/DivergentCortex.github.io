import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { SynapseSummary } from './SynapseSummary'
const SynapseWorkspace = lazy(() => import('./SynapseWorkspace').then(module => ({ default: module.SynapseWorkspace })))

export function registerSynapse(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: SynapseSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: SynapseWorkspace, immersive: true, bare: true }],
  }
}
