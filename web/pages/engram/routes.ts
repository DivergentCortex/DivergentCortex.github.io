import { lazy } from 'react'

export const engramPages = [
  { id: 'overview', path: '/engram', title: 'Overview', component: lazy(() => import('./pages/OverviewPage')) },
  { id: 'library', path: '/engram/library', title: 'Library', component: lazy(() => import('./pages/LibraryPage')) },
  { id: 'knowledge', path: '/engram/knowledge', title: 'Knowledge', component: lazy(() => import('./pages/KnowledgePage')) },
  { id: 'relationships', path: '/engram/relationships', title: 'Relationships', component: lazy(() => import('./pages/RelationshipsPage')) },
  { id: 'processing', path: '/engram/processing', title: 'Processing', component: lazy(() => import('./pages/ProcessingPage')) },
  { id: 'audit', path: '/engram/audit', title: 'Knowledge Audit', component: lazy(() => import('./pages/AuditPage')) },
  { id: 'search', path: '/engram/search', title: 'Search', component: lazy(() => import('./pages/SearchPage')) },
  { id: 'settings', path: '/engram/settings', title: 'Settings', component: lazy(() => import('./pages/SettingsPage')) },
]
