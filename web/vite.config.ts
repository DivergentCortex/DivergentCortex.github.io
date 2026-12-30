import siteConfig from './config/site.json'

const { createRequire } = require('node:module') as typeof import('node:module')
const { loadConfig, mergeConfig } = require('../_modules/ts/tsconfig/dist/index.js') as typeof import('../_modules/ts/tsconfig/dist/index.js')
const { getScriptRoot, joinPath, resolvePath } = require('../_modules/ts/tspaths/dist/index.js') as typeof import('../_modules/ts/tspaths/dist/index.js')
const { init_log, log } = require('../_modules/ts/tslogger/dist/index.js') as typeof import('../_modules/ts/tslogger/dist/index.js')

interface SiteSettings {
  foundation: { dir: string }
  paths: { runtime: string; site_root: string }
  frontend: { host: string; port: number }
  api: { url: string }
  areas: Array<{ id: string; backend_url?: string; netdata_url?: string; grouped_backend_url?: string }>
}

const SITE_SETTINGS_FILE = 'config/site.json'
const LOCAL_SETTINGS_FILE = 'config/site.local.json'

/** The published site.json with site.local.json laid over it; the local file holds every listener and provider address. An absent local file reads as empty. */
function readSiteSettings(webDir: string): SiteSettings {
  const published = loadConfig(joinPath(webDir, SITE_SETTINGS_FILE))
  const { areas: localAreas, ...local } = loadConfig(joinPath(webDir, LOCAL_SETTINGS_FILE))
  const site = mergeConfig(published, local) as Partial<SiteSettings>
  // mergeConfig replaces lists, so the areas merge entry by entry on their id.
  const localEntries = (Array.isArray(localAreas) ? localAreas : []) as Array<{ id: string }>
  site.areas = (published.areas as Array<{ id: string }>).map((area) => mergeConfig(area, localEntries.find((entry) => entry.id === area.id))) as SiteSettings['areas']
  if (!site.api?.url || !site.frontend) throw new Error(`Missing api.url and frontend settings: define them in ${joinPath(webDir, LOCAL_SETTINGS_FILE)}`)
  return site as SiteSettings
}

module.exports = async function siteViteConfig(environment: { command: 'build' | 'serve'; mode: string }) {
  const webDir = getScriptRoot(__filename)
  const logFile = joinPath(resolvePath(webDir, siteConfig.paths.site_root), 'logs', 'cfg.frontend.log')
  init_log(logFile)
  // Vite bundles Foundation's configuration into its own tslogger instance, which opens no target of its own.
  // CMLOG_PATH is the logger's documented default-target override, so that instance writes to this same file.
  process.env.CMLOG_PATH = logFile
  log(`Site frontend configuration requested: directory=${webDir}`, 'info')
  try {
    const site = readSiteSettings(webDir)
    const runtimeDir = resolvePath(webDir, site.paths.runtime)
    const frontendDir = joinPath(resolvePath(webDir, site.foundation.dir), 'frontend')
    const requireFoundation = createRequire(joinPath(frontendDir, 'package.json'))
    const { loadConfigFromFile } = requireFoundation('vite') as typeof import('vite')
    const factoryEnvironment = {
      ...environment,
      cortex: {
        siteConfigFile: joinPath(webDir, 'site.config.ts'),
        siteTsconfigFile: joinPath(webDir, 'tsconfig.json'),
        runtimeDir,
        allowedDirs: [webDir],
        modulesDir: joinPath(resolvePath(webDir, site.paths.site_root), '_modules', 'ts'),
        host: site.frontend.host,
        port: site.frontend.port,
        apiUrl: site.api.url,
        publicDir: resolvePath(webDir, site.paths.site_root),
      },
    }
    const loaded = await loadConfigFromFile(factoryEnvironment, joinPath(frontendDir, 'createViteConfig.ts'))
    if (!loaded) throw new Error('Foundation did not return a Vite configuration.')
    const upstreamProxy: Record<string, import('vite').ProxyOptions> = {}
    for (const id of ['palimpsest', 'linchmoot']) {
      const area = site.areas.find((entry) => entry.id === id)
      if (!area?.backend_url) throw new Error(`Missing backend URL for ${id}`)
      const prefix = `/upstream/${id}`
      if (id === 'linchmoot') {
        if (!area.grouped_backend_url) throw new Error('Missing grouped LinchMoot backend URL')
        const grouped = `${prefix}/api/linchmoot`
        upstreamProxy[`^${grouped}/`] = {
          target: area.grouped_backend_url,
          changeOrigin: true,
          rewrite: path => path.substring(grouped.length),
          bypass: request => request.method === 'GET' || request.method === 'HEAD' ? undefined : false,
        }
        log(`Grouped LinchMoot proxy configured: target=${area.grouped_backend_url}`, 'info')
      }
      upstreamProxy[`^${prefix}/`] = {
        target: area.backend_url,
        changeOrigin: true,
        rewrite: (path) => path.substring(prefix.length),
        bypass: (request) => request.method === 'GET' || request.method === 'HEAD' ? undefined : false,
      }
    }
    const netdataUrl = site.areas.find(area => area.id === 'telemetry')?.netdata_url
    if (netdataUrl) {
      upstreamProxy['^/upstream/telemetry/api/(?:(?:v[12]/data|v1/charts)(?:\\?|$)|v1/function\\?function=processes$)'] = {
        target: netdataUrl,
        changeOrigin: true,
        rewrite: path => path.substring('/upstream/telemetry'.length),
        bypass: request => request.method === 'GET' || request.method === 'HEAD' ? undefined : false,
        configure: proxy => proxy.on('proxyReq', request => {
          request.removeHeader('cookie')
          request.removeHeader('authorization')
        }),
      }
    }
    loaded.config.server = {
      ...loaded.config.server,
      proxy: {
        '^/api/client-log(?:\\?|$)': { target: site.api.url, changeOrigin: false },
        ...loaded.config.server?.proxy,
        ...upstreamProxy,
      },
    }
    log(`Site frontend configuration prepared: foundation=${frontendDir}`, 'success')
    return loaded.config
  } catch (error) {
    log(`Site frontend configuration failed: ${error instanceof Error ? error.message : String(error)}`, 'error')
    throw error
  }
}
