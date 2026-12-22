import type { ConfigEnv, Plugin, UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { getScriptRoot, joinPath, realPathIfPresent } from '../../_modules/ts/tspaths/dist/index.js'
import { requireAbsolutePath, requireAbsolutePaths } from '../../_modules/ts/tsvalidate/dist/index.js'
import { log } from '../../_modules/ts/tslogger/dist/index.js'
import { typecheckSite } from './siteTypecheck.ts'

const SITE_MODULE_ID = 'virtual:cortex-site'
const API_MODULE_ID = 'virtual:cortex-api'
const EMPTY_API_MODULE_ID = '\0virtual:cortex-api-empty'
const DEDUPED_PACKAGES = ['react', 'react-dom', '@tanstack/react-query', 'lucide-react', 'echarts']

interface CortexViteSettings {
  siteConfigFile: string
  siteTsconfigFile: string
  /** The site's named request and proxy route catalog. */
  apiConfigFile?: string
  runtimeDir: string
  allowedDirs: string[]
  modulesDir: string
  host: string
  port: number
  apiUrl: string
  /** The site's static files (brand media, films), served at the site root. */
  publicDir: string
}

interface CortexConfigEnv extends ConfigEnv {
  cortex: CortexViteSettings
}

function siteModulePlugin(siteConfigFile: string): Plugin {
  return {
    name: 'cortex-site-module',
    enforce: 'pre',
    resolveId(id) {
      return id === SITE_MODULE_ID ? siteConfigFile : null
    },
  }
}

function apiModulePlugin(apiConfigFile?: string): Plugin {
  return {
    name: 'cortex-api-module',
    enforce: 'pre',
    resolveId(id) {
      if (id !== API_MODULE_ID) return null
      return apiConfigFile ?? EMPTY_API_MODULE_ID
    },
    load(id) {
      return id === EMPTY_API_MODULE_ID ? 'export default { routes: {}, requests: {} }' : null
    },
  }
}

export default async function foundationConfig(environment: CortexConfigEnv): Promise<UserConfig> {
  const settings = environment.cortex
  const frontendDir = getScriptRoot(import.meta.filename)
  log(`Foundation configuration requested: frontend=${frontendDir}`, 'info')
  requireAbsolutePath(settings.siteConfigFile, 'siteConfigFile')
  if (settings.apiConfigFile) requireAbsolutePath(settings.apiConfigFile, 'apiConfigFile')
  requireAbsolutePath(settings.siteTsconfigFile, 'siteTsconfigFile')
  requireAbsolutePath(settings.runtimeDir, 'runtimeDir')
  requireAbsolutePaths(settings.allowedDirs, 'allowedDirs')
  requireAbsolutePath(settings.modulesDir, 'modulesDir')
  requireAbsolutePath(settings.publicDir, 'publicDir')
  await typecheckSite({ frontendDir, siteTsconfigFile: settings.siteTsconfigFile, runtimeDir: settings.runtimeDir })
  const proxyToApi = { target: settings.apiUrl, changeOrigin: true }
  const allow = [frontendDir, ...settings.allowedDirs, settings.modulesDir]
  const config: UserConfig = {
    root: frontendDir,
    publicDir: settings.publicDir,
    cacheDir: joinPath(settings.runtimeDir, 'vite'),
    plugins: [siteModulePlugin(settings.siteConfigFile), apiModulePlugin(settings.apiConfigFile), react(), tailwindcss()],
    resolve: {
      alias: { '@modules': settings.modulesDir, '@': joinPath(frontendDir, 'src') },
      dedupe: DEDUPED_PACKAGES,
    },
    server: {
      host: settings.host,
      port: settings.port,
      strictPort: true,
      fs: { allow: allow.flatMap((directory) => [directory, realPathIfPresent(directory)]) },
      proxy: { '/api': proxyToApi, '/health': proxyToApi },
    },
  }
  log(`Foundation configuration prepared: cache=${joinPath(settings.runtimeDir, 'vite')}`, 'success')
  return config
}
