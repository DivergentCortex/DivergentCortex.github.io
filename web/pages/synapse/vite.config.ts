import { createHash } from 'node:crypto'
import { defineConfig } from 'vite'
import { rebootBuildInputs } from '../../../ops/reboot/buildInputs'

export default defineConfig({
  base: './',
  plugins: [rebootBuildInputs(), {
    name: 'synapse-asset-versions',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const script = bundle['synapse.js']
      const style = bundle['synapse.css']
      if (!script || script.type !== 'chunk' || !style || style.type !== 'asset') {
        this.error('Synapse build assets are missing')
      }
      const hash = (content: string | Uint8Array) => createHash('sha256').update(content).digest('hex')
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ js: hash(script.code), css: hash(style.source) }) })
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: {
    alias: {
      '@/core': new URL('../../../foundation/frontend/src/core', import.meta.url).pathname,
      '@modules': new URL('../../../_modules/ts', import.meta.url).pathname,
      react: new URL('./node_modules/react', import.meta.url).pathname,
      'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
      'lucide-react': new URL('./node_modules/lucide-react', import.meta.url).pathname,
      'radix-ui': new URL('./node_modules/radix-ui', import.meta.url).pathname,
      '@tanstack/react-query': new URL('./node_modules/@tanstack/react-query', import.meta.url).pathname,
    },
  },
  build: {
    outDir: 'dist',
    lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'synapse.js', cssFileName: 'synapse' },
    // main.tsx awaits the capture load at the top level, then imports the workspace; both stay in synapse.js.
    target: 'es2022',
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
