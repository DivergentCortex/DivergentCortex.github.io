import { defineConfig, mergeConfig } from 'vite'
import page from './vite.config'
const repo = new URL('../../../', import.meta.url).pathname
export default mergeConfig(page, defineConfig({
  root: repo + 'foundation/frontend',
  base: '/',
  optimizeDeps: { entries: ['tests/pages/FoundationTreatments.html'] },
  server: { host: '127.0.0.1', port: 4180, strictPort: true,
    fs: { allow: [repo, '/home/savage-henry/projects/modules'] } },
}))
