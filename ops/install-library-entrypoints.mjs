import { readFileSync } from 'node:fs'

const library = JSON.parse(readFileSync(new URL('../web/pages/library/library.json', import.meta.url), 'utf8'))
const entries = [...library.products, ...library.articles]
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`
const articleRoute = item => `/library/${item.id}/`
const articleList = () => '<ul>' + entries.map(item => `<li>${link(articleRoute(item), item.name)}: ${escape(item.intro)}</li>`).join('') + '</ul>'
const author = () => `<p>Created and engineered by ${link(library.author.url, library.author.name)}.</p>`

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
      html: `<main><h1>${escape(library.title)}</h1><p>${escape(library.description)}</p><h2>${escape(library.overview.title)}</h2><p>${escape(library.overview.text)}</p><h2>Explore the systems and engineering</h2>${articleList()}${author()}<p>${link('/', 'Return to portal')}</p></main>`,
      author: library.author.name,
    },
  }
  for (const item of entries) {
    const sections = item.sections.map(([title, body]) => `<section><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('')
    const demo = library.products.includes(item) ? `<p>${link('/' + item.id + '/', 'Explore demonstration')}</p>` : ''
    pages[articleRoute(item)] = {
      title: `${item.name} | ${item.subtitle} | Divergent Cortex`,
      description: item.intro,
      html: `<main><h1>${escape(item.name)}</h1><p>${escape(item.subtitle)}</p><p>${escape(item.intro)}</p>${sections}${detailHtml(item.detail)}<h2>Current scope</h2><p>${escape(item.status)}</p>${demo}${author()}<p>${link('/library/', 'Library home')}</p></main>`,
      author: library.author.name,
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
