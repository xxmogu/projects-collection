---
name: test-algorithms
description: 运行易览项目所有算法测试
---

# 测试算法

运行 TypeScript 框架和 JavaScript 前端的算法测试。

## TypeScript 框架测试

```bash
cd iching-framework && npm test
```

## 覆盖率报告

```bash
cd iching-framework && npm run test:coverage
```

## 浏览器端算法测试

```bash
# 直接在浏览器中打开测试页面
open android-ui/src/tests/index.html
```

## Python 引擎测试

```bash
cd iching_engine && python -c "
from engine import HexagramEngine
from models import DivinationResult

engine = HexagramEngine()

# 测试每日卦象
result = engine.get_daily_hexagram()
print(f'今日卦象: {result.hexagram.name_cn} ({result.hexagram.symbol})')

# 测试 64 卦全覆盖
print('64 卦覆盖验证...')
verified = engine.verify_coverage()
print(f'覆盖结果: {verified}')
"
```

## 跨语言一致性验证

```bash
cd iching_engine && python test_integration.py
```
