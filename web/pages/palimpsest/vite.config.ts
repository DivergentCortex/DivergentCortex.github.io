import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import paths from '../../../config/paths.json' with { type: 'json' }

export default defineConfig({
  base: '/web/pages/palimpsest/',
  plugins: [{
    name: 'palimpsest-asset-versions',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const script = bundle['palimpsest.js']
      const style = bundle['palimpsest.css']
      if (!script || script.type !== 'chunk' || !style || style.type !== 'asset') {
        this.error('Palimpsest build assets are missing')
      }
      const hash = (content: string | Uint8Array) => createHash('sha256').update(content).digest('hex')
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ js: hash(script.code), css: hash(style.source) }) })
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: { alias: {
    '@palimpsest/strings': new URL('../../../' + paths.pages.palimpsest.strings, import.meta.url).pathname,
    '@palimpsest/help': new URL('../../../' + paths.pages.palimpsest.help, import.meta.url).pathname,
    '@palimpsest/api': new URL('../../../' + paths.pages.palimpsest.api, import.meta.url).pathname,
    '@palimpsest/series': new URL('../../../' + paths.pages.palimpsest.presentation_series, import.meta.url).pathname,
    '@palimpsest/client-log': new URL('../../../' + paths.pages.palimpsest.client_log, import.meta.url).pathname,
    '@palimpsest/site': new URL('../../../' + paths.site, import.meta.url).pathname,
    '@/core': new URL('../../../foundation/frontend/src/core', import.meta.url).pathname,
    '@modules': new URL('../../../_modules/ts', import.meta.url).pathname,
    '@tanstack/react-query': new URL('./node_modules/@tanstack/react-query', import.meta.url).pathname,
    echarts: new URL('./node_modules/echarts', import.meta.url).pathname,
    'radix-ui': new URL('./node_modules/radix-ui', import.meta.url).pathname,
    react: new URL('./node_modules/react', import.meta.url).pathname,
    'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
    'lucide-react': new URL('./node_modules/lucide-react', import.meta.url).pathname,
  } },
  build: { outDir: 'dist', lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'palimpsest.js', cssFileName: 'palimpsest' } },
})
