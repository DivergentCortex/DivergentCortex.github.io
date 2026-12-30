import type { SiteShellPage } from '@/core/layout/SiteShell'

/** LinchMoot's own virtual sub-pages. Each is reached through the `?open=` query parameter inside the one /linchmoot route, not a route of its own. */
export const linchmootPages: readonly SiteShellPage[] = [
  { id: 'watch', title: 'Plexus' },
  { id: 'fleet', title: 'Fleet' },
  { id: 'tasks', title: 'Tasks' },
  { id: 'advisor', title: 'Advisor' },
  { id: 'roadmap', title: 'Roadmap' },
  { id: 'performance', title: 'Agent performance' },
  { id: 'requests', title: 'Requests & research' },
  { id: 'settings', title: 'Settings' },
  { id: 'system', title: 'System' },
]
