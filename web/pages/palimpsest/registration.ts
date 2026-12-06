import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { PalimpsestSummary } from './PalimpsestSummary'

const PalimpsestWorkspace = lazy(async () => {
  const module = await import('./PalimpsestWorkspace')
  return { default: module.PalimpsestWorkspace }
})

export function registerPalimpsest(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: PalimpsestSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: PalimpsestWorkspace, immersive: true, bare: true }],
  }
}
