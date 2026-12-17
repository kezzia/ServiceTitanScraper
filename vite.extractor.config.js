import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    lib: {
      entry: 'page-data-extractor.js',
      name: 'PageDataExtractor',
      formats: ['iife'],
      fileName: () => 'page-data-extractor.js',
    },
    rollupOptions: {
      output: {
        footer: 'PageDataExtractor.waitOnPageLoad();',
      },
    },
  },
});
