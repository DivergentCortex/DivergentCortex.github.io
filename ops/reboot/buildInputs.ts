// Vite plugin for ./reboot.sh. When the reboot runs a build it sets REBOOT_INPUTS_FILE, and this plugin writes the
// list of files the bundle compiled there: page source, Foundation and module sources, imported data, CSS and
// assets. The next reboot fingerprints exactly those files, so a data file the page only serves (and never
// imports) does not make it rebuild. Dependencies are left out: package.json and package-lock.json are
// fingerprinted on their own. A build run outside the reboot writes nothing and puts nothing in dist.
import { writeFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)), '../..')

// The module ids Rollup reports, as repository-relative paths, or absolute ones for files outside the repository
// (the _modules link resolves outside it). Virtual modules, queries and dependencies are dropped.
function compiledFiles(ids: Iterable<string>): string[] {
  const files = new Set<string>()
  for (const id of ids) {
    if (id.startsWith('\0')) continue
    const path = id.split('?')[0]
    if (!isAbsolute(path) || path.includes('/node_modules/')) continue
    const inside = relative(REPO_ROOT, path)
    files.add(inside.startsWith('..') ? path : inside)
  }
  return [...files].sort()
}

interface BundleContext {
  getModuleIds(): IterableIterator<string>
  error(message: string): never
}

export function rebootBuildInputs() {
  return {
    name: 'reboot-build-inputs',
    apply: 'build' as const,
    generateBundle(this: BundleContext) {
      const target = process.env.REBOOT_INPUTS_FILE
      if (!target) return
      const files = compiledFiles(this.getModuleIds())
      if (files.length === 0) this.error('reboot-build-inputs: the bundle reported no compiled files')
      writeFileSync(target, JSON.stringify(files) + '\n')
    },
  }
}
