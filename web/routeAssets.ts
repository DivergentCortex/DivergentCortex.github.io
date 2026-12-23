import { join } from 'node:path'
import library from './pages/library/library.json' with { type: 'json' }

const STATIC_ROUTE_MODULES: Readonly<Record<string, readonly string[]>> = {
  '/': ['pages/portal/PortalPage.tsx'],
  '/library': ['pages/library/LibraryPage.tsx'],
  '/palimpsest': ['pages/palimpsest/PalimpsestWorkspace.tsx'],
  '/synapse': ['pages/synapse/SynapseWorkspace.tsx'],
  '/myelindrite': ['pages/myelindrite/MyelinDriteWorkspace.tsx'],
  '/axon': ['pages/axon/AxonWorkspace.tsx'],
  '/telemetry': ['pages/telemetry/TelemetryWorkspace.tsx'],
  '/engram': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/OverviewPage.tsx'],
  '/engram/library': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/LibraryPage.tsx'],
  '/engram/knowledge': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/KnowledgePage.tsx'],
  '/engram/relationships': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/RelationshipsPage.tsx'],
  '/engram/processing': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/ProcessingPage.tsx'],
  '/engram/audit': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/AuditPage.tsx'],
  '/engram/search': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/SearchPage.tsx'],
  '/engram/settings': ['pages/engram/EngramWorkspace.tsx', 'pages/engram/pages/SettingsPage.tsx'],
}

interface ClientChunk {
  type: 'chunk'
  fileName: string
  isEntry: boolean
  moduleIds: string[]
  imports: string[]
  dynamicImports: string[]
  viteMetadata?: { importedCss: ReadonlySet<string> }
}

interface ClientAsset {
  type: 'asset'
  fileName: string
  source: string | Uint8Array
}

export interface ClientOutput {
  output: readonly (ClientChunk | ClientAsset)[]
}

export interface SerializedRouteAssets {
  base: string
  headLinksByRoute: Record<string, string>
  linkedStylesByRoute: Record<string, string[]>
  sheetClasses: Record<string, string[]>
}

const CLASS_SELECTOR = /\.(-?[a-zA-Z_][\w-]*)/g
const FONT_FILE = /\.woff2$/

function classesOfSheet(source: string): string[] {
  return [...new Set(Array.from(source.matchAll(CLASS_SELECTOR), (match) => match[1]))]
}

function routeModules(): Map<string, readonly string[]> {
  const map = new Map<string, readonly string[]>(Object.entries(STATIC_ROUTE_MODULES))
  const libraryItems = [...library.products, ...library.articles, ...library.publications]
  for (const item of libraryItems) {
    map.set(`/library/${item.id}`, ['pages/library/LibraryPage.tsx'])
  }
  return map
}

/**
 * Computes each showcase route's fonts, stylesheets and modulepreload scripts directly from
 * Vite's client RolldownOutput so every prerendered page receives all CSS it needs in <head>.
 */
export function collectShowcaseRouteAssets(clients: readonly ClientOutput[], webDir: string, base: string, shell: string): SerializedRouteAssets {
  const items = clients.flatMap((client) => client.output)
  const chunks = new Map(items.filter((item): item is ClientChunk => item.type === 'chunk').map((chunk) => [chunk.fileName, chunk]))
  const assets = items.filter((item): item is ClientAsset => item.type === 'asset')
  const sheetClasses = Object.fromEntries(assets
    .filter((asset) => asset.fileName.endsWith('.css'))
    .map((asset) => [asset.fileName, classesOfSheet(String(asset.source))]))
  const fonts = assets.map((asset) => asset.fileName).filter((fileName) => FONT_FILE.test(fileName))
  const entry = [...chunks.values()].find((chunk) => chunk.isEntry)
  if (!entry) throw new Error('The showcase client build has no entry chunk.')

  const modules = routeModules()
  const chunkOfModule = (moduleId: string) => [...chunks.values()].find((chunk) => chunk.moduleIds.includes(moduleId))

  const graph = (route: string) => {
    const names = modules.get(route)
    if (!names) throw new Error(`No source modules are mapped for showcase route ${route}.`)
    const seen = new Set<string>()
    const scripts: string[] = []
    const styles = new Set<string>()
    const walk = (fileName: string, followLazy: boolean): void => {
      const chunk = chunks.get(fileName)
      if (!chunk || seen.has(fileName)) return
      seen.add(fileName)
      for (const imported of chunk.imports) walk(imported, followLazy && !chunks.get(imported)?.isEntry)
      if (followLazy) for (const imported of chunk.dynamicImports) walk(imported, true)
      scripts.push(fileName)
      for (const style of chunk.viteMetadata?.importedCss ?? []) styles.add(style)
    }
    walk(entry.fileName, false)
    for (const name of names) {
      const chunk = chunkOfModule(join(webDir, name))
      if (!chunk) throw new Error(`Showcase route ${route} names ${name}, which is absent from client build chunks.`)
      walk(chunk.fileName, !chunk.isEntry)
    }
    return { scripts, styles: [...styles] }
  }

  const headLinksByRoute: Record<string, string> = {}
  const linkedStylesByRoute: Record<string, string[]> = {}
  const missing = (fileName: string) => !shell.includes(`"${base}${fileName}"`)
  for (const route of modules.keys()) {
    const { scripts, styles } = graph(route)
    linkedStylesByRoute[route] = styles
    headLinksByRoute[route] = [
      ...fonts.map((font) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="${base}${font}">`),
      ...styles.filter(missing).map((style) => `<link rel="stylesheet" crossorigin href="${base}${style}">`),
      ...scripts.filter(missing).map((script) => `<link rel="modulepreload" crossorigin href="${base}${script}">`),
    ].map((tag) => `    ${tag}`).join('\n')
  }

  return { base, headLinksByRoute, linkedStylesByRoute, sheetClasses }
}

const CLASS_ATTRIBUTE = /\sclass="([^"]*)"/g

export function assertRouteStyled(routeAssets: SerializedRouteAssets, routePath: string, content: string): void {
  const sheets = new Map(Object.entries(routeAssets.sheetClasses).map(([name, classes]) => [name, new Set(classes)]))
  const used = new Set(Array.from(content.matchAll(CLASS_ATTRIBUTE), (match) => match[1].split(/\s+/)).flat())
  const linked = routeAssets.linkedStylesByRoute[routePath] ?? []
  const covered = (name: string) => linked.some((style) => sheets.get(style)?.has(name))
  for (const name of used) {
    if (!name || covered(name)) continue
    const owner = [...sheets].find(([, classes]) => classes.has(name))?.[0]
    if (owner) throw new Error(`Showcase route ${routePath} draws the class ${name} but does not link its stylesheet ${owner}.`)
  }
}
