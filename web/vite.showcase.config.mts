import { resolve } from 'node:path'
import foundation from '../foundation/frontend/createViteConfig'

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
      publicDir: resolve(web, 'public'),
    },
  })
  return {
    ...config,
    base: '/.runtime/showcase/site/',
    define: { 'import.meta.env.VITE_SHOWCASE': 'true' },
    plugins: [...(config.plugins ?? []), {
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
