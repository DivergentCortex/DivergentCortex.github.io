import { readFileSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Plugin, UserConfig } from 'vite'
import foundation from '../foundation/frontend/createViteConfig.ts'
import { rebootBuildInputs } from '../ops/reboot/buildInputs.ts'
import { libraryPublications, libraryReferences } from '../ops/install-library-entrypoints.mjs'
import { assertRouteStyled, collectShowcaseRouteAssets, type ClientOutput } from './routeAssets.ts'

async function withShowcaseFetch<T>(repoRoot: string, run: () => Promise<T>): Promise<T> {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async (input, init) => {
    const target = input instanceof Request ? input.url : String(input)
    const parsed = new URL(target, 'http://127.0.0.1')
    if (parsed.hostname !== '127.0.0.1') return originalFetch(input, init)
    const rel = decodeURIComponent(parsed.pathname).replace(/^\/+/, '')
    try {
      const bytes = await readFile(join(repoRoot, rel))
      return new Response(bytes, { status: 200, headers: { 'Content-Type': 'application/json' } })
    } catch {
      return new Response('Not found', { status: 404 })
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
      const client = builder.environments.client
      const server = builder.environments.ssr
      const built = await builder.build(client)
      const clientOutputs = (Array.isArray(built) ? built : [built]) as unknown as ClientOutput[]
      await builder.build(server)
      const outDir = resolve(builder.config.root, client.config.build.outDir)
      const shell = readFileSync(join(outDir, 'index.html'), 'utf8')
      const routeAssets = collectShowcaseRouteAssets(clientOutputs, web, builder.config.base, shell)
      const { prerenderShowcaseRoute } = (await import(pathToFileURL(join(ssrOutDir, 'prerender.mjs')).href)) as {
        prerenderShowcaseRoute(path: string): Promise<{ html: string; dehydratedState?: unknown }>
      }
      const rendered: Record<string, { html: string; dehydratedState?: unknown; headLinks: string }> = {}
      await withShowcaseFetch(repoRoot, async () => {
        for (const routePath of Object.keys(routeAssets.headLinksByRoute)) {
          const result = await prerenderShowcaseRoute(routePath)
          assertRouteStyled(routeAssets, routePath, result.html)
          rendered[routePath] = { ...result, headLinks: routeAssets.headLinksByRoute[routePath] }
        }
      })
      writeFileSync(join(ssrOutDir, 'prerendered.json'), JSON.stringify({ base: routeAssets.base, routes: rendered }))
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
