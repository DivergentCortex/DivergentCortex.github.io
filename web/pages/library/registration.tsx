import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import library from './library.json'

const LibraryPage = lazy(() => import('./LibraryPage'))

function LibrarySummary() {
  return <p>{library.description}</p>
}

export function registerLibrary(area: Pick<AreaRegistration, 'id' | 'display_name' | 'route_namespace'>): AreaRegistration {
  return {
    ...area,
    Summary: LibrarySummary,
    pages: [
      { path: area.route_namespace, title: area.display_name, component: LibraryPage },
      ...[...library.products, ...library.articles].map(item => ({
        path: `${area.route_namespace}/${item.id}`,
        title: item.name,
        component: LibraryPage,
      })),
    ],
  }
}
