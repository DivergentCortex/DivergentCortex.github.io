import { lazy } from 'react'
import { initBrowserLog } from '@modules/tslogger/browser'
import type { SiteConfig } from '@/core/runtime/siteConfig'
import site from './config/site.json'
import { areas } from './area_registry'
import { doors } from './pages/portal/doors'

if (!import.meta.env.VITE_SHOWCASE) initBrowserLog({ endpoint: '/api/client-log' })

const siteConfig = {
  name: site.site.name,
  context: site.site.context,
  doors: doors.map((door) => ({ id: door.id, name: door.display_name, href: door.href, light: door.light })),
  systemTray: import.meta.env.DEV ? 'Development' : undefined,
  pages: [
    {
      path: '/',
      title: 'Portal',
      component: lazy(() => import('./pages/portal/PortalPage')),
      bare: true,
    },
    // The portal's source lives in pages/portal/, but it's served at '/', not '/portal/'. These send
    // anyone who guesses the folder name as a URL to the real route instead of a 404.
    { path: '/portal', title: 'Portal', redirect: '/' },
    // bare keeps this second spelling out of the shell sidebar, which lists one Portal link.
    { path: '/portal/', title: 'Portal', redirect: '/', bare: true },
    {
      path: '/overview',
      title: 'Overview',
      group: 'Site',
      component: lazy(() => import('./pages/overview/OverviewPage')),
    },
    ...(import.meta.env.DEV ? [{
      path: '/examples',
      title: 'Components',
      group: 'Foundation',
      component: lazy(() => import('./pages/examples/ExamplesPage')),
    }, {
      path: '/examples/charts',
      title: 'Charts',
      group: 'Foundation',
      component: lazy(() => import('./pages/examples/CinematicExamplesPage')),
    }] : []),
    ...areas.flatMap((area) => area.pages),
  ],
} satisfies SiteConfig

export default siteConfig
