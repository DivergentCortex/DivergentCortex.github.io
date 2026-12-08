import { readFileSync } from 'node:fs'

const library = JSON.parse(readFileSync(new URL('../web/pages/library/library.json', import.meta.url), 'utf8'))
const entries = [...library.products, ...library.articles]
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const link = (href, text) => `<a href="${escape(href)}">${escape(text)}</a>`
const articleRoute = item => `/library/${item.id}/`
const articleList = () => '<ul>' + entries.map(item => `<li>${link(articleRoute(item), item.name)}: ${escape(item.intro)}</li>`).join('') + '</ul>'
const architecture = () => library.diagrams.map(diagram => `<section><h2>${escape(diagram.title)}</h2><p>${escape(diagram.intro)}</p><dl>${diagram.nodes.map(node => `<dt>${escape(node.title)}</dt><dd>${escape(node.description)}</dd>`).join('')}</dl></section>`).join('')
const author = () => `<p>Created and engineered by ${link(library.author.url, library.author.name)}.</p>`

export function libraryPages() {
  const pages = {
    '/library/': {
      title: 'Library | Divergent Cortex',
      description: library.description,
      html: `<main><h1>${escape(library.title)}</h1><p>${escape(library.description)}</p>${architecture()}<h2>Explore the systems and engineering</h2>${articleList()}${author()}<p>${link('/', 'Return to portal')}</p></main>`,
      author: library.author.name,
    },
  }
  for (const item of entries) {
    const sections = item.sections.map(([title, body]) => `<section><h2>${escape(title)}</h2><p>${escape(body)}</p></section>`).join('')
    const demo = library.products.includes(item) ? `<p>${link('/' + item.id + '/', 'Explore demonstration')}</p>` : ''
    pages[articleRoute(item)] = {
      title: `${item.name} | ${item.subtitle} | Divergent Cortex`,
      description: item.intro,
      html: `<main><h1>${escape(item.name)}</h1><p>${escape(item.subtitle)}</p><p>${escape(item.intro)}</p>${sections}<h2>Current scope</h2><p>${escape(item.status)}</p>${demo}${author()}<p>${link('/library/', 'Library home')}</p></main>`,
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
