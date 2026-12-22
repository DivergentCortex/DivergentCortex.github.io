import { readdirSync, writeFileSync } from 'node:fs'
import { getRawEnvironment, loadConfig } from '../../_modules/ts/tsconfig/dist/index.js'
import { ensureDirectory, getScriptRoot, joinPath, resolvePath } from '../../_modules/ts/tspaths/dist/index.js'
import { execFileWithInput } from '../../_modules/ts/tsprocess/dist/index.js'
import { log } from '../../_modules/ts/tslogger/dist/index.js'

interface SiteTypecheckSettings {
  frontendDir: string
  siteTsconfigFile: string
  runtimeDir: string
}

const TYPECHECK_TIMEOUT_MS = 30_000

/** Compiler inheritance follows the same absolute Foundation location as Vite. */
export async function typecheckSite(settings: SiteTypecheckSettings): Promise<string> {
  const configFile = joinPath(settings.runtimeDir, 'tsconfig.site.json')
  log(`Site typecheck requested: config=${configFile}`, 'info')
  const foundationConfig = joinPath(settings.frontendDir, 'tsconfig.json')
  const base = loadConfig(foundationConfig) as { compilerOptions: { paths: Record<string, string[]> } }
  const site = loadConfig(settings.siteTsconfigFile) as { compilerOptions: { paths: Record<string, string[]> } }
  const paths = Object.fromEntries([
    ...Object.entries(base.compilerOptions.paths).map(([alias, entries]) =>
      [alias, entries.map((entry) => resolvePath(settings.frontendDir, entry))]),
    ...Object.entries(site.compilerOptions.paths).map(([alias, entries]) =>
      [alias, entries.map((entry) => resolvePath(getScriptRoot(settings.siteTsconfigFile), entry))]),
  ])
  const declarationEntries = readdirSync(joinPath(settings.frontendDir, 'src'), { recursive: true, encoding: 'utf8' })
    .filter((entry) => entry.endsWith('.d.ts'))
    .map((entry) => joinPath(settings.frontendDir, 'src', entry))
  ensureDirectory(settings.runtimeDir)
  writeFileSync(configFile, JSON.stringify({
    extends: [foundationConfig, settings.siteTsconfigFile],
    compilerOptions: { paths },
    files: declarationEntries,
  }, null, 2) + '\n')
  const result = await execFileWithInput(
    joinPath(settings.frontendDir, 'node_modules', '.bin', 'tsc'),
    ['--noEmit', '-p', configFile],
    { timeoutMs: TYPECHECK_TIMEOUT_MS, stdin: '', env: getRawEnvironment(), cwd: settings.frontendDir },
  )
  if (result.code !== 0) throw new Error(`Site typecheck failed: ${result.stdout}${result.stderr}`)
  log(`Site typecheck passed: config=${configFile}`, 'success')
  return configFile
}
