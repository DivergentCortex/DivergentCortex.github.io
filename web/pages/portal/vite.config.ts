import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import { rebootBuildInputs } from '../../../ops/reboot/buildInputs'

const portalArtwork = new URL('../../../brand-media/site/portal-master.png', import.meta.url).pathname

export default defineConfig({
  base: './',
  plugins: [
    rebootBuildInputs(),
    {
      name: 'portal-artwork-alias',
      resolveId(source) {
        if (source === './portal-master.png') return portalArtwork
        return null
      },
    },
    {
      name: 'portal-asset-versions',
      enforce: 'post',
      generateBundle(_options, bundle) {
        const script = bundle['portal.js']
        const style = bundle['portal.css']
        if (!script || script.type !== 'chunk' || !style || style.type !== 'asset') {
          this.error('Portal build assets are missing')
        }
        const hash = (content: string | Uint8Array) => createHash('sha256').update(content).digest('hex')
        this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ js: hash(script.code), css: hash(style.source) }) })
      },
    },
  ],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: {
    alias: {
      '@/core': new URL('../../../foundation/frontend/src/core', import.meta.url).pathname,
      react: new URL('./node_modules/react', import.meta.url).pathname,
      'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
    },
  },
  build: {
    outDir: 'dist',
    lib: {
      entry: { portal: 'src/main.tsx', 'browser-logger': '../../../_modules/ts/tslogger/dist/browser.js' },
      formats: ['es'],
      fileName: (_format, entryName) => entryName + '.js',
      cssFileName: 'portal',
    },
  },
})
