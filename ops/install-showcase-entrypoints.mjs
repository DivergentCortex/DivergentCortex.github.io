import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const [sourcePath = '.runtime/showcase/site/index.html', destination = '.'] = process.argv.slice(2)
const source = readFileSync(new URL(sourcePath, root), 'utf8')
const output = pathToFileURL(resolve(destination) + '/')
if (!source.includes('<title></title>')) throw new Error('Build entry HTML has no title placeholder.')

const metadata = JSON.parse(readFileSync(new URL('web/config/showcase-metadata.json', root), 'utf8'))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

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
  writeFileSync(new URL('index.html', dir), source.replace('<title></title>', tags.join('\n    ')))
}
