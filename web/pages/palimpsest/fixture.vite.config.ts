import { realpathSync } from 'node:fs'
import { defineConfig, mergeConfig } from 'vite'
import page from './vite.config'
const repo = new URL('../../../', import.meta.url).pathname
// The repository's _modules link points at the shared modules; Vite serves files from where the link resolves.
const modules = realpathSync(repo + '_modules')
export default mergeConfig(page, defineConfig({
  root: repo + 'foundation/frontend',
  base: '/',
  optimizeDeps: { entries: ['tests/pages/FoundationTreatments.html'] },
  server: { host: '127.0.0.1', port: 4180, strictPort: true,
    fs: { allow: [repo, modules] } },
}))
