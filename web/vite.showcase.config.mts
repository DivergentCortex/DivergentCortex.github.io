import { readFileSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import type { Plugin, UserConfig } from 'vite'
import foundation from '../foundation/frontend/createViteConfig.ts'
import { rebootBuildInputs } from '../ops/reboot/buildInputs.ts'
import { libraryPublications, libraryReferences } from '../ops/install-library-entrypoints.mjs'
import { assertRouteStyled, collectShowcaseRouteAssets, type ClientOutput } from './routeAssets.ts'

const requireHere = createRequire(import.meta.url)
const { init_log, log } = requireHere('../_modules/ts/tslogger/dist/index.js') as typeof import('../_modules/ts/tslogger/dist/index.js')
const { joinPath: join, resolvePath: resolve } = requireHere('../_modules/ts/tspaths/dist/index.js') as typeof import('../_modules/ts/tspaths/dist/index.js')

async function withShowcaseFetch<T>(repoRoot: string, run: () => Promise<T>): Promise<T> {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const target = input instanceof Request ? input.url : String(input)
    const parsed = new URL(target, 'http://127.0.0.1')
    if (parsed.hostname !== '127.0.0.1') return originalFetch(input, init)
    const rel = decodeURIComponent(parsed.pathname).replace(/^\/+/, '')
    const fullPath = join(repoRoot, rel)
    try {
      const bytes = await readFile(fullPath)
      return new Response(bytes, { status: 200, headers: { 'Content-Type': 'application/json' } })
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error)
      const code = (error as NodeJS.ErrnoException | null)?.code
      log(`Showcase SSR fixture read failed target=${parsed.pathname} path=${fullPath} code=${code ?? 'unknown'}: ${detail}`, 'error')
      return new Response(detail, { status: code === 'ENOENT' ? 404 : 500 })
    }
  }
  try {
    return await run()
  } finally {
    globalThis.fetch = originalFetch
  }
}

function showcaseVersionManifest() {
  return {
    name: 'showcase-version-manifest',
    apply: 'build' as const,
    generateBundle(
      this: { emitFile(file: { type: 'asset'; fileName: string; source: string }): void },
      _options: unknown,
      bundle: Record<string, { fileName: string; isEntry?: boolean }>,
    ) {
      const assets = Object.values(bundle).map((item) => item.fileName).sort()
      const entry = Object.values(bundle).find((item) => item.isEntry)?.fileName ?? null
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ build: 'showcase', entry, assets }, null, 2) + '\n',
      })
    },
  }
}

function showcasePrerenderPlugin(web: string): Plugin {
  const ssrOutDir = resolve(web, '../.runtime/showcase/ssr')
  return {
    name: 'showcase-prerender',
    apply: 'build',
    config: (): UserConfig => ({
      builder: {},
      environments: {
        ssr: {
          resolve: { noExternal: true },
          build: {
            ssr: true,
            outDir: ssrOutDir,
            emptyOutDir: true,
            copyPublicDir: false,
            rolldownOptions: {
              input: resolve(web, 'features/ssr/prerenderShowcase.ts'),
              output: {
                format: 'esm',
                entryFileNames: 'prerender.mjs',
                chunkFileNames: 'chunks/[name]-[hash].mjs',
                assetFileNames: 'assets/[name]-[hash][extname]',
              },
            },
          },
        },
      },
    }),
    async buildApp(builder) {
      const repoRoot = resolve(web, '..')
      const logFile = join(repoRoot, 'logs', 'cfg.frontend.log')
      init_log(logFile)
      process.env.CMLOG_PATH = logFile
      const startedAt = Date.now()
      const client = builder.environments.client
      const server = builder.environments.ssr
      log(`Showcase SSR build started: repo=${repoRoot}`, 'info')
      try {
        const built = await builder.build(client)
        const clientOutputs = (Array.isArray(built) ? built : [built]) as unknown as ClientOutput[]
        await builder.build(server)
        const outDir = resolve(builder.config.root, client.config.build.outDir)
        const shell = readFileSync(join(outDir, 'index.html'), 'utf8')
        const routeAssets = collectShowcaseRouteAssets(clientOutputs, web, builder.config.base, shell)
        const routePaths = Object.keys(routeAssets.headLinksByRoute)
        log(`Showcase SSR prerender started: routes=${routePaths.length}`, 'info')
        const { prerenderShowcaseRoute } = (await import(pathToFileURL(join(ssrOutDir, 'prerender.mjs')).href)) as {
          prerenderShowcaseRoute(path: string): Promise<{ html: string; dehydratedState?: unknown }>
        }
        const rendered: Record<string, { html: string; dehydratedState?: unknown; headLinks: string }> = {}
        await withShowcaseFetch(repoRoot, async () => {
          for (const routePath of routePaths) {
            try {
              const result = await prerenderShowcaseRoute(routePath)
              assertRouteStyled(routeAssets, routePath, result.html)
              rendered[routePath] = { ...result, headLinks: routeAssets.headLinksByRoute[routePath] }
            } catch (error) {
              const detail = error instanceof Error ? error.message : String(error)
              log(`Showcase SSR prerender failed route=${routePath}: ${detail}`, 'error')
              throw error
            }
          }
        })
        const outPath = join(ssrOutDir, 'prerendered.json')
        writeFileSync(outPath, JSON.stringify({ base: routeAssets.base, routes: rendered }))
        log(`Showcase SSR prerender completed: routes=${routePaths.length} output=${outPath} duration_ms=${Date.now() - startedAt}`, 'success')
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error)
        log(`Showcase SSR build failed duration_ms=${Date.now() - startedAt}: ${detail}`, 'error')
        throw error
      }
    },
  }
}

export default async (env: Parameters<typeof foundation>[0]) => {
  const web = import.meta.dirname
  const config = await foundation({
    ...env,
    cortex: {
      siteConfigFile: resolve(web, 'site.config.ts'),
      siteTsconfigFile: resolve(web, 'tsconfig.json'),
      runtimeDir: resolve(web, '../.runtime/showcase'),
      allowedDirs: [web],
      modulesDir: resolve(web, '../_modules/ts'),
      host: '127.0.0.1',
      port: 8000,
      apiUrl: 'http://127.0.0.1:8000',
      publicDir: resolve(web, '..'),
    },
  })
  return {
    ...config,
    base: '/.runtime/showcase/site/',
    define: {
      'import.meta.env.VITE_SHOWCASE': 'true',
      // The Library's technical references, rendered from their configs at build time.
      __LIBRARY_REFERENCE__: JSON.stringify(libraryReferences()),
      // Technology pages and engineering articles, resolved from their sources at build time.
      __LIBRARY_PUBLICATION__: JSON.stringify(libraryPublications()),
    },
    plugins: [...(config.plugins ?? []), rebootBuildInputs(), showcaseVersionManifest(), showcasePrerenderPlugin(web), {
      name: 'showcase-public-site-config',
      enforce: 'pre',
      load(id) {
        if (id !== resolve(web, 'config/site.json')) return null
        return import('node:fs/promises').then(async ({ readFile }) => {
          const source = JSON.parse(await readFile(id, 'utf8'))
          const { site, portal, home, home_door, pages } = source
          const areas = source.areas.map(({ id, display_name, route_namespace }: Record<string, string>) =>
            ({ id, display_name, route_namespace }))
          return JSON.stringify({ site, portal, home, home_door, pages, areas })
        })
      },
    }],
    publicDir: false,
    server: undefined,
  }
}
