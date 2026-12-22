import { Suspense } from 'react'
import { SiteShell } from '@/core/layout/SiteShell'
import { Loader } from '@/core/loading/Loader'
import { navigate, usePath } from '@/core/runtime/navigation'
import site from '../../config/site.json'
import { ServiceStatus } from './features/library/WorkspaceParts'
import { engramPages } from './routes'

export function EngramWorkspace() {
  const path = usePath()
  const page = engramPages.find(candidate => candidate.path === path) ?? engramPages[0]
  const Page = page.component

  return (
    <SiteShell siteName={site.site.name} doors={site.portal.doors} pages={engramPages}
      sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door}
      currentDoor="engram" currentPage={page.id}
      workspaceScroll={page.id === 'overview' ? 'desktop-panel' : undefined}
      onPage={id => { const next = engramPages.find(candidate => candidate.id === id); if (next) navigate(next.path) }}
      tray={<div className="cortex-tray"><ServiceStatus /></div>}>
      <Suspense fallback={<Loader />}>
        <Page />
      </Suspense>
    </SiteShell>
  )
}
