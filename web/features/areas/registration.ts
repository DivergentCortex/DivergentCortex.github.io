import type { ComponentType } from 'react'
import type { SitePage } from '@/core/runtime/siteConfig'

export interface AreaRegistration {
  id: string
  display_name: string
  route_namespace: string
  Summary: ComponentType
  pages: readonly SitePage[]
}
