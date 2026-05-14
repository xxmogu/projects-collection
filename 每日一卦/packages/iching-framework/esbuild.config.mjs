/**
 * iching-framework 浏览器 Bundle 构建配置
 * 使用 esbuild 打包为单文件 ESM 格式，供 android-ui 直接引用
 */
import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist-browser/iching-framework.mjs',
  bundle: true,
  format: 'esm',
  target: 'es2020',
  platform: 'browser',
  sourcemap: true,
  minifySyntax: true,
  // engineBridge 使用 Web Crypto API，浏览器中原生支持
  // hexagramData 的 initializeFromJsonFile 在浏览器中会优雅降级
  define: {
    'globalThis.crypto': 'crypto',
  },
  external: [],
});

console.log('✓ Browser bundle built: dist-browser/iching-framework.mjs');
