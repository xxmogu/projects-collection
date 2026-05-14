# 每日卦象更新工作流

当需要更新每日卦象数据或算法时执行。

## 步骤

1. **验证算法正确性**
   - 运行 `cd iching-framework && npm test`
   - 检查 `determineDailyHexagram()` 的基准日期(EPOCH)

2. **更新 64 卦数据**（如需）
   - 修改 `data/zhouyi_64_hexagrams.json`
   - 验证 JSON 结构完整性

3. **验证 Python 一致性**
   - 运行 `cd iching_engine && python demo.py`
   - 对比 TS 和 Python 的卦象输出

4. **重建前端 bundle**
   - 运行 `cd iching-framework && npm run build:browser`
   - 将 bundle 复制到 android-ui

5. **构建 APK 验证**
   - 运行 `build-apk` skill
