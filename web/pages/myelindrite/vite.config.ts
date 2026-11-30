import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import { rebootBuildInputs } from '../../../ops/reboot/buildInputs'

export default defineConfig({
  base: './',
  plugins: [rebootBuildInputs(), {
    name: 'myelindrite-asset-versions',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const script = bundle['myelindrite.js']
      const style = bundle['myelindrite.css']
      if (!script || script.type !== 'chunk' || !style || style.type !== 'asset') {
        this.error('MyelinDrite build assets are missing')
      }
      const hash = (content: string | Uint8Array) => createHash('sha256').update(content).digest('hex')
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ js: hash(script.code), css: hash(style.source) }) })
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: {
    dedupe: ['radix-ui'],
    alias: {
      '@/core': new URL('../../../foundation/frontend/src/core', import.meta.url).pathname,
      react: new URL('./node_modules/react', import.meta.url).pathname,
      'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
      'lucide-react': new URL('./node_modules/lucide-react', import.meta.url).pathname,
      '@modules': new URL('../../../_modules/ts', import.meta.url).pathname,
    },
  },
  build: {
    outDir: 'dist',
    lib: {
      entry: { myelindrite: 'src/main.tsx', loadFailure: 'src/loadFailure.ts' },
      formats: ['es'],
      fileName: (_format, entryName) => entryName + '.js',
      cssFileName: 'myelindrite',
    },
  },
})
