import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  root: 'apps/extension', publicDir: 'public',
  build: { outDir: '../../dist/extension', emptyOutDir: true,
    rollupOptions: { input: { background: resolve('apps/extension/background.ts'), popup: resolve('apps/extension/popup.html') }, output: { entryFileNames: '[name].js' } } }
});
