import { defineConfig } from 'vite'

export default defineConfig({
  base: '/web/pages/synapse/',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  resolve: {
    alias: {
      react: new URL('./node_modules/react', import.meta.url).pathname,
      'react-dom': new URL('./node_modules/react-dom', import.meta.url).pathname,
      'lucide-react': new URL('./node_modules/lucide-react', import.meta.url).pathname,
    },
  },
  build: {
    outDir: 'dist',
    lib: { entry: 'src/main.tsx', formats: ['es'], fileName: () => 'synapse.js', cssFileName: 'synapse' },
  },
})
