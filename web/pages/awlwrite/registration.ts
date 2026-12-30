import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import { AwlwriteSummary } from './AwlwriteSummary'

const AwlwriteWorkspace = lazy(async () => {
  const module = await import('./AwlwriteWorkspace')
  return { default: module.AwlwriteWorkspace }
})

export function registerAwlwrite(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: AwlwriteSummary,
    pages: [{ path: area.route_namespace, title: area.display_name, component: AwlwriteWorkspace, immersive: true, bare: true }],
  }
}
