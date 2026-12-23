import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { engramPages } from './routes'

const EngramSummary = lazy(async () => ({ default: (await import('./features/library/WorkspaceParts')).ServiceStatus }))
const EngramWorkspace = lazy(async () => ({ default: (await import('./EngramWorkspace')).EngramWorkspace }))

export function registerEngram(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: EngramSummary,
    pages: engramPages.map(page => ({ path: page.path, title: page.title, component: EngramWorkspace, immersive: true, bare: true })),
  }
}
