/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// La page d'exemple (demo/, npm run dev) et les essais des composants (test/, npm test). Une application ne lit
// pas ce fichier : elle compile src/ elle-meme, par ses imports #isno-ui (voir README.md). La page d'exemple et les
// essais importent comme elle, par le champ imports de package.json.
export default defineConfig({
  plugins: [vue()],
  build: { outDir: 'dist', emptyOutDir: true },
  test: { environment: 'happy-dom', include: ['test/**/*.test.ts'] },
});
