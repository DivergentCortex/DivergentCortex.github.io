import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { escape, publicationPages } from './library-publication.mjs'

const requireFromScript = createRequire(import.meta.url)
const { joinPath } = requireFromScript('../_modules/js/jspaths')
const { loadProjectPaths } = requireFromScript('../_modules/js/jspaths/load-project-paths')
const { initLog, log } = requireFromScript('../_modules/js/jslogger')
const { WEB } = loadProjectPaths(fileURLToPath(import.meta.url))
const SHOWCASE_LOG_NAME = 'divergentcortex.showcase.build'
const LOG_INITIALIZED_SYMBOL = Symbol.for('divergentcortex.showcase.build.log_initialized')

export function ensureShowcaseBuildLog(startPath = fileURLToPath(import.meta.url)) {
  if (!globalThis[LOG_INITIALIZED_SYMBOL]) {
    initLog(SHOWCASE_LOG_NAME, false, 'default', { start: startPath })
    globalThis[LOG_INITIALIZED_SYMBOL] = true
  }
}

function publicCatalog() {
  ensureShowcaseBuildLog()
  const path = joinPath(WEB, 'pages', 'library', 'library.public.json')
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (error) {
    log(`Public Library catalog could not be read: ${error.message}`, 'error')
    throw error
  }
}

export const libraryPublications = () => Object.fromEntries(publicationPages(publicCatalog()).map(page => [page.id, page]))

const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`
const articleRoute = item => `/library/${item.id}/`
const listOf = items => '<ul>' + items.map(item => `<li>${link(articleRoute(item), item.name)}: ${escape(item.intro)}</li>`).join('') + '</ul>'
const trail = (...rest) => [{ name: 'Divergent Cortex', route: '/' }, { name: 'Library', route: '/library/' }, ...rest]
const breadcrumbHtml = items => `<nav aria-label="Breadcrumb"><ol>${items.map((item, i) => `<li>${i === items.length - 1 ? `<span aria-current="page">${escape(item.name)}</span>` : link(item.route, item.name)}</li>`).join('')}</ol></nav>`

export function libraryPages() {
  const library = publicCatalog()
  const publications = publicationPages(library)
  const author = `<p>Created and engineered by ${escape(library.author.name)}.</p>`
  const pages = {
    '/library/': {
      title: 'Library | Divergent Cortex',
      description: library.description,
      html: `<main>${breadcrumbHtml(trail())}<h1>${escape(library.title)}</h1><p>${escape(library.description)}</p><h2>${escape(library.overview.title)}</h2><p>${escape(library.overview.text)}</p><h2>Engineering</h2>${listOf(library.articles)}<h2>Technology</h2>${listOf(publications)}${author}<p>${link('/', 'Return to portal')}</p></main>`,
      author: library.author.name,
      schema: { type: 'CollectionPage', name: library.title },
      breadcrumbs: trail(),
    },
  }
  for (const item of library.articles) {
    const route = articleRoute(item)
    const crumbs = trail({ name: item.name, route })
    const sections = item.sections.map(([title, body]) => `<section><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('')
    pages[route] = {
      title: `${item.name} | ${item.subtitle} | Divergent Cortex`,
      description: item.intro,
      html: `<main>${breadcrumbHtml(crumbs)}<h1>${escape(item.name)}</h1><p>${escape(item.subtitle)}</p><p>${escape(item.intro)}</p>${sections}<h2>Current scope</h2><p>${escape(item.status)}</p>${author}<p>${link('/library/', 'Library home')}</p></main>`,
      author: library.author.name,
      schema: { type: 'TechArticle', name: item.name, about: item.subtitle },
      breadcrumbs: crumbs,
    }
  }
  for (const page of publications) {
    const route = articleRoute(page)
    pages[route] = {
      title: `${page.name} | ${page.subtitle} | Divergent Cortex`,
      description: page.intro,
      author: library.author.name,
      schema: { type: 'WebPage', name: page.name, about: page.subtitle },
      breadcrumbs: trail({ name: page.name, route }),
    }
  }
  return pages
}

export function discoveryFiles(origin) {
  return { 'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', origin).href}\n` }
}
