import type { SiteShellPage } from '@/core/layout/SiteShell'
import pageText from './config/page-text.json'

const screens = pageText.screens as Record<string, { title: string }>

/** Palimpsest's own board areas, shown as the page tray inside the one /palimpsest route, not a route of their own. */
export const palimpsestPages: readonly SiteShellPage[] = [
  { id: 'usage', title: screens.usage?.title ?? 'Usage' },
  { id: 'quotas', title: screens.quotas?.title ?? 'Quotas' },
  { id: 'forensics', title: screens.forensics?.title ?? 'Forensics' },
  { id: 'archive', title: screens.archive?.title ?? 'Archive' },
  { id: 'pipeline', title: screens.pipeline?.title ?? 'Pipeline' },
  { id: 'system', title: screens.system?.title ?? 'System' },
]
