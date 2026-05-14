# 添加新功能模块工作流

当需要向易览添加新模块（如紫微斗数、星座运势）时执行。

## 步骤

1. **研究设计规范**
   - 查看 `docs/design/` 中的设计文档
   - 确认模块接口和数据格式

2. **添加数据文件**
   - 在 `data/` 下创建对应的 JSON 数据文件
   - 遵循现有数据模式（参考 `zhouyi_64_hexagrams.json`）

3. **创建引擎目录**
   - 在根目录创建 `xxx-engine/`（TypeScript，遵循分层架构）
   - 在 `iching_engine/` 创建对应的 Python 原型

4. **实现算法层**
   - `core/types.ts` — 类型定义
   - `core/enums.ts` — 枚举定义
   - `algorithms/*.ts` — 纯函数算法

5. **前端集成**
   - 在 `android-ui/src/js/modules/` 创建对应 JS 文件
   - 在 `ui.js` 中添加页面渲染器
   - 在 `index.html` 中添加导航入口

6. **测试验证**
   - 在浏览器中打开所有页面
   - 验证核心算法输出
