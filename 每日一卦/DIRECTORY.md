# 易览（Yilan）· 项目目录说明文档

> **项目定位**：周易每日一卦 Android 应用 —— 以最轻量的方式将《易经》智慧融入日常生活，用户每天打开即可获取一卦，阅读卦辞、大象辞及白话解读，同时融合黄历信息。平台逐步扩展至生辰八字命理分析、塔罗牌占卜等多元传统文化与心灵探索模块。

---

## 一、项目整体结构

```
易览/
├── docs/                            ← 📋 项目文档
│   ├── design/                      ←   设计规范文档（14 步）
│   ├── bugs.json                    ←   Bug 跟踪记录
│   ├── phase5-release-audit.md      ←   Phase 5 发布验收记录
│   └── ALGORITHM.md                 ←   核心算法说明
├── archive/                         ← 📦 项目归档快照
│   ├── AGENTS_v1.1.0_2026-05-11.md  ←   v1.1.0 AGENTS 快照
│   ├── CHANGELOG_v1.1.0_2026-05-11.md ← v1.1.0 CHANGELOG 快照
│   ├── DIRECTORY_v1.1.0_2026-05-11.md ← v1.1.0 DIRECTORY 快照
│   └── .env.example_v1.1.0_2026-05-11 ← v1.1.0 环境变量模板快照
├── data/                            ← 📊 共享数据
│   ├── zhouyi_64_hexagrams.json     ←   64 卦完整数据集
│   ├── shengchen_bazi.json          ←   生辰八字体系数据（天干地支、五行、十神）
│   ├── tarot_cards.json             ←   塔罗牌体系完整78张牌信息
│   ├── ziwei_doushu.json            ←   紫微斗数体系核心数据（星曜、宫垣、四化）
│   └── western_astrology.json       ←   西方占星体系核心数据（星座、行星、宫位、相位）
├── iching-framework/               ← 🧩 TypeScript 易经原子框架库
│   └── src/                         ←   分层架构源码
├── iching_engine/                   ← 🐍 Python 易经引擎（算法原型）
├── bazi-engine/                     ← 🎋 生辰八字命理计算引擎（TypeScript）
│   └── src/                         ←   八字计算与解读源码
├── tarot-engine/                    ← 🃏 塔罗牌占卜核心引擎（TypeScript）
│   └── src/                         ←   抽牌算法与解读源码
├── ziwei-engine/                    ←   紫微斗数命盘基础引擎（TypeScript）
│   └── src/                         ←   星曜排布、宫位与四化源码
├── astrology-engine/                ←   西方占星基础引擎（TypeScript）
│   └── src/                         ←   星座、行星、宫位与相位源码
├── ai-engine/                       ←   AI 分析引擎（TypeScript, Phase 6）
│   └── src/                         ←   DeepSeek API 集成 + 提示词工程 + 缓存
├── android-ui/                      ← 📱 Android 前端应用（Material Design 3）
│   ├── src/                         ←   Web 源码（Vite root）
│   │   ├── index.html               ←   应用入口 HTML
│   │   ├── public/                  ←   Vite 静态资源目录
│   │   │   ├── manifest.json        ←     PWA 清单
│   │   │   └── sw.js                ←     Service Worker
│   │   ├── js/                      ←   应用脚本
│   │   │   ├── main.js              ←   应用主逻辑
│   │   │   └── modules/             ←   功能模块脚本
│   │   │       ├── data.js          ←     @yilan/iching 数据适配
│   │   │       ├── bazi.js          ←     八字模块
│   │   │       ├── tarot.js         ←     塔罗模块
│   │   │       ├── constants.js     ←     常量定义
│   │   │       └── utils.js         ←     工具函数
│   │   └── css/styles.css           ←   全局样式表
│   ├── dist/                        ←   Vite 构建输出（Capacitor webDir）
│   ├── vite.config.ts               ←   Vite 构建配置
│   ├── capacitor.config.ts          ←   Capacitor 跨平台配置
│   ├── package.json                 ←   npm 项目配置
│   └── android/                     ←   Android 原生工程（Capacitor 生成）
├── .claude/                         ← ⚙️ AI 助手配置
├── .gitignore                       ← Git 忽略规则
├── README.md                        ← 项目总览说明
└── DIRECTORY.md                     ← 本文档（目录结构说明）
```

---

## 二、文件命名规范

### 2.1 通用原则

| 规则 | 说明 | 示例 |
|------|------|------|
| **小写短横线** | 目录名使用小写字母 + 短横线分隔（kebab-case） | `android-ui/`、`bazi-engine/`、`tarot-engine/` |
| **语义化命名** | 文件名直接反映其内容与职责，不使用泛化名称 | `dailyAlgorithm.ts` ✅ `utils.ts` ❌ |
| **层级对应** | 文件所在目录层级反映其所属模块与抽象层次 | `core/types.ts`（核心层）、`services/DailyService.ts`（服务层） |
| **英文命名** | 代码文件一律使用英文命名，中文仅用于面向用户的文档 | `step-01-项目概述.json` ✅ |
| **统一后缀** | 同类文件使用统一后缀约定 | 设计文档 `.json`、样式 `.css`、脚本 `.js`/`.ts` |

### 2.2 TypeScript 源码命名

| 规则 | 说明 |
|------|------|
| 类型定义文件 | `types.ts` — 集中存放所有接口/类型/泛型 |
| 枚举文件 | `enums.ts` — 所有枚举定义集中管理 |
| 数据文件 | `{domain}Data.ts` — 以 `Data` 结尾标识数据层 |
| 算法文件 | `{algorithmName}.ts` — 以算法名直接命名，表达纯函数职责 |
| 服务文件 | `{Domain}Service.ts` — 以 `Service` 后缀标识业务层 |
| 接口文件 | `I{Capability}.ts` — 以 `I` 前缀标识抽象接口 |
| 插件文件 | `I{Capability}Plugin.ts` 或 `I{Capability}Method.ts` |
| 工具文件 | `{domain}Utils.ts` 或直接以功能命名（`validation.ts`、`lunarCalendar.ts`） |
| 注册中心 | `{Domain}Registry.ts` — 以 `Registry` 后缀标识 |
| 领域原子 | `domainAtoms.ts` — 集中定义，以 `Atom` 后缀命名变量 |

### 2.3 Python 源码命名

| 规则 | 说明 |
|------|------|
| 包初始化 | `__init__.py` — 导出公共 API |
| 引擎/核心 | `engine.py` — 核心调度器，避免使用 `core.py`（过于泛化） |
| 数据模型 | `models.py` — 所有数据类/枚举集中定义 |
| 功能模块 | 按职责命名：`divination.py`（起卦）、`interpretation.py`（解读）、`daily.py`（每日一卦） |
| 演示脚本 | `demo.py` — 使用示例，不混入正式模块 |

### 2.4 前端资源命名

| 规则 | 说明 |
|------|------|
| 入口页面 | `index.html` — 唯一入口，不可变 |
| 主逻辑 | `main.js` — 应用主入口脚本（优于泛化的 `app.js`） |
| 功能模块 | `{module}.js` — 按功能拆分为独立模块脚本 |
| 样式 | `styles.css` — 全局样式，组件样式按需拆分 |
| PWA | `manifest.json`、`sw.js` — 遵循 Web 标准约定 |
| 配置 | `capacitor.config.ts`、`package.json` — 遵循工具链约定 |

---

## 三、代码组织原则

### 3.1 分层架构原则（iching-framework）

```
plugins (接口契约) → registry (组件注册) → atoms (状态管理)
    → services (业务逻辑) → algorithms (纯算法) → core (数据与类型) → utils (工具)
```

| 原则 | 说明 |
|------|------|
| **依赖单向** | 上层可依赖下层，下层不可依赖上层。services 可引用 algorithms，反之不允许 |
| **纯函数优先** | algorithms/ 层的所有文件均为纯函数，零副作用，输入确定→输出确定 |
| **接口隔离** | plugins/ 层只定义接口（interface/抽象类），不包含任何实现 |
| **单一职责** | 每个文件只做一件事，通过文件粒度的组合实现复杂功能 |
| **显式依赖** | 所有依赖通过构造函数参数或函数参数注入，不使用隐式全局变量 |
| **不可变数据** | core/types.ts 中的类型全部使用 `Readonly`，状态通过 Atom 系统管理 |

### 3.2 bazi-engine/ 分层架构

```
core (八字数据与类型) → algorithms (八字计算纯算法)
    → services (解读服务) → plugins (扩展接口)
```

| 原则 | 说明 |
|------|------|
| **纯计算优先** | 八字计算层为纯函数：`input(birthData) → output(BaziChart)` |
| **数据驱动** | 所有命理数据引用 `data/shengchen_bazi.json`，计算与数据分离 |
| **双模式解读** | services 层提供 `basic`（基础版）与 `professional`（专业版）解读模式 |
| **术语可解释** | 所有命理术语附带 `glossary` 字典，支持 hover 解释 |

### 3.3 tarot-engine/ 分层架构

```
core (塔罗类型定义) → algorithms (抽牌算法+牌阵逻辑)
    → services (解读服务) → plugins (牌阵扩展接口)
```

| 原则 | 说明 |
|------|------|
| **真随机抽牌** | 基于混合真随机数生成器（HTRNG），融合 CSPRNG + 用户交互熵 |
| **牌阵可扩展** | 通过 `ISpreadPlugin` 接口支持自定义牌阵注册 |
| **正逆位独立** | 每张牌独立判定正逆位，使用额外1bit随机熵 |

### 3.4 目录分离原则

| 原则 | 说明 |
|------|------|
| **源码与产物分离** | 构建产物（`*.apk`、`build/`、`www/`、`.gradle/`）不入版本控制 |
| **代码与数据分离** | 共享数据文件统一放在 `data/` 目录 |
| **文档与代码分离** | 设计规范、Bug 跟踪、算法说明放在 `docs/` 目录 |
| **环境与项目分离** | 开发工具（Android SDK、JDK）不入库，通过 `.gitignore` 排除 |
| **配置集中管理** | 项目级配置放在 `config/` 或根目录的独立配置文件中 |

### 3.5 前后端分离原则 (android-ui/)

| 原则 | 说明 |
|------|------|
| **Web 源码独立** | 所有 HTML/JS/CSS 源码集中在 `src/` 目录，不与其他文件混杂 |
| **资源按类型分层** | `src/js/`（脚本）、`src/css/`（样式）、`src/assets/`（可按需扩展） |
| **功能模块化** | `src/js/modules/` 下按功能拆分为独立脚本（iching.js、bazi.js、tarot.js） |
| **Capacitor 框架文件顶层放置** | `capacitor.config.ts`、`package.json` 等工程文件放在 android-ui/ 根目录 |
| **原生工程独立** | `android/` 目录为 Capacitor 自动生成的原生工程，不手动编辑内部结构 |

---

## 四、各目录详细说明

### 4.1 docs/ —— 项目文档

> **定位**：项目相关的所有文档集中于此，包括设计规范、Bug 跟踪、算法说明等。

| 路径 | 功能定位 | 核心内容 |
|------|----------|----------|
| `docs/design/` | **设计规范文档**（14 步） | 从项目概述到质量验收的完整设计，以 JSON 格式存储 |
| `docs/design/step-01-项目概述.json` | 产品定义与愿景 | 产品定位、目标用户、功能优先级、黄历系统、产品原则 |
| `docs/design/step-02-系统架构设计.json` | 三层架构定义 | Client/Server/Data 架构、技术目录结构、数据库表设计 |
| `docs/design/step-03-模块划分.json` | 模块依赖与边界 | 各模块职责、状态机、数据流 |
| `docs/design/step-04-技术选型.json` | 技术栈决策 | 各层技术选型理由与对比分析 |
| `docs/design/step-05-数据流程设计.json` | 用户旅程与数据流 | 核心流程、认证流程、异常分支 |
| `docs/design/step-06-接口设计.json` | RESTful API 规范 | 认证/卦象/黄历/用户/收藏接口、错误码 |
| `docs/design/step-07-安全策略.json` | 安全防护方案 | JWT/密码/API/数据库/客户端安全 |
| `docs/design/step-08-部署方案.json` | 部署与 CI/CD | 三环境配置、Docker/PM2/Expo EAS |
| `docs/design/step-09-开发与测试流程.json` | 工程质量规范 | Git 策略、测试金字塔、Code Review |
| `docs/design/step-10-项目进度规划.json` | 里程碑与阶段划分 | Phase 0-5 六个阶段 |
| `docs/design/step-11-生辰八字模块详细设计.json` | **八字模块完整设计** | 输入界面、计算引擎、解读层级、UI布局 |
| `docs/design/step-12-塔罗牌模块详细设计.json` | **塔罗模块完整设计** | 牌阵系统、抽牌算法、解读逻辑、视觉风格 |
| `docs/design/step-13-系统集成与用户体验优化.json` | **系统集成与UX优化** | 导航结构、响应式布局、历史记录、性能优化 |
| `docs/design/step-14-质量验收标准.json` | **质量验收标准** | 功能验收、性能指标、兼容性、用户体验指标 |
| `docs/bugs.json` | **Bug 跟踪记录** | 已知 Bug，含复现步骤与修复建议 |
| `docs/ALGORITHM.md` | **核心算法说明** | 日期确定性每日卦象算法、八字计算方法、起卦方法、变卦计算等 |
| `docs/phase5-release-audit.md` | **Phase 5 发布验收记录** | build/test/coverage/lint/typecheck、APK、安全、无障碍与性能审查证据 |

---

### 4.2 data/ —— 共享数据

> **定位**：被多个模块共同引用的数据文件，独立于任何单一代码模块。

| 路径 | 功能 |
|------|------|
| `data/zhouyi_64_hexagrams.json` | **核心数据文件**。包含全部 64 卦的完整数据：卦名、拼音、全称、上下卦、六爻二进制、卦辞（原文+白话）、大象辞（原文+白话）、六爻爻辞、属性、五行、方位、Unicode 卦符、黄历关联信息等。被 iching-framework 和 iching_engine 共同引用 |
| `data/shengchen_bazi.json` | **八字体系数据**。十天干、十二地支（含藏干、生肖、时辰对应）、五行生克（含相生循环/相克循环/合化/三合局/六冲/六害）、十神关系定义。八字计算引擎核心引用数据 |
| `data/tarot_cards.json` | **塔罗牌数据**。78张完整牌信息：大阿卡纳22张（含正逆位牌意、元素、行星、关键字、生活领域解读）、小阿卡纳56张（4花色×14张）。塔罗引擎核心引用数据 |
| `data/ziwei_doushu.json` | **紫微斗数数据**。十四主星（北斗+南斗）、十二宫垣、四化星（化禄/化权/化科/化忌）、六吉星六煞星。`packages/ziwei-engine` 核心数据 |
| `data/western_astrology.json` | **西方占星数据**。黄道十二星座、十大行星（含主宰/旺庙/落陷）、十二宫位、主要相位（合/冲/拱/刑/六合）。`packages/astrology-engine` 核心数据 |

---

### 4.3 bazi-engine/ —— 生辰八字命理计算引擎

> **定位**：独立的生辰八字命理计算与解读引擎，零运行时依赖，纯 TypeScript 实现。基于《三命通会》《渊海子平》等权威命理典籍的计算逻辑，提供准确的八字命盘计算与多层级解读。

#### 4.3.1 核心工程文件

| 文件 | 功能 |
|------|------|
| `package.json` | npm 包配置，包名 `bazi-engine`，零运行时依赖 |
| `tsconfig.json` | TypeScript 编译配置 |

#### 4.3.2 src/ —— 源代码（分层架构）

##### core/ —— 数据与类型层

| 文件 | 功能 |
|------|------|
| `types.ts` | 八字类型定义。BaziInput（输入参数）、BaziChart（四柱八字命盘）、Pillar（柱）、WuxingReport（五行报告）、RelationMap（十神关系）、Dayun（大运流年）等 |
| `enums.ts` | 枚举定义。Tiangan（十天干）、Dizhi（十二地支）、Wuxing（五行）、ShiShen（十神）、Gender（性别）、CalendarType（历法类型） |
| `dataLoader.ts` | 八字数据加载器。从 `data/shengchen_bazi.json` 加载并建立 O(1) 索引 |

##### algorithms/ —— 纯算法层

| 文件 | 功能 |
|------|------|
| `pillarCalculator.ts` | **四柱计算核心**。年柱（立春为界）、月柱（节气月建+年上起月法）、日柱（公历→干支转换）、时柱（日上起时法/五鼠遁），含节气判定与年柱分界逻辑 |
| `wuxingAnalyzer.ts` | **五行强弱分析**。天干五行计数、地支藏干五行加权、五行得分量化、强弱判定与调候建议 |
| `relationAnalyzer.ts` | **十神关系推导**。以日干为中心，推导年/月/时干及地支藏干的十神关系（比肩/劫财/食神/伤官/正财/偏财/正官/七杀/正印/偏印） |
| `shenshaCalculator.ts` | **神煞计算（16种）**。天乙贵人、文昌星、桃花、驿马、羊刃、禄神、华盖、天德贵人、月德贵人、空亡、劫煞、亡神、将星、金舆、学堂、词馆 |
| `patternDetector.ts` | **格局初步判定**。正格（正官格/七杀格/正财格/偏财格/正印格/偏印格/食神格/伤官格）与外格（从格/化格等）检测 |
| `dayunCalculator.ts` | **大运流年计算**。起运岁数计算（阳男阴女顺排/阴男阳女逆排）、大运干支序列（10年一运）、当前流年分析 |

##### services/ —— 解读服务层

| 文件 | 功能 |
|------|------|
| `BaziInterpreter.ts` | **八字解读调度器**。根据解读模式（basic/professional）分发到不同解读策略 |
| `BasicInterpreter.ts` | **基础版解读**。面向初学者的通俗解读，五行属性用色块可视化，十神用简化说明，关键结论突出显示，提供术语 hover 解释 |
| `ProfessionalInterpreter.ts` | **专业版解读**。面向进阶用户的深度分析，包含命局格局详解、用神忌神判定、大运走势分析、流年吉凶预测、喜用方位与行业建议 |

##### plugins/ —— 扩展接口层

| 文件 | 功能 |
|------|------|
| `IInterpretationStyle.ts` | 解读风格扩展接口。支持注册新解读风格（如盲派、新派） |
| `IDataSource.ts` | 数据源扩展接口。支持替换或增强命理数据源 |

---

### 4.4 tarot-engine/ —— 塔罗牌占卜引擎

> **定位**：独立的塔罗牌占卜核心引擎，零运行时依赖，纯 TypeScript 实现。基于 Rider-Waite-Smith 塔罗体系，提供密码学级随机抽牌与专业解读。

#### 4.4.1 核心工程文件

| 文件 | 功能 |
|------|------|
| `package.json` | npm 包配置，包名 `tarot-engine`，零运行时依赖 |
| `tsconfig.json` | TypeScript 编译配置 |

#### 4.4.2 src/ —— 源代码（分层架构）

##### core/ —— 类型与数据层

| 文件 | 功能 |
|------|------|
| `types.ts` | 塔罗类型定义。TarotCard（牌）、DrawnCard（抽牌结果含朝向）、SpreadPosition（牌阵位置）、TarotSpread（牌阵结果）、TarotInterpretation（解读结果）、Planet（行星/星座类型） |
| `enums.ts` | 枚举定义。ArcanaType（大/小阿卡纳）、SuitType（花色）、Element（元素）、Orientation（正逆位）、SpreadType（牌阵类型） |

##### algorithms/ —— 纯算法层

| 文件 | 功能 |
|------|------|
| `shuffle.ts` | **Fisher-Yates 洗牌 + seeded RNG**。`createSeededRng(seed)` 基于 LCG 的确定性随机数生成器，`fisherYatesShuffle(arr, rng)` 不可变洗牌 |
| `drawCards.ts` | **抽牌算法**。`drawCards(deck, count, rng)` 不可变抽牌，`determineOrientation(rng)` 正逆位判定，`makeDrawnCard(card, orientation, positionName)` 创建 DrawnCard |
| `interpretation.ts` | **解读算法**。`getDominantElement(cards)` 主导元素判定，`countArcanaTypes(cards)` 阿卡纳类型统计，`generateSummary(cards, dominantElement)` 解读摘要生成 |

##### services/ —— 解读服务层

| 文件 | 功能 |
|------|------|
| `SpreadRegistry.ts` | **牌阵注册中心**。管理插件牌阵的注册（register）、查询（getSpread）、列表（listSpreads）、取消注册（unregister） |
| `InterpretationService.ts` | **解读服务**。组合算法层函数生成完整 TarotInterpretation，含牌位信息、主导元素、阿卡纳统计 |

##### plugins/ —— 扩展接口层

| 文件 | 功能 |
|------|------|
| `ISpreadPlugin.ts` | 牌阵扩展接口。支持注册自定义牌阵（名称、牌数、位置定义、解读规则） |
| `implementations/SingleCardPlugin.ts` | 单张牌牌阵插件 |
| `implementations/ThreeCardPlugin.ts` | 三张牌牌阵插件（过去-现在-未来） |
| `implementations/CelticCrossPlugin.ts` | 凯尔特十字牌阵插件（10张牌） |

##### utils/ —— 工具层

| 文件 | 功能 |
|------|------|
| `validation.ts` | 运行时数据校验。`validateTarotCard()` 卡片完整性检查，`validateSpreadConfig()` 牌阵配置验证 |

---

### 4.5 iching-framework/ —— TypeScript 易经原子框架

> **定位**：项目的核心算法与业务逻辑库，基于**原子编程原则**构建，零运行时依赖，纯 TypeScript 实现。

#### 4.5.1 核心工程文件

| 文件 | 功能 |
|------|------|
| `package.json` | npm 包配置，包名 `iching-framework`，零运行时依赖 |
| `tsconfig.json` | TypeScript 编译配置 |

#### 4.5.2 src/ —— 源代码（分层架构）

##### index.ts —— 框架主入口

> 导出所有公共 API，含 `bootstrap()` 一键初始化函数，统一对外接口。

##### core/ —— 数据与类型层

| 文件 | 功能 |
|------|------|
| `types.ts` | **核心类型定义**（~200 行）。Trigram、Hexagram、Line、ChangingLine、DivinationResult、HexagramReading 等不可变数据契约 |
| `enums.ts` | **枚举定义**。YinYang、Wuxing、WuxingRelation、Direction、DivinationMethodType |
| `hexagramData.ts` | **64 卦数据管理**。从 JSON 初始化，提供 getHexagram() 等 O(1) 查询函数 |
| `trigramData.ts` | **八卦数据**。TRIGRAM_MAP、五行生克关系、天干地支、生肖、卦序数映射 |

##### algorithms/ —— 纯算法层

> 全部为纯函数，输入确定→输出确定，零副作用，可独立测试。

| 文件 | 功能 |
|------|------|
| `dailyAlgorithm.ts` | **每日卦象确定性算法**。`hexagramIndex = (daysSinceEpoch % 64) + 1`，EPOCH 基准日 2024-01-01 |
| `hexagramBuilder.ts` | **卦象衍生构建器**。变爻翻转、变卦/互卦/综卦/错卦计算 |
| `divinationMethods.ts` | **起卦方法**。时间起卦、数字起卦、随机起卦、日期起卦 |

##### atoms/ —— 状态管理层

| 文件 | 功能 |
|------|------|
| `Atom.ts` | **原子状态基类**。Atom\<T\> 与 DerivedAtom，响应式状态管理 |
| `AtomStore.ts` | **全局原子存储**。单例模式的全局注册与查询 |
| `domainAtoms.ts` | **领域原子定义**。dailyResultAtom、favoritesAtom、themeAtom 等 |

##### services/ —— 业务服务层

| 文件 | 功能 |
|------|------|
| `HexagramService.ts` | 卦象查询服务（按索引/名称/上下卦） |
| `DailyService.ts` | 每日卦象服务（getToday/getYesterday/getLastWeek/缓存） |
| `DivinationService.ts` | 起卦调度服务 |
| `InterpretationService.ts` | 七层解读引擎（卦辞/象辞/爻辞/变爻/互卦/体用/综合） |
| `NotificationService.ts` | 推送通知服务 |

##### plugins/ —— 扩展接口层

| 文件 | 功能 |
|------|------|
| `IDivinationMethod.ts` | 起卦方法插件接口 |
| `IInterpretationPlugin.ts` | 解读插件接口 |
| `IStorageBackend.ts` | 存储后端插件接口 |

##### registry/ —— 组件注册层

| 文件 | 功能 |
|------|------|
| `ComponentRegistry.ts` | 泛型组件注册中心（依赖注入） |
| `MethodRegistry.ts` | 起卦方法注册中心 |
| `PluginRegistry.ts` | 插件注册中心 |

##### utils/ —— 工具层

| 文件 | 功能 |
|------|------|
| `lunarCalendar.ts` | 农历工具函数（生肖/干支/地支/时辰） |
| `validation.ts` | 数据校验工具（hexagramIndex/dateString/email/password 等） |

---

### 4.6 iching_engine/ —— Python 易经引擎

> **定位**：Python 版易经引擎，是 iching-framework 的**算法原型和参考实现**。两者共享相同的算法逻辑与数据结构设计。

| 文件 | 功能 |
|------|------|
| `__init__.py` | 包初始化。导出引擎核心 API |
| `engine.py` | **易经引擎主模块**。HexagramEngine 类：日期转卦象算法、起卦调度、解读委托 |
| `models.py` | **数据模型**。Trigram、Hexagram、Line、DivinationResult 等 dataclass + 枚举 |
| `data_loader.py` | **统一数据加载器**。从 `data/` JSON 文件加载数据，转换为 Python 模型对象，消除硬编码数据 |
| `hexagram_data.py` | **64 卦数据**。通过 data_loader 从 `data/zhouyi_64_hexagrams.json` 加载，提供 HEXAGRAM_MAP、get_hexagram 等查询接口 |
| `trigrams.py` | **八卦数据**。乾兑离震巽坎艮坤的完整属性 + 五行生克 |
| `divination.py` | **起卦方法**。TimeBasedDivination、NumberBasedDivination 等类 |
| `interpretation.py` | **卦象解读**。HexagramInterpreter：七层解读 + 体用生克分析 |
| `daily.py` | **每日卦象服务**。DailyHexagram 类：确定性日期映射 + 缓存 |
| `interfaces.py` | **抽象接口**。IDivinationMethod、IInterpretationPlugin、IStorageBackend + PluginManager |
| `demo.py` | **演示脚本**。引擎全部功能的使用示例 |
| `pyproject.toml` | **Python 项目配置**。构建系统、依赖管理、black/ruff/mypy/pytest 工具配置 |

---

### 4.7 android-ui/ —— Android 前端应用

> **定位**：Material Design 3 风格的 Web 应用，通过 Capacitor 跨平台框架打包为 Android APK。包含周易、八字、塔罗、紫微与诸事一问模块。

#### 4.7.1 Web 源码（src/）

| 文件 | 功能 |
|------|------|
| `index.html` | **应用主入口**。MD3 主题、PWA 支持、Google Fonts、启动画面（Splash Screen）、顶部导航栏（周易/八字/塔罗/我的） |
| `public/manifest.json` | **PWA 清单**。应用名"易览"、图标、主题色、全屏模式 |
| `public/sw.js` | **Service Worker**。PWA 离线缓存与运行时缓存策略 |
| `js/main.js` | **应用主逻辑**。初始化共享数据、恢复本地/云端状态、注册页面路由、安装全局错误边界、启动状态栏时钟 |
| `js/modules/data.js` | **周易数据适配模块**。通过 `@yilan/iching` 初始化共享 `data/zhouyi_64_hexagrams.json`，提供前端兼容查询接口 |
| `js/modules/bazi.js` | **八字前端适配模块**。调用 `@yilan/bazi` 排盘并转换为 UI 展示模型，保留五行、四柱、婚姻建议等前端字段 |
| `js/modules/tarot.js` | **塔罗前端适配模块**。调用 `@yilan/tarot` 执行牌阵抽牌与解读，并提供诸事一问展示字段 |
| `js/modules/state.js` | **状态管理模块**。不可变更新 theme/favorites/history/divinationHistory，通过 `IStorageBackend` 统一持久化，配置 Supabase 后云端同步 |
| `js/modules/userData.js` | **用户数据导出模块**。生成收藏、历史记录、占卜记录的 JSON 导出 payload，支持下载与系统分享 |
| `js/modules/constants.js` | **常量定义**。MD3 色值、节气表、干支表、牌阵定义、问题分类等模块共享常量 |
| `js/modules/utils.js` | **工具函数**。日期格式化、农历转换、数据校验等通用函数 |
| `js/ui/safeDom.js` | **安全 DOM 渲染工具**。`html` 模板默认转义插值，`render` 使用 `replaceChildren`，替代 `innerHTML` |
| `lib/LocalStorageBackend.ts` | **本地存储后端**。实现 `IStorageBackend` 的 save/load/delete/listKeys/exists，用于历史、收藏和设置的本地持久化 |
| `lib/SupabaseStorageBackend.ts` | **Supabase 存储后端**。实现 `IStorageBackend` 的 save/load/delete/listKeys/exists |
| `lib/verifySupabase.ts` | **Supabase 验证工具**。验证 `app_storage` 连接、CRUD 与并发读写 |
| `supabase/schema.sql` | **Supabase 数据库脚本**。创建 `app_storage` 表、更新时间触发器和 RLS 策略 |
| `css/styles.css` | **全局样式表**。MD3 Design Tokens、亮/暗双主题、响应式布局（360dp-428dp-1024dp）、八字/塔罗组件专属样式、骨架屏、加载动画、Toast、触摸涟漪等组件样式 |

#### 4.7.2 工程配置

| 文件 | 功能 |
|------|------|
| `vite.config.ts` | **Vite 配置**。以 `src/` 为 root，输出到 `dist/`，配置 workspace 引擎包解析，并从仓库根目录读取 `.env` |
| `capacitor.config.ts` | **Capacitor 配置**。appId: `com.iching.daily`，appName: "周易每日一卦"，webDir: `dist` |
| `package.json` | **npm 项目配置**。依赖 `@capacitor/core`、`@capacitor/android`、`@yilan/iching`、`@yilan/bazi`、`@yilan/tarot` |
| `package-lock.json` | npm 依赖锁定文件 |
| `iching-release.keystore` | Android 发布签名密钥库（不入版本控制） |

#### 4.7.3 android/ —— Android 原生工程

> Capacitor 自动生成，用于构建 APK。关键配置文件：

| 路径 | 功能 |
|------|------|
| `android/build.gradle` | 顶层 Gradle 构建（阿里云 Maven 镜像源） |
| `android/variables.gradle` | SDK 版本变量（minSdk=22, compileSdk=34, targetSdk=34） |
| `android/app/build.gradle` | App 模块构建（applicationId `com.iching.daily`） |
| `android/app/src/main/AndroidManifest.xml` | Android 清单（权限/Activity/Service） |
| `android/app/src/main/java/.../MainActivity.java` | 主 Activity（继承 BridgeActivity） |
| `android/app/src/main/res/` | 资源文件（图标/启动画面/布局/样式） |

**注意**：`android-sdk/` 和 `android-tools/` 为本地开发工具，已在 `.gitignore` 中排除，不入版本控制。

#### 4.7.4 构建产物

| 文件 | 说明 |
|------|------|
| `易览-v*.apk` | 构建产物（不入库） |

---

## 五、模块间关系

```
┌──────────────────────────────────────────────────────────────────┐
│                        data/ (共享数据层)                          │
│  zhouyi_64_hexagrams.json | shengchen_bazi.json | tarot_cards.json │
│  ziwei_doushu.json        | western_astrology.json                │
└──┬───────────────┬──────────────┬───────────────┬────────────────┘
   │               │              │               │
   ▼               ▼              ▼               ▼
┌──────────┐ ┌───────────┐ ┌───────────┐ ┌────────────────┐
│ iching-  │ │  bazi-    │ │  tarot-   │ │iching_engine/  │
│framework│ │  engine/  │ │  engine/  │ │(Python原型)     │
│ (TS框架) │ │ (八字引擎) │ │ (塔罗引擎) │ │参考实现 & 对齐  │
└────┬─────┘ └─────┬─────┘ └─────┬─────┘ └────────────────┘
     │             │             │
     └──────┬──────┴──────┬──────┘
            │             │
            ▼             ▼
┌─────────────────────────────────────────────┐
│              android-ui/ (Android前端)        │
│                                             │
│  src/js/main.js          ← 全局状态+路由     │
│  src/js/modules/data.js   ← 周易数据适配     │
│  src/js/modules/bazi.js   ← 八字模块         │
│  src/js/modules/tarot.js  ← 塔罗模块         │
│  src/css/styles.css       ← 全局样式         │
│  src/index.html           ← 应用入口         │
│  dist/                    ← Capacitor webDir │
│                                             │
│  → Capacitor 打包 → *.apk 产物               │
└─────────────────────────────────────────────┘
            ▲
            │ 设计指导
┌───────────┴────────────────────────────────┐
│              docs/design/ (14步设计规范)      │
│                                            │
│  01 项目概述  02 系统架构  03 模块划分        │
│  ...  10 进度规划                           │
│  11 八字模块  12 塔罗模块  13 系统集成        │
│  14 质量验收                                │
└────────────────────────────────────────────┘
```

### 新增：AI 引擎集成关系（Phase 6）

```
packages/ai-engine/ (AI 分析引擎)
        │
        ├── DeepSeek API (外部 HTTP) ← 通过 Supabase Edge Function 代理
        │
        └── apps/android-ui/ (前端调用)
                │
                └── AI 解读嵌入卦象详情页
```

---

## 六、技术栈一览

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 UI | HTML5 + CSS3 + Vanilla JS | Material Design 3，纯静态实现 |
| 跨平台打包 | Capacitor 6.x | Web → Android APK |
| 核心框架（易经） | TypeScript | iching-framework/ 原子编程框架 |
| 八字引擎 | TypeScript（零运行时依赖） | bazi-engine/ 命理计算引擎 |
| 塔罗引擎 | TypeScript（零运行时依赖） | tarot-engine/ 占卜核心引擎 |
| 紫微引擎 | TypeScript（零运行时依赖） | ziwei-engine/ 命盘基础架构 |
| 占星引擎 | TypeScript（零运行时依赖） | astrology-engine/ 星座与相位基础架构 |
| 算法参考 | Python 3 | iching_engine/ 原型实现 |
| 数据格式 | JSON | 64卦、八字、紫微、占星、塔罗数据存储与交换 |
| 客户端存储 | LocalStorage + IndexedDB | 用户历史记录与八字命盘本地持久化 |
| 随机数生成 | Web Crypto API (CSPRNG) + HTRNG | 密码学级真随机数生成 |
| AI 分析 | DeepSeek API (V3/R1) + Supabase Edge Function | AI 驱动卦象深度解读（Phase 6） |
| API 代理 | Supabase Edge Functions (Deno/TypeScript) | API Key 服务端安全代理（Phase 6） |
| 用户认证 | Supabase Auth (email/password + OAuth) | 用户注册/登录/会话管理（Phase 6） |
| 构建工具 | Gradle 8.2.1 | Android APK 构建 |
| 目标平台 | Android (minSdk=22) | API 级别 22+，覆盖 98%+ 设备 |

---

## 七、快速导航

| 需求 | 应查看 |
|------|--------|
| 理解项目整体设计 | [docs/design/](./docs/design/) 从 step-01 开始按序阅读 |
| 查看八字模块设计 | [docs/design/step-11-生辰八字模块详细设计.json](./docs/design/step-11-生辰八字模块详细设计.json) |
| 查看塔罗模块设计 | [docs/design/step-12-塔罗牌模块详细设计.json](./docs/design/step-12-塔罗牌模块详细设计.json) |
| 查看系统集成设计 | [docs/design/step-13-系统集成与用户体验优化.json](./docs/design/step-13-系统集成与用户体验优化.json) |
| 查看质量验收标准 | [docs/design/step-14-质量验收标准.json](./docs/design/step-14-质量验收标准.json) |
| 查看或修改核心算法 | [iching-framework/src/algorithms/](./iching-framework/src/algorithms/) |
| 查看八字计算算法 | [bazi-engine/src/algorithms/](./bazi-engine/src/algorithms/) |
| 查看塔罗抽牌算法 | [tarot-engine/src/algorithms/](./tarot-engine/src/algorithms/) |
| 查看或修改 64 卦数据 | [data/zhouyi_64_hexagrams.json](./data/zhouyi_64_hexagrams.json) |
| 查看八字命理数据 | [data/shengchen_bazi.json](./data/shengchen_bazi.json) |
| 查看塔罗牌数据 | [data/tarot_cards.json](./data/tarot_cards.json) |
| 修改前端 UI | [android-ui/src/js/main.js](./android-ui/src/js/main.js)、[android-ui/src/css/styles.css](./android-ui/src/css/styles.css) |
| 查看 API 接口设计 | [docs/design/step-06-接口设计.json](./docs/design/step-06-接口设计.json) |
| 了解安全策略 | [docs/design/step-07-安全策略.json](./docs/design/step-07-安全策略.json) |
| 查看已知 Bug | [docs/bugs.json](./docs/bugs.json) |
| 查看算法说明 | [docs/ALGORITHM.md](./docs/ALGORITHM.md) |
| 查看 AI 引擎架构 | [AGENTS.md](./AGENTS.md) — 第 15 节 Phase 6：AI 卦象分析引擎 |
| 查看项目归档 | [archive/](./archive/) |
| 运行 Python 引擎演示 | `cd iching_engine && python demo.py` |
