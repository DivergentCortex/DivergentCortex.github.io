/** The site's SiteConfig, resolved by the site's own Vite entry (see createViteConfig.ts). */
declare module 'virtual:cortex-site' {
  import type { SiteConfig } from '@/core/runtime/siteConfig'

  const siteConfig: SiteConfig
  export default siteConfig
}

/** The site's named request and proxy route catalog, resolved by the site's own Vite entry. */
declare module 'virtual:cortex-api' {
  import type { ApiRequestCatalog } from '@/core/runtime/apiRequests'

  const apiCatalog: ApiRequestCatalog
  export default apiCatalog
}
