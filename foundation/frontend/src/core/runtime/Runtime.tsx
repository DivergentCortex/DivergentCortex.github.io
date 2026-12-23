import { HydrationBoundary, QueryClient, QueryClientProvider, type DehydratedState } from '@tanstack/react-query'
import { Suspense, useEffect } from 'react'
import siteConfigModule from 'virtual:cortex-site'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { AppShell } from '@/core/layout/AppShell'
import { Loader } from '@/core/loading/Loader'
import { navigate, replace, ServerPathContext, usePath } from './navigation'
import { SiteConfigContext, type SiteConfig } from './siteConfig'

const siteConfig: SiteConfig = siteConfigModule
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } })

/** Loads the site config, registers its pages in the shell and renders the page at the current path. A prerender passes `path` and any preloaded `client`. */
export function Runtime({ path: serverPath, client, dehydratedState }: {
  path?: string
  client?: QueryClient
  dehydratedState?: DehydratedState | null
}) {
  const path = usePath(serverPath)
  const activeClient = client ?? queryClient
  const activePage = siteConfig.pages.find((page) => page.path === path)
  const redirectTarget = activePage?.redirect
  const ActivePage = activePage?.component
  const Scene = activePage?.shell?.scene
  const pageTitle = activePage?.documentTitle
  // Each route's built HTML carries its own title; the site name is only the fallback unless the route sets documentTitle.
  useEffect(() => {
    if (pageTitle) document.title = pageTitle
    else if (!document.title.trim()) document.title = siteConfig.name
  }, [pageTitle])
  useEffect(() => { if (redirectTarget) replace(redirectTarget) }, [redirectTarget])

  if (redirectTarget) {
    return (
      <QueryClientProvider client={activeClient}>
        <SiteConfigContext.Provider value={siteConfig}>
          <Loader />
        </SiteConfigContext.Provider>
      </QueryClientProvider>
    )
  }

  return (
    <QueryClientProvider client={activeClient}>
      <HydrationBoundary state={dehydratedState}>
        <ServerPathContext.Provider value={serverPath}>
          <SiteConfigContext.Provider value={siteConfig}>
            <AppShell siteName={siteConfig.name} pages={siteConfig.pages} activePath={path} onNavigate={navigate}
              context={siteConfig.context} systemTray={siteConfig.systemTray} doors={siteConfig.doors} bare={activePage?.bare}
              seamless={activePage?.shell?.seamless} brandMark={activePage?.shell?.brandMark}
              focusableWorkspace={activePage?.shell?.focusableWorkspace} homePath={activePage?.shell?.homePath}
              operatorBar={activePage?.shell?.operatorBar}
              scene={Scene && <Suspense fallback={null}><Scene /></Suspense>}>
              {ActivePage ? (
                <Suspense fallback={<Loader />}>
                  <ActivePage />
                </Suspense>
              ) : (
                <ErrorNotice title="Page not found" detail={path} />
              )}
            </AppShell>
          </SiteConfigContext.Provider>
        </ServerPathContext.Provider>
      </HydrationBoundary>
    </QueryClientProvider>
  )
}
