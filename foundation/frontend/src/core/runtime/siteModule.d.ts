/** The site's SiteConfig, resolved by the site's own Vite entry (see createViteConfig.ts). */
declare module 'virtual:cortex-site' {
  import type { SiteConfig } from '@/core/runtime/siteConfig'

  const siteConfig: SiteConfig
  export default siteConfig
}
