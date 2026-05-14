---
name: run-python-demo
description: 运行 Python 引擎演示
---

# 运行 Python 引擎演示

易览的 Python 原型引擎包含完整的易经算法实现。

## 运行演示

```bash
cd iching_engine && python demo.py
```

## 单独测试特定函数

```bash
cd iching_engine && python -c "
from engine import HexagramEngine

engine = HexagramEngine()

# 获取今天卦象
daily = engine.get_daily_hexagram()
print(f'今日卦象: {daily.hexagram.name_cn}')
print(f'卦辞: {daily.hexagram.judgment_cn}')

# 数字起卦
divination = engine.divine_by_numbers(3, 6, 9)
print(f'本卦: {divination.original_hexagram.name_cn}')
print(f'变卦: {divination.changed_hexagram.name_cn}')
"
```
