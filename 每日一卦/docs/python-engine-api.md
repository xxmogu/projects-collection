# Python 引擎 API 参考

> iching_engine — 周易·每日一卦 Python 参考实现

## 快速开始

```python
from iching_engine import IChingEngine

engine = IChingEngine()

# 今日卦象
result = engine.get_daily_hexagram()

# 解读
reading = engine.interpret(result)
print(reading.advice)
```

## 核心类

### IChingEngine

核心调度器，统一入口。

| 方法 | 说明 |
|------|------|
| `divine_by_time(dt=None)` | 时间起卦（梅花易数核心方法） |
| `divine_by_numbers(n1, n2=None, n3=None)` | 数字起卦 |
| `divine_random(seed=None)` | 随机起卦 |
| `divine_by_material(count, extra=None)` | 物数起卦 |
| `divine_by_sound(count, interval=None)` | 声音起卦 |
| `divine_by_character(text)` | 文字起卦（字占） |
| `get_daily_hexagram(d=None)` | 每日一卦，日期确定性生成 |
| `get_historical_hexagram(d)` | 历史某日卦象 |
| `get_date_range_hexagrams(start, end)` | 日期范围卦象 |
| `interpret(result)` | 解读起卦结果 → `HexagramReading` |
| `quick_read(index)` | 快速查阅卦象基本信息 |
| `get_hexagram_info(index)` | 获取指定卦完整信息 |
| `list_all_hexagrams()` | 列出全部 64 卦概要 |
| `register_method(name, callable)` | 动态注册起卦方法 |

### DailyHexagram

每日卦象服务。

| 方法 | 说明 |
|------|------|
| `today()` | 今日卦象 |
| `today_reading()` | 今日卦象 + 解读 |
| `yesterday()` | 昨日卦象 |
| `tomorrow()` | 明日卦象（预览） |
| `get_by_date(d)` | 指定日期卦象 |
| `get_by_date_range(start, end)` | 日期范围卦象列表 |
| `last_week()` | 最近 7 天卦象 |
| `this_month(year, month)` | 本月所有卦象 |
| `check_special_days(d)` | 特殊含义检查 |
| `describe_algorithm()` | 算法原理说明 |

### HexagramInterpreter

七层解读引擎。

| 方法 | 说明 |
|------|------|
| `interpret(result)` | 全面解读 → `HexagramReading` |

解读包含：卦辞、大象传、爻辞、变爻分析、互卦、体用生克、综合解读、行事建议。

## 数据模型

### Hexagram（六十四卦）

| 属性 | 类型 | 说明 |
|------|------|------|
| `index` | `int` | 卦序 1-64 |
| `name` | `str` | 卦名 |
| `name_cn` | `str` | 全名（如"乾为天"） |
| `symbol` | `str` | Unicode 卦符 |
| `pinyin` | `str` | 拼音 |
| `upper_trigram` | `Trigram` | 上卦（外卦） |
| `lower_trigram` | `Trigram` | 下卦（内卦） |
| `binary` | `str` | 六爻二进制 |
| `judgment` | `str` | 卦辞原文 |
| `judgment_cn` | `str` | 卦辞白话 |
| `image` | `str` | 大象传原文 |
| `image_cn` | `str` | 大象传白话 |
| `lines` | `tuple[Line]` | 六爻 |
| `attribute` | `str` | 卦德属性 |
| `element` | `str` | 五行 |
| `direction` | `str` | 方位 |

### Trigram（八卦）

| 属性 | 说明 |
|------|------|
| `name` | 卦名（乾兑离震巽坎艮坤） |
| `symbol` | 卦符（☰☱☲☳☴☵☶☷） |
| `element` | 五行 |
| `direction` | 方位 |
| `nature` | 自然象征 |
| `binary` | 三爻二进制 |

### DivinationResult（起卦结果）

| 属性 | 说明 |
|------|------|
| `original_hexagram` | 本卦 |
| `changing_lines` | 变爻列表 |
| `changed_hexagram` | 变卦（之卦） |
| `mutual_hexagram` | 互卦 |
| `reversed_hexagram` | 综卦 |
| `opposite_hexagram` | 错卦 |
| `method` | 起卦方法 |
| `seed_info` | 起卦参数 |

### HexagramReading（卦象解读）

| 属性 | 说明 |
|------|------|
| `judgment_reading` | 卦辞解读 |
| `image_reading` | 大象解读 |
| `line_readings` | 爻辞解读列表 |
| `changing_analysis` | 变爻综合分析 |
| `mutual_reading` | 互卦解读 |
| `body_use_analysis` | 体用生克分析 |
| `comprehensive` | 综合解读 |
| `advice` | 行事建议 |

## 扩展接口

### IDivinationMethod

自定义起卦方法接口。

```python
class CoinDivination(IDivinationMethod):
    name = "coin"
    description = "金钱卦"

    def divine(self, **kwargs):
        # 实现起卦逻辑
        return DivinationResult(...)
```

### IInterpretationPlugin

自定义解读插件接口。

```python
class MyPlugin(IInterpretationPlugin):
    name = "my-style"

    def interpret(self, result):
        # 实现解读逻辑
        return HexagramReading(...)
```

### IStorageBackend

存储后端接口，支持 `save`/`load`/`delete`/`list_keys`。

## 数据查询

```python
from iching_engine.hexagram_data import (
    HEXAGRAMS,              # list[Hexagram] — 全部 64 卦
    HEXAGRAM_MAP,           # dict[int, Hexagram] — 序号 → 卦
    HEXAGRAM_BINARY_MAP,    # dict[str, Hexagram] — 二进制 → 卦
    get_hexagram,           # (index|name|binary) → Hexagram
    get_hexagram_by_trigrams,  # (lower, upper) → Hexagram
)

from iching_engine.trigrams import (
    TRIGRAMS,               # dict[str, Trigram] — 八卦
    get_trigram_by_number,  # int → Trigram (先天八卦数)
    generate_wuxing_relation,  # 两卦五行关系
)
```

## 数据源

引擎从 `data/` 目录加载共享 JSON 数据文件：

| 文件 | 用途 |
|------|------|
| `data/zhouyi_64_hexagrams.json` | 64 卦完整数据（384 爻辞） |
| `data/shengchen_bazi.json` | 八字体系数据 |
| `data/tarot_cards.json` | 78 张塔罗牌数据 |
