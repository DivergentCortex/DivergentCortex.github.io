import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { referenceHtml } from '../web/pages/library/workspace/flowReference.js'
import { publicationHtml, publicationPages } from './library-publication.mjs'

const library = JSON.parse(readFileSync(new URL('../web/pages/library/library.json', import.meta.url), 'utf8'))
// The Flow Storm engine attaches itself to globalThis; its markdown renders the configs' text.
createRequire(import.meta.url)('../web/pages/library/flow-storm/flow-storm.js')
const { markdown } = globalThis.FlowStorm
/** Publications resolved for the React page, keyed by id (see library-publication.mjs). */
export const libraryPublications = () => Object.fromEntries(publicationPages().map(page => [page.id, page]))
const productConfig = item => JSON.parse(readFileSync(new URL(`../web/pages/library/flow-storm/configs/${item.workspace.config}`, import.meta.url), 'utf8'))

/** A product's highlights: its at-a-glance sections, or for a workspace product its domain introductions. */
export function highlights(item) {
  if (!item.workspace || item.workspace.placement === 'article') return item.sections.map(([title, body]) => ({ title, html: `<p>${escape(body)}</p>` }))
  const byTitle = new Map()
  for (const domain of Object.values(productConfig(item).domains)) {
    if (!domain.detail?.body) continue
    const title = domain.detail.meta ?? domain.label
    byTitle.set(title, (byTitle.get(title) ?? '') + markdown(domain.detail.body))
  }
  return [...byTitle].map(([title, html]) => ({ title, html }))
}

/** Each workspace config's technical reference as HTML, built in Node so the page never waits for the engine. */
export function libraryReferences() {
  return Object.fromEntries([...library.products, ...library.articles, ...library.publications].filter(item => item.workspace)
    .map(item => [item.workspace.config, referenceHtml(productConfig(item), { markdown, headingLevel: 3 })]))
}

/** A workspace product's article: its workflows by name, then the whole technical reference from its one config, folded. */
function workspaceHtml(item) {
  const config = productConfig(item)
  const workflows = '<ul>' + item.workspace.workflows.map(w => `<li>${link(`/library/${item.id}/${w.id === item.workspace.workflows[0].id ? '' : '?workflow=' + w.id}`, w.label)}</li>`).join('') + '</ul>'
  return `<h2>Explore the engineering system</h2>${workflows}<details><summary>Technical reference</summary>${referenceHtml(config, { markdown, headingLevel: 2 })}</details>`
}
const entries = [...library.products, ...library.articles]
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`
const articleRoute = item => `/library/${item.id}/`
const listOf = items => '<ul>' + items.map(item => `<li>${link(articleRoute(item), item.name)}: ${escape(item.intro)}</li>`).join('') + '</ul>'
const publications = publicationPages()
const byKind = (...kinds) => publications.filter(item => kinds.includes(item.kind))
/** A Library page's trail back to the Library, as visible links and for structured data. */
const trail = (...rest) => [{ name: 'Divergent Cortex', route: '/' }, { name: 'Library', route: '/library/' }, ...rest]
export const breadcrumbHtml = items => `<nav aria-label="Breadcrumb"><ol>${items.map((item, i) => `<li>${i === items.length - 1 ? `<span aria-current="page">${escape(item.name)}</span>` : link(item.route, item.name)}</li>`).join('')}</ol></nav>`
const author = () => `<p>Created and engineered by ${escape(library.author.name)}.</p>`

function detailHtml(detail) {
  if (!detail) return ''
  const items = entries => entries.map(item => `<section><h3>${escape(item.title)}</h3><p>${escape(item.text)}</p>${item.points?.length ? '<ul>' + item.points.map(point => '<li>' + escape(point) + '</li>').join('') + '</ul>' : ''}</section>`).join('')
  return `<section><h2>Problem and system relationships</h2><p>${escape(detail.problem)}</p><p>${escape(detail.purpose)}</p><p>${escape(detail.fits)}</p></section><h2>Architecture</h2>${items(detail.architecture)}<h2>Engineering decisions</h2>${items(detail.engineering)}<h2>Capabilities</h2>${items(detail.capabilities)}<h2>Practical scenarios</h2>${items(detail.scenarios)}${detail.also ? '<p>' + escape(detail.also) + '</p>' : ''}<h2>How it differs</h2><p>${escape(detail.differs)}</p><h2>Implementation status</h2><p>${escape(detail.status)}</p><h2>Explore the demonstration</h2><p>${escape(detail.try)}</p>${detail.explore.map(item => `<section><h3>${link(item.href, item.title)}</h3><p>${escape(item.text)}</p></section>`).join('')}`
}

export function libraryPages() {
  const pages = {
    '/library/': {
      title: 'Library | Divergent Cortex',
      description: library.description,
      html: `<main>${breadcrumbHtml(trail().slice(0, 2))}<h1>${escape(library.title)}</h1><p>${escape(library.description)}</p><h2>${escape(library.overview.title)}</h2><p>${escape(library.overview.text)}</p><h2>Systems</h2>${listOf(entries)}<h2>Technology</h2>${listOf(byKind('project', 'software'))}<h2>Engineering articles</h2>${listOf(byKind('article'))}${author()}<p>${link('/', 'Return to portal')}</p></main>`,
      author: library.author.name,
      schema: { type: 'CollectionPage', name: library.title },
      breadcrumbs: trail().slice(0, 2),
    },
  }
  for (const item of entries) {
    if (item.workspace && item.workspace.placement !== 'article') {
      pages[articleRoute(item)] = {
        title: `${item.name} | ${item.subtitle} | Divergent Cortex`,
        description: item.intro,
        html: `<main>${breadcrumbHtml(trail({ name: item.name, route: articleRoute(item) }))}<h1>${escape(item.name)}</h1><p>${escape(item.subtitle)}</p><p>${escape(item.intro)}</p><p>${link(item.workspace.demo.href, item.workspace.demo.label)}</p>${item.workspace.technology ? `<p>${link(item.workspace.technology.href, item.workspace.technology.label)}</p>` : ''}${workspaceHtml(item)}${author()}<p>${link('/library/', 'Library home')}</p></main>`,
        author: library.author.name,
        schema: { type: 'TechArticle', name: item.name, about: item.subtitle },
        breadcrumbs: trail({ name: item.name, route: articleRoute(item) }),
      }
      continue
    }
    const sections = item.sections.map(([title, body]) => `<section><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('')
    const demo = library.products.includes(item) ? `<p>${link('/' + item.id + '/', 'Explore demonstration')}</p>` : ''
    const workflows = item.workspace ? workspaceHtml(item) + (item.workspace.technology ? `<p>${link(item.workspace.technology.href, item.workspace.technology.label)}</p>` : '') : ''
    pages[articleRoute(item)] = {
      title: `${item.name} | ${item.subtitle} | Divergent Cortex`,
      description: item.intro,
      html: `<main>${breadcrumbHtml(trail({ name: item.name, route: articleRoute(item) }))}<h1>${escape(item.name)}</h1><p>${escape(item.subtitle)}</p><p>${escape(item.intro)}</p>${workflows}${sections}${detailHtml(item.detail)}<h2>Current scope</h2><p>${escape(item.status)}</p>${demo}${author()}<p>${link('/library/', 'Library home')}</p></main>`,
      author: library.author.name,
      schema: { type: 'TechArticle', name: item.name, about: item.subtitle },
      breadcrumbs: trail({ name: item.name, route: articleRoute(item) }),
    }
  }
  for (const page of publications) {
    const crumbs = trail({ name: page.name, route: articleRoute(page) })
    pages[articleRoute(page)] = {
      title: page.kind === 'article' ? `${page.name} | Divergent Cortex` : `${page.name} | ${page.subtitle} | Divergent Cortex`,
      description: page.intro,
      html: publicationHtml(page, breadcrumbHtml(crumbs)),
      author: library.author.name,
      schema: page.kind === 'article'
        ? { type: 'TechArticle', name: page.name, about: page.subtitle, sections: page.sections.map(s => s.title) }
        : { type: 'SoftwareSourceCode', name: page.name, about: page.subtitle, language: 'JavaScript', license: 'https://opensource.org/licenses/MIT' },
      breadcrumbs: crumbs,
    }
  }
  return pages
}

export function discoveryFiles(routes, origin) {
  const urls = routes.map(route => `<url><loc>${escape(new URL(route, origin).href)}</loc></url>`).join('')
  return {
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', origin).href}\n`,
  }
}
