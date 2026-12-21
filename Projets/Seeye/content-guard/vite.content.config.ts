import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({ build: { outDir: 'dist/extension', emptyOutDir: false,
  lib: { entry: resolve('apps/extension/content.ts'), name: 'SeeyeContent', formats: ['iife'], fileName: () => 'content.js' } } });
