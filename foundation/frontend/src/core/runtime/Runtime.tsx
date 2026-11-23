import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Suspense, useEffect } from 'react'
import siteConfigModule from 'virtual:cortex-site'
import { ErrorNotice } from '@/core/components/ErrorNotice'
import { AppShell } from '@/core/layout/AppShell'
import { Loader } from '@/core/loading/Loader'
import { navigate, usePath } from './navigation'
import type { SiteConfig } from './siteConfig'

const siteConfig: SiteConfig = siteConfigModule
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1 } } })

/** Loads the site config, registers its pages in the shell and renders the page at the current path. */
export function Runtime() {
  const path = usePath()
  const activePage = siteConfig.pages.find((page) => page.path === path)
  const ActivePage = activePage?.component
  useEffect(() => { document.title = siteConfig.name }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <AppShell siteName={siteConfig.name} pages={siteConfig.pages} activePath={path} onNavigate={navigate}
        context={siteConfig.context} systemTray={siteConfig.systemTray} doors={siteConfig.doors} bare={activePage?.bare}>
        {ActivePage ? (
          <Suspense fallback={<Loader />}>
            <ActivePage />
          </Suspense>
        ) : (
          <ErrorNotice title="Page not found" detail={path} />
        )}
      </AppShell>
    </QueryClientProvider>
  )
}
