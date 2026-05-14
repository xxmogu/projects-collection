import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

const resolveWorkspacePath = (path: string) =>
  fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: 'src',
  envDir: resolveWorkspacePath('../..'),
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: true,
  },
  resolve: {
    alias: {
      '@yilan/iching': resolveWorkspacePath('../../packages/iching-framework/dist-browser/iching-framework.mjs'),
      '@yilan/bazi': resolveWorkspacePath('../../packages/bazi-engine/src/index.ts'),
      '@yilan/tarot': resolveWorkspacePath('../../packages/tarot-engine/src/index.ts'),
      '@yilan/ziwei': resolveWorkspacePath('../../packages/ziwei-engine/src/index.ts'),
      '@yilan/ai': resolveWorkspacePath('../../packages/ai-engine/src/index.ts'),
    },
  },
  server: {
    fs: {
      allow: [
        resolveWorkspacePath('../..'),
      ],
    },
  },
});
