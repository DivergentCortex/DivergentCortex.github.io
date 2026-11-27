import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    outDir: '../../../foundation/frontend/src/core/layout/generated',
    emptyOutDir: false,
    lib: {
      entry: '../../../_modules/js/jslogger/browser.js',
      formats: ['es'],
      fileName: () => 'jslogger.browser.js',
    },
  },
})
