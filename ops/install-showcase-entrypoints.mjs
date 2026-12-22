import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { discoveryFiles, highlights, libraryPages } from './install-library-entrypoints.mjs'

const root = new URL('../', import.meta.url)
const [sourcePath = '.runtime/showcase/site/index.html', destination = '.'] = process.argv.slice(2)
const source = readFileSync(new URL(sourcePath, root), 'utf8')
const output = pathToFileURL(resolve(destination) + '/')
if (!source.includes('<title></title>')) throw new Error('Build entry HTML has no title placeholder.')
if (!source.includes('<div id="root"></div>')) throw new Error('Build entry HTML has no root element.')

const metadata = JSON.parse(readFileSync(new URL('web/config/showcase-metadata.json', root), 'utf8'))
const { overview, ...products } = JSON.parse(readFileSync(new URL('web/pages/portal/showcase.json', root), 'utf8'))
const library = JSON.parse(readFileSync(new URL('web/pages/library/library.json', root), 'utf8'))
const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Preserve Vite's exact stylesheet, preload and script links for both local and Pages builds.
const assets = source.match(/<head>([\s\S]*?)<\/head>/)?.[1]
  .replace(/<meta (?:charset|name="viewport")[^>]*>|<title><\/title>|<link rel="icon"[^>]*>/g, '').trim()
if (!assets?.includes('type="module"')) throw new Error('Missing Vite application entry')

const previewPath = '/brand-media/brand_artwork/divergent-cortex-portal-preview.png'
const previewAlt = 'Divergent Cortex violet doorway reflected on a dark floor'
const pages = { ...metadata.pages, ...libraryPages() }
const author = escape(library.author.name)
const templates = {
  '/': { file: 'portal/index.html', values: {
    intro: escape(overview.text), author, image: previewPath, alt: previewAlt,
    products: overview.pieces.map(({ title, href }) => {
      const product = products[href.split('/')[1]]
      return `<section><h2><a href="${escape(href)}">${escape(title)}</a></h2>
        <p>${escape(product.purpose)} ${escape(product.fits)}</p>
        <a href="/library${escape(href)}">Read about ${escape(title)}</a></section>`
    }).join('\n'),
  } },
}
/* Structured data for each route: the site, the trail back to it, and what the page is. */
const person = { '@type': 'Person', name: library.author.name }
const website = { '@type': 'WebSite', name: 'Divergent Cortex', url: new URL('/', metadata.public_origin).href, author: person }
for (const product of library.products) {
  const route = '/' + product.id + '/'
  if (!pages[route]) throw new Error('Missing product metadata: ' + route)
  templates[route] = { file: product.id + '/index.html', values: {
    name: escape(product.name), subtitle: escape(product.subtitle), intro: escape(product.intro), author,
    highlights: highlights(product).map(({ title, html }) => `<section><h3>${escape(title)}</h3>${html}</section>`).join(''),
  } }
  pages[route] = { ...pages[route], schema: { type: 'WebPage', name: `${product.name}: ${product.subtitle}`, about: product.intro }, breadcrumbs: [{ name: 'Divergent Cortex', route: '/' }, { name: product.name, route }] }
}
const siteConfig = JSON.parse(readFileSync(new URL('web/config/site.json', root), 'utf8'))
const engramProduct = library.products.find(product => product.id === 'engram')
if (engramProduct) {
  for (const sub of siteConfig.pages.filter(item => item.door === 'engram' && item.href !== '/engram/')) {
    const subRoute = sub.href
    if (!pages[subRoute]) throw new Error('Missing subpage metadata: ' + subRoute)
    templates[subRoute] = { file: 'engram/index.html', values: {
      name: escape(`${engramProduct.name} · ${sub.title}`), subtitle: escape(engramProduct.subtitle), intro: escape(pages[subRoute].description), author,
      highlights: highlights(engramProduct).map(({ title, html }) => `<section><h3>${escape(title)}</h3>${html}</section>`).join(''),
    } }
    pages[subRoute] = { ...pages[subRoute], schema: { type: 'WebPage', name: `${engramProduct.name}: ${sub.title}`, about: pages[subRoute].description }, breadcrumbs: [{ name: 'Divergent Cortex', route: '/' }, { name: engramProduct.name, route: '/engram/' }, { name: sub.title, route: subRoute }] }
  }
}
function structuredData(route, url, { title, description, schema, breadcrumbs }) {
  if (route === '/') return [{ ...website, description, image: { '@type': 'ImageObject', contentUrl: socialImage, width: 1280, height: 640, caption: previewAlt, creditText: 'Divergent Cortex', creator: person }, inLanguage: 'en' }]
  const graph = []
  if (schema) {
    const node = { '@type': schema.type, name: schema.name ?? title, headline: schema.name ?? title, description, url: url.href, image: socialImage, author: person, isPartOf: { '@type': 'WebSite', name: website.name, url: website.url }, inLanguage: 'en' }
    if (schema.type === 'TechArticle') { node.about = schema.about; if (schema.sections) node.articleSection = schema.sections }
    if (schema.type === 'SoftwareSourceCode') Object.assign(node, { programmingLanguage: schema.language, license: schema.license, runtimePlatform: 'Web browser', about: schema.about })
    if (schema.type === 'WebPage' && schema.about) node.about = schema.about
    if (schema.type !== 'TechArticle') delete node.headline
    graph.push(node)
  }
  if (breadcrumbs?.length) graph.push({ '@type': 'BreadcrumbList', itemListElement: breadcrumbs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: new URL(item.route, metadata.public_origin).href })) })
  return graph
}
const jsonLd = graph => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`
const socialImage = new URL(previewPath, metadata.public_origin).href

function pageMetadata(route, page) {
  const { title, schema } = page
  const description = metadata.descriptions[route] ?? page.description
  const url = new URL(route, metadata.public_origin)
  const alt = previewAlt
  const tags = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${escape(url.href)}">`,
    '<meta name="robots" content="index, follow, max-image-preview:large">',
    '<meta name="theme-color" content="#06060c">',
    '<link rel="icon" href="/brand-media/site/favicon.ico">',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:site_name" content="Divergent Cortex">',
    `<meta property="og:type" content="${schema?.type === 'TechArticle' ? 'article' : 'website'}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${escape(url.href)}">`,
    `<meta property="og:image" content="${escape(socialImage)}">`,
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1280">',
    '<meta property="og:image:height" content="640">',
    `<meta property="og:image:alt" content="${alt}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escape(title)}">`,
    `<meta name="twitter:description" content="${escape(description)}">`,
    `<meta name="twitter:image" content="${escape(socialImage)}">`,
    `<meta name="twitter:image:alt" content="${alt}">`,
    `<meta name="author" content="${author}">`,
    ...(schema?.type === 'TechArticle' ? [`<meta property="article:author" content="${escape(library.author.name)}">`] : []),
    jsonLd(structuredData(route, url, { ...page, description })),
  ]
  return tags.join('\n    ')
}

for (const [route, page] of Object.entries(pages)) {
  const template = templates[route] ?? {
    file: route === '/library/' ? 'library/index.html' : 'library/article.html',
    values: { content: page.html },
  }
  const fields = { ...template.values, assets, metadata: pageMetadata(route, page) }
  const input = readFileSync(new URL('web/pages/' + template.file, root), 'utf8')
  for (const key of ['metadata', 'assets']) {
    if (!input.includes(`{{${key}}}`)) throw new Error(`Missing ${key} slot in ${template.file}`)
  }
  const document = input.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(fields, key) || !fields[key]) throw new Error(`Missing ${key} for ${route}`)
    return fields[key]
  })
  const dir = new URL('.' + route, output)
  mkdirSync(dir, { recursive: true })
  writeFileSync(new URL('index.html', dir), document)
}

// Apply shared metadata only to staged tool copies. Their source files also run independently.
if (process.argv.includes('--tools')) {
  for (const [route, tool] of Object.entries(metadata.tools)) {
    const target = new URL('.' + route, output)
    const parent = pages[tool.parent]
    const tags = pageMetadata(route, {
      ...tool, schema: { type: 'WebPage', name: tool.title },
      breadcrumbs: [...parent.breadcrumbs, { name: tool.title, route }],
    })
    const document = readFileSync(target, 'utf8').replace(/<head>([\s\S]*?)<\/head>/i, (_, head) => {
      const retained = head.replace(/<title>[^<]*<\/title>|<meta name="(?:description|viewport)"[^>]*>|<meta property="og:[^>]*>|<link rel="canonical"[^>]*>/gi, '')
      return `<head>${retained}\n<meta name="viewport" content="width=device-width, initial-scale=1">\n${tags}\n</head>`
    })
    const fallback = `<noscript><h1>${escape(tool.title)}</h1><p>${escape(tool.description)}</p><a href="${tool.parent}">Read the ${escape(parent.schema.name)} article</a></noscript>`
    writeFileSync(target, document.includes('<h1') ? document : document.replace('<body>', () => '<body>' + fallback))
  }
}
for (const [name, contents] of Object.entries(discoveryFiles(metadata.public_origin))) {
  writeFileSync(new URL(name, output), contents)
}
