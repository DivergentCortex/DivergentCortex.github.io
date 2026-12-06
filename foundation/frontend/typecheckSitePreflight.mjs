#!/usr/bin/env node
// Runs the exact check createViteConfig.ts runs via siteTypecheck.ts at the top of every Vite config
// load, without starting a dev server. A compile error here is the same error that would otherwise
// surface only after Vite tries to start, so a deploy script can run this first and catch it while the
// currently running services are still up.
// Usage: node typecheckSitePreflight.mjs <absolute path to the site's own directory, e.g. sites/web>
import { loadConfig } from '../../_modules/ts/tsconfig/dist/index.js'
import { getScriptRoot, joinPath, resolvePath } from '../../_modules/ts/tspaths/dist/index.js'
import { typecheckSite } from './siteTypecheck.ts'

const webDir = process.argv[2]
if (!webDir) {
  console.error('Usage: typecheckSitePreflight.mjs <absolute-site-directory>')
  process.exit(2)
}

// Mirrors exactly what sites/web/vite.config.ts computes for typecheckSite's settings. If that file's
// computation changes, this one needs the same change - it calls the real function, not a copy of it.
const frontendDir = getScriptRoot(import.meta.filename)
const site = loadConfig(joinPath(webDir, 'config', 'site.json'))
const runtimeDir = resolvePath(webDir, site.paths.runtime)
const siteTsconfigFile = joinPath(webDir, 'tsconfig.json')

try {
  await typecheckSite({ frontendDir, siteTsconfigFile, runtimeDir })
  process.exit(0)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
