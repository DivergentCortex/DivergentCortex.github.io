import { lazy } from 'react'
import type { AreaRegistration } from '../../features/areas/registration'
import library from './library.json'
import { publicSlug } from './publicSlug'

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
      ...library.products.map(item => ({
        path: `${area.route_namespace}/${publicSlug(item)}`,
        title: item.name,
        component: LibraryPage,
      })),
      // An article's sidebar heading and link are its name split in two, so the narrow sidebar shows it in full.
      ...library.articles.map(item => ({
        path: `${area.route_namespace}/${item.id}`,
        title: item.nav_title,
        group: item.nav_group,
        component: LibraryPage,
      })),
      // Technology pages and engineering articles built from their sources (ops/library-publication.mjs).
      ...library.publications.map(item => ({
        path: `${area.route_namespace}/${item.id}`,
        title: item.nav_title,
        group: item.nav_group,
        component: LibraryPage,
      })),
    ],
  }
}
