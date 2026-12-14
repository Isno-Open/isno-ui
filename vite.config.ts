/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';

// La page d'exemple (demo/, npm run dev) et les essais des composants (test/, npm test). Une application ne lit
// pas ce fichier : elle compile src/ elle-meme, par son alias @isno-ui (voir README.md).
export default defineConfig({
  plugins: [vue()],
  resolve: { alias: { '@isno-ui': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: 'dist', emptyOutDir: true },
  test: { environment: 'happy-dom', include: ['test/**/*.test.ts'] },
});
