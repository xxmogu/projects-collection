# 易览（Yilan）· 东方智慧生活平台

> 以最轻量的方式将《易经》智慧融入日常生活 —— 每日一卦，日有所得。

用户每天打开 App 即可获取一卦，阅读卦辞、大象辞及白话解读，同时融合黄历信息（农历日期、干支、节气等）。平台逐步扩展至生辰八字命理分析、塔罗牌占卜等多元传统文化与心灵探索模块。

---

## 功能总览

| 模块 | 功能 | 状态 |
|------|------|------|
| **周易每日一卦** | 每日卦象展示、64卦浏览、卦辞解读、黄历融合 | ✅ MVP |
| **生辰八字** | 八字命盘计算、五行分析、十神解读、大运流年 | 🚧 Phase 2 |
| **塔罗牌占卜** | 78张塔罗牌、8+经典牌阵、正逆位解读 | 🚧 Phase 2 |
| **系统集成** | 响应式布局、历史记录、导出分享、多设备适配 | 🚧 Phase 2 |

---

## 项目组成

```
易览/
├── android-ui/            ← 📱 Android 前端应用（Material Design 3 + Capacitor）
├── iching-framework/      ← 🧩 TypeScript 易经原子框架（核心算法库）
├── iching_engine/         ← 🐍 Python 易经引擎（算法原型/参考实现）
├── bazi-engine/           ← 🎋 八字命理计算引擎
├── tarot-engine/          ← 🃏 塔罗牌占卜引擎
├── docs/                  ← 📋 项目文档（设计规范、Bug 跟踪、算法说明）
├── data/                  ← 📊 共享数据（64卦、八字、紫微、占星、塔罗等）
└── DIRECTORY.md           ← 📄 完整目录结构说明
```

| 模块 | 技术栈 | 角色 |
|------|--------|------|
| **android-ui/** | HTML5 + CSS3 + JS (MD3) + Capacitor 6 | 用户可直接使用的 Android 应用 |
| **iching-framework/** | TypeScript（零运行时依赖） | 生产级核心算法与业务逻辑库 |
| **iching_engine/** | Python 3 | 算法原型验证与参考实现 |
| **bazi-engine/** | TypeScript（零运行时依赖） | 生辰八字命理计算引擎 |
| **tarot-engine/** | TypeScript（零运行时依赖） | 塔罗牌占卜核心引擎 |
| **docs/design/** | JSON 格式规范文档 | 14 步完整设计规范 |
| **data/** | JSON | 64卦、八字、紫微、占星、塔罗权威数据源 |

---

## 快速开始

### 使用 Android 应用

```bash
# 直接安装预构建 APK
adb install android-ui/周易每日一卦-v1.0.0-release.apk

# 或在浏览器中直接打开 Web 版本
open android-ui/src/index.html
```

### 使用 TypeScript 框架库

```typescript
import { bootstrap } from 'iching-framework';
import hexagramData from './data/zhouyi_64_hexagrams.json';

const { dailyService, divinationService, hexagramService } =
  bootstrap(hexagramData.hexagrams);

// 获取今日卦象
const today = dailyService.getToday();
console.log(today.originalHexagram.symbol, today.originalHexagram.nameCN);
// => ䷍ 火天大有

// 数字起卦
const result = divinationService.divineByNumbers({ n1: 3, n2: 6, n3: 9 });
console.log(result.reading.comprehensive);
```

### 使用八字计算引擎

```typescript
import { BaziEngine } from 'bazi-engine';
import baziData from './data/shengchen_bazi.json';

const engine = new BaziEngine(baziData);

// 计算生辰八字
const bazi = engine.calculate({
  year: 1990, month: 5, day: 15,
  hour: 14, minute: 30,
  calendar: 'solar',      // 'solar' | 'lunar'
  location: 'Asia/Shanghai'
});

console.log(bazi.pillars);       // 四柱（年、月、日、时）
console.log(bazi.wuxingReport);  // 五行强弱分析
console.log(bazi.relations);     // 十神关系
```

### 使用塔罗牌占卜引擎

```typescript
import { TarotEngine } from 'tarot-engine';
import tarotData from './data/tarot_cards.json';

const engine = new TarotEngine(tarotData);

// 凯尔特十字牌阵
const reading = engine.dealSpread('celticCross', {
  question: '我未来的事业发展方向是什么？',
  category: 'career'
});

console.log(reading.positions);    // 10张牌的位置信息
console.log(reading.interpretation); // 综合解读
```

### 运行 Python 引擎

```bash
cd iching_engine
python demo.py
```

---

## 核心算法

### 每日卦象确定性算法

```
hexagramIndex = (daysSinceEpoch % 64) + 1
EPOCH = 2024-01-01T00:00:00Z

特性：
- 纯函数：相同日期 → 相同卦象（全球一致）
- 一年内覆盖全部 64 卦
- 可预知任意日期的卦象
```

### 体用生克分析（梅花易数）

| 关系 | 五行逻辑 | 吉凶 |
|------|---------|------|
| 比和 | 五行相同 | 大吉 |
| 用生体 | 用 → 体 生 | 大吉 |
| 体生用 | 体 → 用 生 | 有耗 |
| 体克用 | 体 → 用 克 | 费力 |
| 用克体 | 用 → 体 克 | 有阻 |

### 生辰八字计算算法

基于《三命通会》《渊海子平》等权威命理典籍，实现完整的八字命理计算引擎：

```
输入：出生年月日时分 + 出生地点（时区）
        │
        ▼
┌──────────────────────────┐
│ Step 1: 节气边界计算      │
│   • 确定年柱分界（立春）   │
│   • 确定月柱分界（节气）   │
│   • 处理闰月特殊情况      │
└──────────┬───────────────┘
           ▼
┌──────────────────────────┐
│ Step 2: 四柱干支计算      │
│   • 年柱：立春为界        │
│   • 月柱：节气月建        │
│   • 日柱：公历→干支转换   │
│   • 时柱：时辰地支+日干    │
└──────────┬───────────────┘
           ▼
┌──────────────────────────┐
│ Step 3: 命盘展开分析      │
│   • 五行强弱量化          │
│   • 十神关系推导          │
│   • 纳音五行匹配          │
│   • 格局初步判定          │
│   • 大运起运计算          │
└──────────┬───────────────┘
           ▼
         输出 BaziChart
```

### 塔罗牌随机抽牌算法

采用混合真随机数生成器（HTRNG），融合密码学级随机数与用户交互熵源：

```
crypto.getRandomValues() + 触摸事件熵 + 牌序Fisher-Yates洗牌
              │
              ▼
         HMAC-SHA512 混合
              │
              ▼
     均匀映射到 0-77 牌序空间
              │
              ▼
        正逆位判定（额外1bit随机）
```

---

## 项目状态

当前为 **Phase 2** 开发阶段：
- ✅ Phase 1 MVP：游客可查看今日卦象、浏览全部 64 卦、查看历史记录
- 🚧 Phase 2：生辰八字模块、塔罗牌占卜模块、系统集成优化

查看完整进度规划：[docs/design/step-10-项目进度规划.json](docs/design/step-10-项目进度规划.json)

查看已知 Bug：[docs/bugs.json](docs/bugs.json)

---

## 文档导航

| 需求 | 文档 |
|------|------|
| 项目整体设计 | [docs/design/](docs/design/) — 从 step-01 开始按序阅读 |
| 目录结构详解 | [DIRECTORY.md](DIRECTORY.md) — 含命名规范与组织原则 |
| Android UI 模块 API | [docs/android-ui-module-api.json](docs/android-ui-module-api.json) — 重构后模块接口文档 |
| 框架 API 参考 | [iching-framework/src/index.ts](iching-framework/src/index.ts) |
| 算法详解 | [docs/ALGORITHM.md](docs/ALGORITHM.md) |
| 八字模块设计 | [docs/design/step-11-生辰八字模块详细设计.json](docs/design/step-11-生辰八字模块详细设计.json) |
| 塔罗模块设计 | [docs/design/step-12-塔罗牌模块详细设计.json](docs/design/step-12-塔罗牌模块详细设计.json) |
| 系统集成与UX | [docs/design/step-13-系统集成与用户体验优化.json](docs/design/step-13-系统集成与用户体验优化.json) |
| 质量验收标准 | [docs/design/step-14-质量验收标准.json](docs/design/step-14-质量验收标准.json) |
| API 接口设计 | [docs/design/step-06-接口设计.json](docs/design/step-06-接口设计.json) |
| 安全策略 | [docs/design/step-07-安全策略.json](docs/design/step-07-安全策略.json) |
| 已知 Bug（已全部修复） | [docs/bugs.json](docs/bugs.json) |

## 测试

```bash
# 浏览器中打开测试页面
open android-ui/src/tests/index.html

# 或在终端运行算法测试
cd android-ui/src && node --input-type=module -e "
import './tests/test-algorithms.js';
"
```

---

## 扩展方向

| 扩展类型 | 涉及模块 | 示例 |
|---------|----------|------|
| 新起卦方法 | `plugins/IDivinationMethod` | 金钱卦、米卦 |
| 解读风格 | `plugins/IInterpretationPlugin` | 儒理派、象数派 |
| 存储后端 | `plugins/IStorageBackend` | SQLite、PostgreSQL |
| 新算法 | `algorithms/` | 农历精确算法、节气关联 |
| **生辰八字** | `bazi-engine/` | 八字命盘计算、五行分析、十神解读、大运流年 |
| **塔罗牌占卜** | `tarot-engine/` | 78张塔罗牌、8+牌阵、正逆位解读、牌阵分析 |
| **紫微斗数** | `ziwei-engine/` | 十四主星、十二宫垣、四化星（预留接口） |
| **星座运势** | `astrology-engine/` | 12星座、行星相位、运势解读（预留接口） |
