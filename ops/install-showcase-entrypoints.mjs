import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { discoveryFiles, libraryPages } from './install-library-entrypoints.mjs'

const root = new URL('../', import.meta.url)
const [sourcePath = '.runtime/showcase/site/index.html', destination = '.'] = process.argv.slice(2)
const source = readFileSync(new URL(sourcePath, root), 'utf8')
const output = pathToFileURL(resolve(destination) + '/')
if (!source.includes('<title></title>')) throw new Error('Build entry HTML has no title placeholder.')
if (!source.includes('<div id="root"></div>')) throw new Error('Build entry HTML has no root element.')

const metadata = JSON.parse(readFileSync(new URL('web/config/showcase-metadata.json', root), 'utf8'))
const { overview } = JSON.parse(readFileSync(new URL('web/pages/portal/showcase.json', root), 'utf8'))
const library = JSON.parse(readFileSync(new URL('web/pages/library/library.json', root), 'utf8'))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** The portal's overview as plain page text, so it is in the built HTML before any script runs; the app replaces it on load. */
const overviewHtml = [
  '<main>',
  '<h1>Divergent Cortex</h1>',
  `<p>${escape(overview.text)}</p>`,
  '<ul>',
  ...overview.pieces.map(piece => `<li><a href="${escape(piece.href)}">${escape(piece.title)}</a>: ${escape(piece.text)}</li>`),
  '</ul>',
  '<p><a href="/library/">Explore the engineering Library</a></p>',
  '<p>Created and engineered by <a href="https://github.com/kizer88">Curtis Leggett</a>.</p>',
  '</main>',
].join('')

const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`
const pages = { ...metadata.pages, ...libraryPages() }
for (const product of library.products) {
  const route = '/' + product.id + '/'
  if (!pages[route]) throw new Error('Missing product metadata: ' + route)
  pages[route] = { ...pages[route], author: library.author.name, html: `<main><h1>${escape(product.name)}: ${escape(product.subtitle)}</h1><p>${escape(product.intro)}</p><h2>Engineering capabilities</h2>${product.sections.map(([title, body]) => `<section><h3>${escape(title)}</h3><p>${escape(body)}</p></section>`).join('')}<p>${link('/library/' + product.id + '/', 'Read the ' + product.name + ' engineering article')}</p><p>${link('/library/', 'Engineering Library')} · ${link('/', 'Divergent Cortex portal')}</p></main>` }
}
pages['/'] = { ...pages['/'], html: overviewHtml, author: library.author.name }
pages['/overview/'] = { ...pages['/overview/'], html: `<main><h1>Divergent Cortex fleet overview</h1><p>${escape(pages['/overview/'].description)}</p><ul>${library.products.map(product => `<li>${link('/' + product.id + '/', product.name)}: ${escape(product.intro)} — ${link('/library/' + product.id + '/', 'Engineering article')}</li>`).join('')}</ul><p>${link('/library/', 'Engineering Library')} · ${link('/', 'Return to portal')}</p></main>`, author: library.author.name }
const socialImage = new URL('/brand-media/brand_artwork/divergent-cortex-master-00.png', metadata.public_origin).href

for (const [route, { title, description, html, author }] of Object.entries(pages)) {
  const url = new URL(route, metadata.public_origin)
  const dir = new URL('.' + route, output)
  mkdirSync(dir, { recursive: true })
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${escape(url.href)}">`,
    '<meta name="robots" content="index, follow">',
    '<meta property="og:site_name" content="Divergent Cortex">',
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(url.href)}">`,
    `<meta property="og:image" content="${escape(socialImage)}">`,
    '<meta property="og:image:alt" content="Divergent Cortex brand artwork">',
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escape(title)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${escape(socialImage)}">`,
    ...(author ? [`<meta name="author" content="${escape(author)}">`] : []),
  ]
  const page = source.replace('<title></title>', tags.join('\n    '))
  if (!html) throw new Error('Missing static content for ' + route)
  writeFileSync(new URL('index.html', dir), page.replace('<div id="root"></div>', `<div id="root">${html}</div>`))
}
for (const [name, contents] of Object.entries(discoveryFiles(Object.keys(pages), metadata.public_origin))) {
  writeFileSync(new URL(name, output), contents)
}
