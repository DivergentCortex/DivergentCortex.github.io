import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { referenceModel } from '../web/pages/library/workspace/flowReference.js'
import { publicationPages } from './library-publication.mjs'

const requireFromScript = createRequire(import.meta.url)
const { ensureDirectory, joinPath, resolvePath } = requireFromScript('../_modules/js/jspaths')
const { loadProjectPaths } = requireFromScript('../_modules/js/jspaths/load-project-paths')
const { initLog, log } = requireFromScript('../_modules/js/jslogger')
const { PROJECT_ROOT, WEB } = loadProjectPaths(fileURLToPath(import.meta.url))
const libraryRoot = joinPath(WEB, 'pages', 'library')
const SHOWCASE_LOG_NAME = 'divergentcortex.showcase.build'
const LOG_INITIALIZED_SYMBOL = Symbol.for('divergentcortex.showcase.build.log_initialized')

/** Initialize the canonical showcase build logger once per process when an entrypoint or tool installer runs. */
export function ensureShowcaseBuildLog(startPath = fileURLToPath(import.meta.url)) {
  if (!globalThis[LOG_INITIALIZED_SYMBOL]) {
    initLog(SHOWCASE_LOG_NAME, false, 'default', { start: startPath })
    globalThis[LOG_INITIALIZED_SYMBOL] = true
  }
}

const library = JSON.parse(readFileSync(joinPath(libraryRoot, 'library.json'), 'utf8'))
// The Flow Storm engine attaches itself to globalThis; its markdown renders the configs' text.
requireFromScript(joinPath(libraryRoot, 'flow-storm', 'flow-storm.js'))
const { markdown } = globalThis.FlowStorm
/** Publications resolved for the React page, keyed by id (see library-publication.mjs). */
export const libraryPublications = () => Object.fromEntries(publicationPages().map(page => [page.id, page]))
const productConfig = item => JSON.parse(readFileSync(joinPath(libraryRoot, 'flow-storm', 'configs', item.workspace.config), 'utf8'))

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

/** Each workspace config's technical reference, read in Node so the page never waits for the engine. */
export function libraryReferences() {
  return Object.fromEntries([...library.products, ...library.articles, ...library.publications].filter(item => item.workspace)
    .map(item => [item.workspace.config, referenceModel(productConfig(item), { markdown })]))
}

/** A workspace product's workflows by name. */
function workspaceHtml(item) {
  const workflows = '<ul>' + item.workspace.workflows.map(w => `<li>${link(`/library/${item.id}/${w.id === item.workspace.workflows[0].id ? '' : '?workflow=' + w.id}`, w.label)}</li>`).join('') + '</ul>'
  return `<h2>Explore the engineering system</h2>${workflows}`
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
      author: library.author.name,
      schema: page.kind === 'article'
        ? { type: 'TechArticle', name: page.name, about: page.subtitle, sections: page.sections.map(s => s.title) }
        : { type: 'SoftwareSourceCode', name: page.name, about: page.subtitle, language: 'JavaScript', license: 'https://opensource.org/licenses/MIT' },
      breadcrumbs: crumbs,
    }
  }
  return pages
}

export function installLibraryTools(outputDir = PROJECT_ROOT) {
  ensureShowcaseBuildLog()
  const startedAt = process.hrtime.bigint()
  const destination = typeof outputDir === 'string' ? resolvePath(PROJECT_ROOT, outputDir) : fileURLToPath(outputDir)
  let copied = 0
  const copy = (srcRel, dstRel) => {
    const dst = joinPath(destination, dstRel)
    ensureDirectory(dirname(dst))
    copyFileSync(joinPath(PROJECT_ROOT, srcRel), dst)
    copied += 1
    return dst
  }
  const sharedCss = [
    ['foundation/frontend/src/core/theme/tokens.css', 'flow-tokens.css'],
    ['foundation/frontend/src/core/theme/fonts/Almendra-Regular.woff2', 'Almendra-Regular.woff2'],
    ['foundation/frontend/src/core/components/Button.css', 'flow-button.css'],
    ['foundation/frontend/src/core/components/FormControls.css', 'flow-controls.css'],
  ]
  const engineCore = ['flow-storm.js', 'flow-storm.css', 'flow-storm-icons.js', 'vendor/elk.bundled.js', 'vendor/ELK-LICENSE.md']

  const homeLink = (target = '', style = '') =>
    `<a href="https://divergentcortex.com/"${target}${style} class="cortex-button" data-slot="button" data-variant="secondary" data-size="small"><span class="cortex-button__face">divergentcortex.com</span></a>`
  const toolMain = '<main class="sheet">'

  const flowHtmlPath = copy('web/pages/library/synapse-flow.html', 'library/synapse/flow.html')
  for (const [src, name] of sharedCss) copy(src, `library/synapse/${name}`)
  for (const asset of [...engineCore, 'flow-storm.schema.json', 'configs/synapse-operations.json', 'configs/synapse-review.json', 'configs/deploy-example.json']) {
    copy(`web/pages/library/flow-storm/${asset}`, `library/synapse/${asset}`)
  }
  // Content-version chart scripts, styles and configs so updated assets bust cached static responses.
  let flowHtml = readFileSync(flowHtmlPath, 'utf8').replace(toolMain, `${toolMain}\n  ${homeLink()}`)
  for (const asset of ['flow-storm.js', 'flow-storm.css', 'flow-storm-icons.js', 'vendor/elk.bundled.js', 'configs/synapse-operations.json', 'configs/synapse-review.json', 'configs/deploy-example.json']) {
    const digest = createHash('sha256').update(readFileSync(joinPath(destination, 'library/synapse', asset))).digest('hex').slice(0, 10)
    flowHtml = flowHtml.replaceAll(`"./${asset}"`, `"./${asset}?v=${digest}"`)
  }
  writeFileSync(flowHtmlPath, flowHtml)

  const builderHtmlPath = copy('web/pages/library/mindmap/flow-storm/flow-storm.html', 'library/flow-storm/builder/flow-storm.html')
  copy('web/pages/library/mindmap/flow-storm/flow-storm-builder.js', 'library/flow-storm/builder/flow-storm-builder.js')
  for (const asset of engineCore) copy(`web/pages/library/flow-storm/${asset}`, `library/flow-storm/builder/${asset}`)
  for (const [src, name] of sharedCss) copy(src, `library/flow-storm/builder/${name}`)
  // Seed the staged builder's inline config from deploy-example.json and repoint its sample query at the staged downloads directory.
  let builderHtml = readFileSync(builderHtmlPath, 'utf8').replace(toolMain, `${toolMain}\n  ${homeLink()}`)
  const example = JSON.stringify(JSON.parse(readFileSync(joinPath(libraryRoot, 'flow-storm/configs/deploy-example.json'), 'utf8')), null, 2).replaceAll('</', '<\\/')
  const opening = '<script type="application/json" id="flow-config">'
  const start = builderHtml.indexOf(opening)
  if (start < 0) throw new Error('Missing inline flow-config in flow-storm builder HTML.')
  const bodyStart = start + opening.length
  const end = builderHtml.indexOf('</script>', bodyStart)
  if (end < 0) throw new Error('Unterminated inline flow-config in flow-storm builder HTML.')
  builderHtml = (builderHtml.slice(0, bodyStart) + `\n${example}\n` + builderHtml.slice(end))
    .replaceAll('?config=examples/deploy-pipeline.json', '?config=../files/synapse-operations.json')
  writeFileSync(builderHtmlPath, builderHtml)

  copy('web/pages/library/flow-storm/configs/deploy-example.json', 'library/flow-storm/files/deploy-pipeline.json')
  for (const asset of ['configs/synapse-operations.json', 'configs/synapse-review.json', 'flow-storm.schema.json', 'flow-storm.d.ts']) {
    copy(`web/pages/library/flow-storm/${asset}`, `library/flow-storm/files/${basename(asset)}`)
  }
  const mindStormHtmlPath = copy('web/pages/library/mindmap/mind-storm/mind-storm.html', 'library/mind-storm/demo/mind-storm.html')
  for (const [src, name] of sharedCss.slice(0, 3)) copy(src, `library/mind-storm/demo/${name}`)
  const mindStormHtml = readFileSync(mindStormHtmlPath, 'utf8')
    .replace('<head>', '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<link rel="stylesheet" href="./flow-tokens.css">\n<link rel="stylesheet" href="./flow-button.css">')
    .replace('<body>', `<body>\n${homeLink(' target="_top"', ' style="position:absolute;inset-block-start:0;inset-inline-start:0;z-index:101"')}`)
  writeFileSync(mindStormHtmlPath, mindStormHtml)
  copy('web/pages/library/mindmap/mind-storm/mind-storm.schema.json', 'library/mind-storm/files/mind-storm.schema.json')
  copy('web/pages/library/mindmap/mind-storm/examples/myelindrite-v2.json', 'library/mind-storm/files/myelindrite-v2.json')
  for (const item of library.publications ?? []) {
    const embedSrc = item.embed?.src ?? ''
    if (embedSrc.startsWith('/library/') && !existsSync(joinPath(destination, embedSrc.replace(/^\/+/, '')))) {
      throw new Error(`Missing staged embedded library tool: ${embedSrc}`)
    }
    for (const section of item.sections ?? []) {
      for (const entry of section.from ?? []) {
        for (const download of entry.files ?? []) {
          const href = download.href ?? ''
          if (href.startsWith('/library/') && !existsSync(joinPath(destination, href.replace(/^\/+/, '')))) {
            throw new Error(`Missing staged library download file: ${href}`)
          }
        }
      }
    }
  }
  const durationMs = Number((process.hrtime.bigint() - startedAt) / 1000000n)
  log(`Library tools staged (destination=${destination}, copied_files=${copied}, duration_ms=${durationMs})`, 'success')
  return copied
}

export function discoveryFiles(origin) {
  return {
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${new URL('/sitemap.xml', origin).href}\n`,
  }
}
