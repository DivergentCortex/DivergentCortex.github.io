import siteConfig from './config/site.json'

const { createRequire } = require('node:module') as typeof import('node:module')
const { existsSync, readFileSync } = require('node:fs') as typeof import('node:fs')
const { getScriptRoot, joinPath, resolvePath } = require('../_modules/ts/tspaths/dist/index.js') as typeof import('../_modules/ts/tspaths/dist/index.js')
const { init_log, log } = require('../_modules/ts/tslogger/dist/index.js') as typeof import('../_modules/ts/tslogger/dist/index.js')

interface SiteSettings {
  foundation: { dir: string }
  paths: { runtime: string; site_root: string }
  frontend: { host: string; port: number }
  api: { url: string }
  areas: Array<{ id: string; backend_url?: string; netdata_url?: string; grouped_backend_url?: string }>
}

type Settings = Record<string, unknown>

const LOCAL_SETTINGS_FILE = 'config/site.local.json'

function isSettings(value: unknown): value is Settings {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Lays the local settings over the published ones: objects merge by key, `areas` entries merge by `id`, any other value is replaced. */
function mergeSettings(base: Settings, local: Settings): Settings {
  const merged: Settings = { ...base }
  for (const [key, value] of Object.entries(local)) {
    const current = merged[key]
    if (key === 'areas' && Array.isArray(current) && Array.isArray(value)) {
      merged[key] = current.map((area: Settings) => mergeSettings(area, value.find((entry: Settings) => entry.id === area.id) ?? {}))
    } else if (isSettings(current) && isSettings(value)) {
      merged[key] = mergeSettings(current, value)
    } else {
      merged[key] = value
    }
  }
  return merged
}

/** The published site.json plus the machine's own addresses from site.local.json, which holds every listener and provider address. */
function readSiteSettings(webDir: string): SiteSettings {
  const localFile = joinPath(webDir, LOCAL_SETTINGS_FILE)
  const local: Settings = existsSync(localFile) ? JSON.parse(readFileSync(localFile, 'utf8')) : {}
  const site = mergeSettings(siteConfig, local) as unknown as Partial<SiteSettings>
  if (!site.api?.url || !site.frontend) throw new Error(`Missing api.url and frontend settings: define them in ${localFile}`)
  return site as SiteSettings
}

module.exports = async function siteViteConfig(environment: { command: 'build' | 'serve'; mode: string }) {
  const webDir = getScriptRoot(__filename)
  const site = readSiteSettings(webDir)
  const runtimeDir = resolvePath(webDir, site.paths.runtime)
  const logFile = joinPath(resolvePath(webDir, site.paths.site_root), 'logs', 'cfg.frontend.log')
  init_log(logFile)
  // Vite bundles Foundation's configuration into its own tslogger instance, which opens no target of its own.
  // CMLOG_PATH is the logger's documented default-target override, so that instance writes to this same file.
  process.env.CMLOG_PATH = logFile
  log(`Site frontend configuration requested: directory=${webDir}`, 'info')
  try {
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
    for (const id of ['palimpsest', 'synapse']) {
      const area = site.areas.find((entry) => entry.id === id)
      if (!area?.backend_url) throw new Error(`Missing backend URL for ${id}`)
      const prefix = `/upstream/${id}`
      if (id === 'synapse') {
        if (!area.grouped_backend_url) throw new Error('Missing grouped Synapse backend URL')
        const grouped = `${prefix}/api/synapse`
        upstreamProxy[`^${grouped}/`] = {
          target: area.grouped_backend_url,
          changeOrigin: true,
          rewrite: path => path.substring(grouped.length),
          bypass: request => request.method === 'GET' || request.method === 'HEAD' ? undefined : false,
        }
        log(`Grouped Synapse proxy configured: target=${area.grouped_backend_url}`, 'info')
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
