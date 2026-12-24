import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { discoveryFiles, ensureShowcaseBuildLog, installLibraryTools, libraryPages } from './install-library-entrypoints.mjs'

const requireFromScript = createRequire(import.meta.url)
const { ensureDirectory, joinPath, resolvePath } = requireFromScript('../_modules/js/jspaths')
const { loadProjectPaths } = requireFromScript('../_modules/js/jspaths/load-project-paths')
const { log } = requireFromScript('../_modules/js/jslogger')

const scriptPath = fileURLToPath(import.meta.url)
const { PROJECT_ROOT, RUNTIME, WEB } = loadProjectPaths(scriptPath)
ensureShowcaseBuildLog(scriptPath)

const rawArgs = process.argv.slice(2)
const flags = rawArgs.filter(arg => arg.startsWith('--'))
const unknownFlags = flags.filter(arg => arg !== '--tools')
const positionals = rawArgs.filter(arg => !arg.startsWith('--'))
if (unknownFlags.length > 0 || positionals.length > 2) {
  const reason = unknownFlags.length > 0
    ? `Unknown flag(s): ${unknownFlags.join(', ')}`
    : `Expected at most 2 positional arguments, received ${positionals.length}`
  log(`Showcase entrypoint installation refused (args=${JSON.stringify(rawArgs)}, reason=${reason})`, 'error')
  process.stderr.write(`${reason}. Usage: node ops/install-showcase-entrypoints.mjs [sourceHtml] [destination] [--tools]\n`)
  process.exit(2)
}

const installTools = flags.includes('--tools')
const [sourceArg = joinPath(RUNTIME, 'showcase', 'site', 'index.html'), destinationArg = PROJECT_ROOT] = positionals
const sourcePath = resolvePath(PROJECT_ROOT, sourceArg)
const outputDir = resolvePath(PROJECT_ROOT, destinationArg)
const startedAt = process.hrtime.bigint()

try {
  log(`Installing showcase entrypoints (source=${sourcePath}, destination=${outputDir}, tools=${installTools})`, 'info')
  const source = readFileSync(sourcePath, 'utf8')
  if (!source.includes('<title></title>')) throw new Error('Build entry HTML has no title placeholder.')
  if (!source.includes('<div id="root"></div>')) throw new Error('Build entry HTML has no root element.')

  const prerendered = JSON.parse(readFileSync(joinPath(RUNTIME, 'showcase', 'ssr', 'prerendered.json'), 'utf8'))
  const metadata = JSON.parse(readFileSync(joinPath(WEB, 'config', 'showcase-metadata.json'), 'utf8'))
  const library = JSON.parse(readFileSync(joinPath(WEB, 'pages', 'library', 'library.public.json'), 'utf8'))
  const siteConfig = JSON.parse(readFileSync(joinPath(WEB, 'config', 'site.json'), 'utf8'))
  const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

  // Preserve Vite's exact entry stylesheet, preload and script links for both local and Pages builds.
  const assets = source.match(/<head>([\s\S]*?)<\/head>/)?.[1]
    .replace(/<meta (?:charset|name="viewport")[^>]*>|<title><\/title>|<link rel="icon"[^>]*>/g, '').trim()
  if (!assets?.includes('type="module"')) throw new Error('Missing Vite application entry')

  const FALLBACK_GUARD = `<script>(function(){var r=document.getElementById('root');if(r.dataset.route!==location.pathname.replace(/(.)\\/$/,'$1')||/[?&](?:area|scenario|workflow|open|p)=/.test(location.search))r.replaceChildren()})()</script>`
  const NOSCRIPT_MODAL_HIDE = '<noscript><style>.cortex-dialog-overlay,.cortex-dialog{display:none}</style></noscript>'

  const previewPath = '/brand-media/brand_artwork/divergent-cortex-portal-preview.png'
  const previewAlt = 'Divergent Cortex violet doorway reflected on a dark floor'
  const socialImage = new URL(previewPath, metadata.public_origin).href
  const pages = { ...metadata.pages, ...libraryPages() }
  const author = escape(library.author.name)
  /* Structured data for each route: the site, the trail back to it, and what the page is. */
  const person = { '@type': 'Person', name: library.author.name }
  const website = { '@type': 'WebSite', name: 'Divergent Cortex', url: new URL('/', metadata.public_origin).href, author: person }
  for (const product of library.products) {
    const route = '/' + product.id + '/'
    if (!pages[route]) throw new Error('Missing product metadata: ' + route)
    pages[route] = { ...pages[route], schema: { type: 'WebPage', name: `${product.name}: ${product.subtitle}`, about: product.statement }, breadcrumbs: [{ name: 'Divergent Cortex', route: '/' }, { name: product.name, route }] }
  }
  const engramProduct = library.products.find(product => product.id === 'engram')
  if (engramProduct) {
    for (const sub of siteConfig.pages.filter(item => item.door === 'engram' && item.href !== '/engram/')) {
      const subRoute = sub.href
      if (!pages[subRoute]) throw new Error('Missing subpage metadata: ' + subRoute)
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

  /* Each product area shows its own door in the browser tab; every other page shows the public door. */
  function iconLinks(route) {
    const { folder, public: publicSet, areas } = metadata.icons
    const set = areas.find(area => route.startsWith(`/${area}/`)) ?? publicSet
    const png = (rel, size) => `<link rel="${rel}" type="image/png" sizes="${size}x${size}" href="${folder}/${set}/door-${size}.png">`
    const tab = [png('icon', 16), png('icon', 32)]
    return set === publicSet ? [...tab, `<link rel="icon" sizes="any" href="${folder}/${set}/favicon.ico">`, png('apple-touch-icon', 180)] : tab
  }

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
      ...iconLinks(route),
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
    const routePath = route === '/' ? '/' : route.replace(/\/$/, '')
    const entry = prerendered.routes[routePath]
    if (!entry) throw new Error(`Missing prerendered output for route ${routePath}.`)
    const headAssets = [assets, entry.headLinks, NOSCRIPT_MODAL_HIDE].filter(Boolean).join('\n    ')
    const stateScript = entry.dehydratedState === undefined
      ? ''
      : `\n    <script id="__CORTEX_QUERY_STATE__" type="application/json">${JSON.stringify(entry.dehydratedState).replaceAll('<', '\\u003c')}</script>`
    const document = `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    ${pageMetadata(route, page)}\n    ${headAssets}\n  </head>\n  <body>\n    <div id="root" data-route="${escape(routePath)}">${entry.html}</div>\n    ${FALLBACK_GUARD}${stateScript}\n  </body>\n</html>\n`
    const routeSubpath = route.replace(/^\/+/, '')
    const dir = routeSubpath ? joinPath(outputDir, routeSubpath) : outputDir
    ensureDirectory(dir)
    writeFileSync(joinPath(dir, 'index.html'), document)
  }

  // Apply shared metadata only to staged tool copies. Their source files also run independently.
  let toolsCopied = 0
  if (installTools && Object.keys(metadata.tools).length > 0) {
    toolsCopied = installLibraryTools(outputDir)
    for (const [route, tool] of Object.entries(metadata.tools)) {
      const target = joinPath(outputDir, route.replace(/^\/+/, ''))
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

  const discovery = discoveryFiles(metadata.public_origin)
  for (const [name, contents] of Object.entries(discovery)) {
    writeFileSync(joinPath(outputDir, name), contents)
  }

  const durationMs = Number((process.hrtime.bigint() - startedAt) / 1000000n)
  log(`Showcase entrypoints installed (destination=${outputDir}, routes=${Object.keys(pages).length}, tools=${installTools}, tools_copied=${toolsCopied}, discovery_files=${Object.keys(discovery).length}, duration_ms=${durationMs})`, 'success')
} catch (error) {
  const durationMs = Number((process.hrtime.bigint() - startedAt) / 1000000n)
  const message = error instanceof Error ? error.message : String(error)
  log(`Showcase entrypoint installation failed (source=${sourcePath}, destination=${outputDir}, tools=${installTools}, duration_ms=${durationMs}, error=${message})`, 'error')
  process.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`)
  process.exit(1)
}
