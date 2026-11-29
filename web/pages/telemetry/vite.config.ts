import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import { rebootBuildInputs } from '../../../ops/reboot/buildInputs'
import paths from '../../../config/paths.json' with { type: 'json' }

export default defineConfig({
  base: '/web/pages/telemetry/',
  plugins: [rebootBuildInputs(), {
    name: 'telemetry-asset-versions',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const script = bundle['telemetry.js']
      const style = bundle['telemetry.css']
      if (!script || script.type !== 'chunk' || !style || style.type !== 'asset') {
        this.error('Telemetry build assets are missing')
      }
      const hash = (content: string | Uint8Array) => createHash('sha256').update(content).digest('hex')
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ js: hash(script.code), css: hash(style.source) }) })
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: { alias: {
    '@telemetry/strings': new URL('../../../' + paths.pages.telemetry.strings, import.meta.url).pathname,
    '@telemetry/help': new URL('../../../' + paths.pages.telemetry.help, import.meta.url).pathname,
    '@telemetry/client-log': new URL('../../../' + paths.pages.telemetry.client_log, import.meta.url).pathname,
    '@telemetry/site': new URL('../../../' + paths.site, import.meta.url).pathname,
    '@/core': new URL('../../../foundation/frontend/src/core', import.meta.url).pathname,
    '@modules': new URL('../../../_modules/ts', import.meta.url).pathname,
    '@tanstack/react-query': new URL('./node_modules/@tanstack/react-query', import.meta.url).pathname,
    echarts: new URL('./node_modules/echarts', import.meta.url).pathname,
    'radix-ui': new URL('./node_modules/radix-ui', import.meta.url).pathname,
    react: new URL('./node_modules/react', import.meta.url).pathname,
    'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
    'lucide-react': new URL('./node_modules/lucide-react', import.meta.url).pathname,
  } },
  build: { outDir: 'dist', lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'telemetry.js', cssFileName: 'telemetry' } },
})
