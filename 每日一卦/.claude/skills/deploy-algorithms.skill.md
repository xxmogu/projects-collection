---
name: deploy-algorithms
description: 将框架算法部署到 Android 前端中
---

# 部署算法到前端

将 iching-framework 的 TypeScript 算法编译为浏览器可用的 bundle，并集成到 android-ui 中。

## 流程

1. **构建浏览器 Bundle**:
   ```bash
   cd iching-framework
   npm run build:browser   # dist-browser/iching-framework.mjs
   ```

2. **复制到前端**:
   ```bash
   cp iching-framework/dist-browser/iching-framework.mjs android-ui/src/lib/
   ```

3. **在前端中引用**:
   ```html
   <script type="module">
     import { bootstrap, determineDailyHexagram } from './lib/iching-framework.mjs';
   </script>
   ```

## 注意事项

- 确保 framework 的 `tsconfig.json` 使用 ES2020 模块
- `engineBridge.ts` 使用 Web Crypto API（浏览器兼容），非 Node crypto
- 浏览器中不能使用 `initializeFromJsonFile()`，使用 `initializeHexagramData()` 替代
