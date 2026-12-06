import { installPublicDocs } from './install-public-docs.mjs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const [sourcePath = '.runtime/showcase/site/index.html', destination = '.'] = process.argv.slice(2)
const source = readFileSync(new URL(sourcePath, root), 'utf8')
const output = pathToFileURL(resolve(destination) + '/')
if (!source.includes('<title></title>')) throw new Error('Build entry HTML has no title placeholder.')
if (!source.includes('<div id="root"></div>')) throw new Error('Build entry HTML has no root element.')

const metadata = JSON.parse(readFileSync(new URL('web/config/showcase-metadata.json', root), 'utf8'))
const { overview } = JSON.parse(readFileSync(new URL('web/pages/portal/showcase.json', root), 'utf8'))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/** The portal's overview as plain page text, so it is in the built HTML before any script runs; the app replaces it on load. */
const overviewHtml = [
  '<main>',
  '<h1>Divergent Cortex</h1>',
  `<p>${escape(overview.text)}</p>`,
  '<ul>',
  ...overview.pieces.map(piece => `<li><a href="${escape(piece.href)}">${escape(piece.title)}</a>: ${escape(piece.text)}</li>`),
  '</ul>',
  '<p><a href="/docs/">Engineering documentation</a></p>',
  '</main>',
].join('')

for (const [route, { title, description }] of Object.entries(metadata.pages)) {
  const url = new URL(route, metadata.public_origin)
  const dir = new URL('.' + route, output)
  mkdirSync(dir, { recursive: true })
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${escape(url.href)}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(url.href)}">`,
  ]
  const page = source.replace('<title></title>', tags.join('\n    '))
  writeFileSync(new URL('index.html', dir), route === '/' ? page.replace('<div id="root"></div>', `<div id="root">${overviewHtml}</div>`) : page)
}

installPublicDocs(destination)
