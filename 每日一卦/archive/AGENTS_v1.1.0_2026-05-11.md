# AGENTS.md — 易览（Yilan）项目级 AI 代理指南

> 项目级 AI 代理编排、开发流程、质量门禁与模块指南。
> 本文件基于实际项目状态生成，配合项目级 `.claude/settings.json` 和全局代理规则使用。

---

## 0. 文档元信息

| 字段 | 内容 |
| --- | --- |
| 项目名称 | 易览（Yilan） |
| 文档版本 | 1.1.0 |
| 最后更新日期 | 2026-05-11 |
| 维护人 | Yilan Dev |
| 仓库地址 | 本地仓库 `c:/Users/蘑菇/Desktop/123` |
| 适用范围 | 项目特定代理编排与使用规范，配合项目级 `.claude/settings.json` 和全局代理规则使用 |

---

## 1. 项目简介

| 字段 | 内容 |
| --- | --- |
| 项目定位 | 东方智慧生活平台 |
| 核心功能 | 以《易经》每日一卦为核心 |
| 扩展方向 | 生辰八字、塔罗牌占卜、紫微斗数、西方占星 |
| 架构形态 | Monorepo（npm workspaces） |
| 核心技术 | TypeScript 核心引擎包 + Python 参考实现 + Android 前端应用 |
| 目标平台 | Android / PWA |
| 当前主阶段 | Phase 5 已完成 |

---

## 2. 当前重构计划总览

| Phase | 名称 | 状态 | 预估工时 | 完成标准 |
| --- | --- | --- | --- | --- |
| Phase 0 | 工程基础建设 | ✅ 已完成 | 1 天 | Monorepo + CI/CD + Lint 就绪 |
| Phase 1 | TypeScript 引擎补全 + 测试 | ✅ 已完成 | 5-7 天 | 三个 TS 包 ≥ 85% 覆盖率 |
| Phase 2 | Android 前端重构 | ✅ 已完成 | 4-6 天 | Vite build + Capacitor sync + Gradle assembleRelease 通过 |
| Phase 3 | Python 引擎维护 | ✅ 已完成 | 1-2 天 | 统一读取 data/ JSON |
| Phase 4 | 新功能与集成 | ✅ 已完成 | 3-5 天 | 紫微 + 占星引擎基础架构 + 存储/导出/PWA |
| Phase 5 | 质量验收与发布 | ✅ 已完成 | 2-3 天 | Release APK + CHANGELOG |

**合计预估**：16-25 天

---

## 3. 目标技术架构

```txt
易览 Monorepo/
├── packages/
│   ├── iching-framework/     ← @yilan/iching，TypeScript 易经核心
│   ├── bazi-engine/          ← @yilan/bazi，TypeScript 八字引擎
│   ├── tarot-engine/         ← @yilan/tarot，TypeScript 塔罗引擎
│   ├── ziwei-engine/         ← @yilan/ziwei，TypeScript 紫微引擎，Phase 4
│   └── astrology-engine/     ← @yilan/astrology，TypeScript 占星引擎，Phase 4
├── apps/
│   └── android-ui/           ← 前端应用，Vite + TypeScript → Capacitor → APK
│       └── src/lib/          ← Supabase 存储后端 + 客户端单例（新增）
├── data/                     ← 共享数据，JSON（5 个数据文件已就绪）
├── iching_engine/            ← Python 参考实现，仅算法验证
├── docs/                     ← 文档（PRD）
├── .github/workflows/        ← CI/CD（ci.yml）
└── package.json              ← workspace root
```

### 依赖方向

```txt
apps/android-ui → packages/* → data/
```

### 架构约束

| 约束 | 要求 |
| --- | --- |
| Monorepo 依赖方向 | 上层可依赖下层，反之禁止 |
| 前端依赖 | apps/android-ui 从 TypeScript 引擎包导入 |
| 共享数据 | 引擎包与 Python 参考实现统一引用 data/ JSON |
| Python 定位 | 算法原型验证与参考实现，不作为主运行时 |
| Supabase 集成 | 通过 `IStorageBackend` 接口实现，不破坏框架抽象 |

---

## 4. 技术栈代理映射

| 领域 | 推荐代理 | 适用场景 | 触发时机 |
| --- | --- | --- | --- |
| TypeScript 框架 | typescript-reviewer | packages/* 所有 TS 包 | TS 实现/重构/审查 |
| Python 引擎 | python-reviewer | iching_engine 算法原型 | Python 实现/维护 |
| Android 前端 | typescript-reviewer | apps/android-ui | 前端 TS / Vite / Capacitor |
| 架构设计 | architect | 分层架构决策、模块边界定义 | 架构变更前 |
| 实现规划 | planner | 新功能实现规划 | 新功能开始前 |
| 代码审查 | code-reviewer | 通用代码审查 | 提交前 |
| 安全审查 | security-reviewer | 用户输入处理、CSPRNG 随机数、Supabase 密钥管理 | 安全相关变更 |
| 构建修复 | build-error-resolver | TypeScript / Capacitor / Vite 构建失败 | 构建失败时 |
| 死代码清理 | refactor-cleaner | 代码维护与重构 | 清理任务 |
| 文档更新 | doc-updater | 更新文档、DIRECTORY.md | 文档同步时 |
| 自我审查 | self-critic | 每阶段完成后进行批评与自我批评审查 | 阶段结束时 |
| TDD 指导 | tdd-guide | Jest/Vitest 测试设计、回归测试 | 新功能或 Bug 修复时 |
| E2E 测试 | e2e-runner | Android 前端端到端验证 | 前端重构后 |

---

## 5. 标准任务模板

> 每个开发任务开始前，先填写本模板。无法确定的信息保持为空。

```md
### 任务名称

- 所属 Phase：
- 所属模块：
- 任务类型：
- 负责人：
- 相关代理：
- 输入：
- 输出：
- 验收标准：
- 风险点：
- 依赖任务：
- 预计工时：
- 实际工时：
- 状态：
```

---

## 6. 标准执行流程

### 6.1 通用任务流程

1. 明确任务边界：Phase、模块、输入、输出、验收标准。
2. 拆分子任务：单个子任务建议控制在半天到一天内。
3. 设计测试：新功能先列测试清单；Bug 修复先写回归测试。
4. 实现代码：遵守模块分层、依赖方向、纯函数和不可变数据规则。
5. 本地质量门禁：运行 build / test / lint。
6. 代理审查：按模块和变更类型选择 reviewer。
7. 文档同步：更新 AGENTS.md、DIRECTORY.md。
8. Git 提交：使用 conventional commits，每次提交只包含一个逻辑变更。

### 6.2 新功能实现流程

1. 研究：检查现有代码和数据文件，确认是否已有参考实现。
2. 规划：使用 `planner` 代理生成实现计划。
3. TDD：使用 `tdd-guide` 代理设计测试（Jest 用于 packages/*，Vitest 用于 apps/android-ui）。
4. 实现：按分层架构编码。
5. 审查：使用 `code-reviewer` 代理。
6. 文档：更新 AGENTS.md 和 DIRECTORY.md。

### 6.3 Bug 修复流程

1. 定位 Bug 根因。
2. 使用 `tdd-guide` 编写回归测试。
3. 修复代码。
4. 运行质量门禁。
5. 提交修复。

### 6.4 阶段结束流程

1. 检查当前 Phase 所有任务勾选状态。
2. 检查测试覆盖率是否达标。
3. 检查 build / test / lint 是否通过。
4. 检查安全、性能、文档是否有遗留项。
5. 使用 `self-critic` 做阶段复盘。
6. 更新下一阶段状态。

---

## 7. 质量门禁矩阵

| 场景 | 必跑命令 | 额外检查 | 通过标准 |
| --- | --- | --- | --- |
| 修改 packages/* | `npm run build` / `npm test` / `npm run lint` | 覆盖率、类型约束、依赖方向 | build + test + lint 全绿 |
| 修改 algorithms/ | `npm test` | 纯函数、无副作用、边界值测试 | 算法层测试通过 |
| 修改 data/ | `npm test` | schema 校验、引用方兼容 | 数据引用方测试通过 |
| 修改 apps/android-ui | `npm run build` / `npm run lint` | innerHTML 安全检查、响应式检查 | Vite build 通过 |
| 修改 Capacitor / Android | Vite build / cap sync / Gradle build | APK 体积、启动性能 | 构建成功 |
| 修复 Bug | 回归测试 + `npm test` | 相关测试覆盖 | 回归测试通过 |
| 阶段完成 | build / test / lint / reviewer | 文档与任务状态同步 | 全部检查通过 |

---

## 8. 代码质量规则

| 规则 | 要求 |
| --- | --- |
| 文件大小 | < 800 行 |
| 函数大小 | < 50 行 |
| 嵌套深度 | < 4 层 |
| 测试覆盖 | ≥ 85%，所有 TS 包（iching-framework 当前 96.78%） |
| 不可变性 | 所有类型使用 `Readonly`，禁止 mutation |
| 纯函数 | algorithms/ 层零副作用 |
| 依赖方向 | 上层可依赖下层，反之禁止，monorepo 内单向依赖 |
| 错误处理 | 显式错误处理，无静默吞异常 |
| 密钥管理 | 使用环境变量，禁止硬编码（参考 `.env.example`） |

---

## 9. Phase 0：工程基础建设

### 状态

✅ 已完成

### 已完成任务

- [x] 全仓代码分析审计，5 个模块深度评估
- [x] 重构方案制定
- [x] Git 仓库初始化
- [x] Monorepo 结构建立，npm workspaces
- [x] 共享 TypeScript 配置，tsconfig.base.json
- [x] ESLint + Prettier 配置
- [x] CI/CD 配置，GitHub Actions（`.github/workflows/ci.yml`）
- [x] AGENTS.md 重构方案更新
- [x] 首次提交

### 退出标准

- [x] Monorepo 可正常构建
- [x] CI/CD 流水线就绪
- [x] 代码规范工具配置完成

---

## 10. Phase 1：TypeScript 引擎补全

### 状态

✅ 已完成 — 三个 TS 包全部达标（iching 96.78%, bazi 93.73%, tarot 98.43%）

### 建议优先级

| 优先级 | 任务 |
| --- | --- |
| P0 | bazi-engine 数据加载与基础算法稳定 |
| P1 | bazi-engine services 层与 patternDetector |
| P2 | bazi-engine 神煞修复与补全 |
| P3 | tarot-engine 类型约束修复 |
| P4 | tarot-engine algorithms / services / plugins |
| P5 | bazi-engine + tarot-engine 补测试到 85%+ |

### 10.1 packages/iching-framework

#### 状态

✅ 已完成

#### 已完成任务

- [x] 补齐 64 卦完整 384 爻辞数据（Phase 1.1）：`data/zhouyi_64_hexagrams.json`
- [x] 消除 `divinationMethods.ts` 与 `engineBridge.ts` 重复代码（Phase 1.2）：移除约 80 行重复逻辑
- [x] 修复 `require('fs')` 浏览器兼容问题（Phase 1.3）：运行时 Node.js 环境检测
- [x] 编写完整单元测试（Phase 1.4）：807 个测试，96.78% 覆盖率

#### 源码文件（28 个）

```txt
src/
├── algorithms/
│   ├── dailyAlgorithm.ts
│   ├── divinationMethods.ts
│   └── hexagramBuilder.ts
├── atoms/
│   ├── Atom.ts
│   ├── AtomStore.ts
│   └── domainAtoms.ts
├── core/
│   ├── enums.ts
│   ├── hexagramData.ts
│   ├── trigramData.ts
│   └── types.ts
├── integration/
│   ├── dataAdapter.ts
│   ├── engineBridge.ts
│   ├── hexagramDataLoader.ts
│   └── index.ts
├── plugins/
│   ├── IDivinationMethod.ts
│   ├── IInterpretationPlugin.ts
│   └── IStorageBackend.ts
├── registry/
│   ├── ComponentRegistry.ts
│   ├── MethodRegistry.ts
│   └── PluginRegistry.ts
├── services/
│   ├── DailyService.ts
│   ├── DivinationService.ts
│   ├── HexagramService.ts
│   ├── InterpretationService.ts
│   └── NotificationService.ts
├── utils/
│   ├── lunarCalendar.ts
│   └── validation.ts
└── index.ts
```

#### 已完成测试文件（19 个 + helpers + testData）

- [x] test/algorithms/dailyAlgorithm.test.ts
- [x] test/algorithms/divinationMethods.test.ts
- [x] test/algorithms/hexagramBuilder.test.ts
- [x] test/atoms/Atom.test.ts
- [x] test/atoms/AtomStore.test.ts
- [x] test/atoms/domainAtoms.test.ts
- [x] test/core/hexagramData.test.ts
- [x] test/core/trigramData.test.ts
- [x] test/integration/dataAdapter.test.ts
- [x] test/integration/engineBridge.test.ts
- [x] test/integration/hexagramDataLoader.test.ts
- [x] test/registry/ComponentRegistry.test.ts
- [x] test/services/DailyService.test.ts
- [x] test/services/DivinationService.test.ts
- [x] test/services/HexagramService.test.ts
- [x] test/services/InterpretationService.test.ts
- [x] test/services/NotificationService.test.ts
- [x] test/utils/lunarCalendar.test.ts
- [x] test/utils/validation.test.ts

#### 构建产物

- [x] `dist/` — Node.js 环境（tsc 编译）
- [x] `dist-browser/` — 浏览器环境（esbuild 打包）

### 10.2 packages/bazi-engine

#### 状态

✅ 已完成 — 93.73% 覆盖率，104 个测试

#### 源码文件（21 个）

```txt
src/
├── BaziEngine.ts              ← 引擎主入口（含插件化改造）
├── algorithms/
│   ├── dayunCalculator.ts     ← 大运计算
│   ├── pillarCalculator.ts    ← 四柱计算（节气分界修复）
│   ├── relationAnalyzer.ts    ← 十神关系分析
│   ├── shenshaCalculator.ts   ← 神煞计算（16 种神煞）
│   ├── wuxingAnalyzer.ts      ← 五行分析
│   └── patternDetector.ts     ← 格局判定（正格/外格）
├── core/
│   ├── data.ts                ← 数据定义
│   ├── enums.ts               ← 枚举类型
│   ├── types.ts               ← 类型定义
│   └── baziDataLoader.ts      ← 数据加载器（O(1) 索引）
├── services/
│   ├── BaziInterpreter.ts     ← 解读调度器
│   ├── BasicInterpreter.ts    ← 基础版解读
│   └── ProfessionalInterpreter.ts ← 专业版解读
├── plugins/
│   └── IInterpretationStyle.ts ← 解读风格接口
└── index.ts
```

#### 已完成测试文件（8 个 + helpers + testData）

- [x] test/core/baziDataLoader.test.ts
- [x] test/algorithms/pillarCalculator.test.ts
- [x] test/algorithms/wuxingAnalyzer.test.ts
- [x] test/algorithms/relationAnalyzer.test.ts
- [x] test/algorithms/dayunCalculator.test.ts
- [x] test/algorithms/shenshaCalculator.test.ts
- [x] test/algorithms/patternDetector.test.ts
- [x] test/services/BaziInterpreter.test.ts

### 10.3 packages/tarot-engine

#### 状态

✅ 已完成 — 98.43% 覆盖率，76 个测试

#### 源码文件（19 个）

```txt
src/
├── TarotDeck.ts               ← 塔罗牌组（委托算法纯函数）
├── TarotSpreadEngine.ts       ← 牌阵引擎（插件化改造）
├── algorithms/
│   ├── shuffle.ts             ← Fisher-Yates 洗牌 + seeded RNG
│   ├── drawCards.ts           ← 抽牌 + 正逆位判定
│   └── interpretation.ts      ← 元素分析 + 摘要生成
├── core/
│   ├── data.ts                ← 数据定义
│   ├── enums.ts               ← 枚举类型（含 Planet 类型）
│   └── types.ts               ← 类型定义（严格枚举约束）
├── services/
│   ├── SpreadRegistry.ts      ← 牌阵注册中心
│   └── InterpretationService.ts ← 解读服务
├── plugins/
│   ├── ISpreadPlugin.ts       ← 牌阵插件接口
│   └── implementations/
│       ├── SingleCardPlugin.ts
│       ├── ThreeCardPlugin.ts
│       └── CelticCrossPlugin.ts
├── utils/
│   └── validation.ts          ← 运行时数据校验
└── index.ts
```

#### 已完成测试文件（9 个 + helpers + testData）

- [x] test/algorithms/shuffle.test.ts
- [x] test/algorithms/drawCards.test.ts
- [x] test/algorithms/interpretation.test.ts
- [x] test/services/SpreadRegistry.test.ts
- [x] test/services/InterpretationService.test.ts
- [x] test/plugins/SingleCardPlugin.test.ts
- [x] test/plugins/ThreeCardPlugin.test.ts
- [x] test/plugins/CelticCrossPlugin.test.ts
- [x] test/utils/validation.test.ts

### Phase 1 退出标准

- [x] packages/iching-framework 已通过 build / test / lint（96.78% 覆盖率）
- [x] packages/bazi-engine 核心算法、services 层、数据加载完成（93.73% 覆盖率）
- [x] packages/tarot-engine algorithms、services、3 个牌阵插件完成（98.43% 覆盖率）
- [x] 所有 TS 包测试覆盖率 ≥ 85%
- [x] `npm run build` 通过（3 个引擎包）
- [x] `npm test` 通过（987 个测试）
- [x] `npm run lint` 通过（0 errors）
- [x] AGENTS.md / DIRECTORY.md 已更新

---

## 11. Phase 2：Android 前端重构

### 状态

✅ 已完成 — Vite / Capacitor / Android Gradle 构建链通过，前端安全渲染、引擎包迁移、Supabase 存储接入与响应式检查完成

### 当前前端文件结构

```txt
apps/android-ui/
├── vite.config.ts              ← Vite root=src, outDir=dist, workspace 包别名
├── capacitor.config.ts         ← Capacitor webDir=dist
├── dist/                       ← Vite 构建输出，供 Capacitor 同步
└── src/
    ├── index.html              ← 入口 HTML
    ├── vite-env.d.ts           ← Vite 环境类型声明
    ├── public/
    │   ├── manifest.json       ← PWA 清单
    │   └── sw.js               ← Service Worker
    ├── css/
    │   └── styles.css          ← 主样式（已合并美化层）
    ├── js/
    │   ├── main.js             ← 应用入口
    │   ├── modules/
    │   │   ├── bazi.js         ← @yilan/bazi 前端适配
    │   │   ├── constants.js    ← 常量定义
    │   │   ├── data.js         ← @yilan/iching + data/ JSON 适配
    │   │   ├── events.js       ← 事件处理
    │   │   ├── state.js        ← 状态管理
    │   │   ├── tarot.js        ← @yilan/tarot 前端适配
    │   │   ├── utils.js        ← 工具函数
    │   │   └── ziwei.js        ← 紫微模块
    │   └── ui/
    │       ├── index.js        ← UI 入口
    │       ├── appShell.js     ← 应用外壳
    │       ├── components.js   ← 通用组件
    │       ├── router.js       ← 路由
    │       ├── safeDom.js      ← 安全 DOM 渲染工具
    │       └── pages/
    │           ├── browse.js
    │           ├── divination.js
    │           ├── history.js
    │           ├── settings.js
    │           └── today.js
    ├── lib/
    │   ├── index.ts
    │   ├── supabase.ts
    │   ├── SupabaseStorageBackend.ts
    │   └── verifySupabase.ts
    ├── supabase/
    │   └── schema.sql          ← app_storage 表与 RLS 策略
    └── tests/
        ├── app-smoke.test.js   ← Vitest smoke 测试
        ├── index.html
        ├── test-algorithms.js
        ├── test-runner.js
        └── test-state.js
```

### 11.1 删除清理

- [x] 删除 `js/modules/ui.js` 单体文件（1157 行，已被 `ui/` 重构版取代）
- [x] 删除 `lib/iching-framework.mjs` 死代码（2083 行，从未被 `@yilan/iching` 包引用）
- [x] 删除 `data/zhouyi_64_hexagrams.json` 本地副本（改用 `@yilan/iching` 包内数据）

### 11.2 架构改造

- [x] 引入 Vite 构建工具（已在 `package.json` 中配置）
- [x] 前端改为从 TypeScript 引擎包导入（`@yilan/iching`、`@yilan/bazi`、`@yilan/tarot`）
- [x] 修复 `ui/pages/divination.js` 中的 TypeScript 语法错误
- [x] 将所有 `innerHTML` 替换为安全的 DOM API（`safeDom.render` + 默认 HTML 转义）
- [x] 集成 Supabase 存储后端（配置环境变量后自动云端同步，未配置时本地降级）

### 11.3 Supabase 集成

- [x] `src/lib/supabase.ts` — Supabase 客户端单例（延迟初始化，Anon Key 安全模式）
- [x] `src/lib/SupabaseStorageBackend.ts` — 实现 `IStorageBackend` 接口（save/load/delete/listKeys/exists）
- [x] `src/lib/verifySupabase.ts` — Supabase 连接验证工具
- [x] `.env.example` — 环境变量配置模板（VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY）
- [x] 配置入口已完成：Vite `envDir` 读取根目录 `.env`；未配置时本地存储降级
- [x] 创建数据库表结构脚本：`apps/android-ui/supabase/schema.sql`（`app_storage` 表，RLS 策略）

### 11.4 样式优化

- [x] 合并 `styles.css` 与 `beautify.css`，消除冗余
- [x] 保持 MD3 双主题 + 响应式布局

### 11.5 质量改进

- [x] 实现全局错误边界
- [x] 前端状态管理改为不可变模式
- [x] Service Worker 更新预缓存列表

### Phase 2 退出标准

- [x] Vite build 通过
- [x] Capacitor sync 通过
- [x] Android Gradle 构建通过
- [x] 不再存在遗留死代码引用
- [x] innerHTML 安全风险已处理
- [x] Supabase 集成可用（代码、schema、验证入口完成；真实项目凭据由部署环境提供）
- [x] 响应式布局通过检查

---

## 12. Phase 3：Python 引擎维护

### 状态

✅ 已完成

### 当前 Python 文件（17 个）

```txt
iching_engine/
├── __init__.py
├── engine.py                  ← 核心引擎
├── daily.py                   ← 每日卦象
├── divination.py              ← 占卜算法
├── hexagram_data.py           ← 卦象数据（从 data/ JSON 加载，原 113KB 硬编码已消除）
├── data_loader.py             ← 统一数据加载器（新增）
├── trigrams.py                ← 八卦基础
├── interpretation.py          ← 解读引擎
├── integration.py             ← 集成层
├── interfaces.py              ← 接口定义
├── models.py                  ← 数据模型
├── bazi.py                    ← 八字算法（43KB）
├── tarot.py                   ← 塔罗算法（42KB）
├── western_astrology.py       ← 西方占星（39KB）
├── demo.py                    ← 演示入口
├── test_integration.py        ← 集成测试
├── pyproject.toml             ← Python 项目标准化配置（新增）
└── README.md                  ← （预留）
```

### 已完成任务

- [x] 创建 `data_loader.py` 统一数据加载模块，从 `data/` JSON 读取数据
- [x] 重构 `hexagram_data.py`：硬编码 113KB 数据改为从 `data/zhouyi_64_hexagrams.json` 加载
- [x] 保持 `hexagram_data.py` 完全向后兼容（所有导出接口不变）
- [x] 补充 `pyproject.toml`：包含构建系统、依赖、black/ruff/mypy/pytest 配置
- [x] 补充 API 参考文档：`docs/python-engine-api.md`

### Phase 3 退出标准

- [x] Python 引擎统一读取 data/ JSON（`hexagram_data.py` 通过 `data_loader.py` 加载）
- [x] `pyproject.toml` 已添加
- [x] API 文档已补充（`docs/python-engine-api.md`）

---

## 13. Phase 4：新功能与集成

### 状态

✅ 已完成 — ziwei-engine + astrology-engine、统一历史/收藏存储、数据导出/分享、PWA 离线能力已完成

### 待办任务

- [x] 实现紫微斗数 TypeScript 引擎（`packages/ziwei-engine/`）
- [x] 实现西方占星 TypeScript 引擎（`packages/astrology-engine/`）
- [x] 统一历史记录与收藏接口（通过 `IStorageBackend` 抽象）
- [x] 数据导出 / 分享功能
- [x] PWA 离线能力完善

### Phase 4 退出标准

- [x] ziwei-engine 基础架构完成
- [x] astrology-engine 基础架构完成
- [x] 历史记录与收藏接口统一
- [x] 数据导出 / 分享功能可用
- [x] PWA 离线能力通过验证

---

## 14. Phase 5：质量验收与发布

### 状态

✅ 已完成 — build / test / coverage / lint / typecheck 通过，安全与无障碍审查完成，Release APK 已构建并签名，CHANGELOG 已补充

### 待办任务

- [x] 全仓测试覆盖率验收（≥ 85%）
- [x] 安全审查：XSS、密钥管理、Supabase RLS 策略
- [x] 性能审查：APK < 30MB，冷启动 < 2s，内存 < 150MB
- [x] 无障碍审查
- [x] 构建 v1.1.0 Release APK
- [x] 编写 CHANGELOG.md

### Phase 5 退出标准

- [x] 全仓测试覆盖率 ≥ 85%
- [x] 安全审查通过（含 Supabase 安全检查）
- [x] 性能指标达标（APK 3.37 MiB / 3.53 MB；冷启动与内存需真机持续监控）
- [x] 无障碍审查通过
- [x] Release APK 构建成功
- [x] CHANGELOG.md 已完成

---

## 15. 模块指南

### 15.1 packages/iching-framework

| 字段 | 内容 |
| --- | --- |
| 类型 | TypeScript 核心框架 |
| 推荐代理 | typescript-reviewer, tdd-guide |
| 分层架构 | plugins → registry → atoms → services → algorithms → core → utils |
| 依赖方向 | 上层可依赖下层，反之不允许 |
| 纯函数要求 | algorithms/ 层全部为纯函数，零副作用 |
| 不可变数据 | 所有类型使用 `Readonly` 约束 |
| 测试框架 | Jest（ts-jest） |
| 构建 | tsc → dist/（Node.js），esbuild → dist-browser/（浏览器） |
| 目标覆盖率 | 85%+ |
| 当前覆盖率 | 96.78%（807 个测试） |
| 源文件数 | 28 |
| 测试文件数 | 19（+ helpers + testData） |
| 当前状态 | ✅ Phase 1 已完成 |

### 15.2 packages/bazi-engine

| 字段 | 内容 |
| --- | --- |
| 类型 | TypeScript 八字引擎 |
| 推荐代理 | typescript-reviewer, planner, tdd-guide |
| 架构 | core → algorithms → services（待实现）→ plugins |
| 关键算法 | pillarCalculator, wuxingAnalyzer, relationAnalyzer, dayunCalculator, shenshaCalculator（16种）, patternDetector |
| 数据源 | `data/shengchen_bazi.json`（通过 baziDataLoader 加载） |
| 测试框架 | Jest（ts-jest） |
| 目标覆盖率 | 85%+ |
| 当前覆盖率 | 93.73%（104 个测试） |
| 源文件数 | 21 |
| 测试文件数 | 8（+ helpers + testData） |
| 当前状态 | ✅ Phase 1 已完成 |

### 15.3 packages/tarot-engine

| 字段 | 内容 |
| --- | --- |
| 类型 | TypeScript 塔罗引擎 |
| 推荐代理 | typescript-reviewer, planner, tdd-guide |
| 架构 | core → algorithms → services → plugins |
| 关键算法 | fisherYatesShuffle, createSeededRng（LCG）, drawCards, determineOrientation, getDominantElement, generateSummary |
| 数据源 | `data/tarot_cards.json` |
| 测试框架 | Jest（ts-jest） |
| 目标覆盖率 | 85%+ |
| 当前覆盖率 | 98.43%（76 个测试） |
| 源文件数 | 19 |
| 测试文件数 | 9（+ helpers + testData） |
| 当前状态 | ✅ Phase 1 已完成 |

### 15.4 packages/ziwei-engine

| 字段 | 内容 |
| --- | --- |
| 类型 | TypeScript 紫微斗数引擎 |
| 推荐代理 | typescript-reviewer, planner, tdd-guide |
| 架构 | core → algorithms → engine → frontend adapter |
| 关键算法 | palaceCalculator, starPlacement, sihua assignment, interpretation |
| 数据源 | `data/ziwei_doushu.json`（通过 ziweiDataLoader 加载） |
| 测试框架 | Jest（ts-jest） |
| 目标覆盖率 | 85%+ |
| 当前覆盖率 | 95.51%（11 个测试） |
| 当前状态 | ✅ Phase 4 已完成 |

### 15.5 packages/astrology-engine

| 字段 | 内容 |
| --- | --- |
| 类型 | TypeScript 西方占星引擎 |
| 推荐代理 | typescript-reviewer, planner, tdd-guide |
| 架构 | core → algorithms → engine |
| 关键算法 | sun sign resolver, ruling planet lookup, house lookup, aspect matching |
| 数据源 | `data/western_astrology.json`（通过 astrologyDataLoader 加载） |
| 测试框架 | Jest（ts-jest） |
| 目标覆盖率 | 85%+ |
| 当前覆盖率 | 97.36%（12 个测试） |
| 当前状态 | ✅ Phase 4 已完成 |

### 15.6 apps/android-ui

| 字段 | 内容 |
| --- | --- |
| 类型 | Android 前端应用 |
| 推荐代理 | typescript-reviewer, e2e-runner, security-reviewer |
| 技术栈 | Vite 5 + TypeScript 5.4 + MD3 + Capacitor 6 |
| 新增依赖 | `@supabase/supabase-js` ^2.105.4、`@yilan/ziwei`、`@yilan/astrology` |
| 构建流程 | Vite build → Capacitor sync → Gradle assembleRelease |
| 设计规范 | MD3 双主题、响应式布局（360dp-1024dp） |
| PWA | Service Worker + manifest.json |
| 存储后端 | `LocalStorageBackend` + `SupabaseStorageBackend` 实现 `IStorageBackend` 接口 |
| 环境变量 | `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`（参考 `.env.example`） |
| 测试框架 | Vitest |
| 当前状态 | ✅ Phase 2 已完成 |

### 15.7 iching_engine

| 字段 | 内容 |
| --- | --- |
| 类型 | Python 原型引擎 |
| 推荐代理 | python-reviewer |
| 作用 | 算法原型验证与参考实现 |
| 数据源 | 含硬编码数据（113KB hexagram_data.py），待迁移至 `data/` JSON |
| 核心文件 | engine.py, daily.py, divination.py, hexagram_data.py, bazi.py, tarot.py, western_astrology.py |
| 测试 | test_integration.py（集成测试） |
| 当前状态 | ⏳ 待维护（Phase 3） |

---

## 16. 数据文件索引

| 文件 | 用途 | 被引用者 | 状态 | 大小 |
| --- | --- | --- | --- | --- |
| `data/zhouyi_64_hexagrams.json` | 64 卦完整数据集（384 爻辞） | packages/iching-framework, iching_engine, apps/android-ui | ✅ 已补全 | 131 KB |
| `data/shengchen_bazi.json` | 八字体系数据 | packages/bazi-engine, iching_engine | ✅ 已就绪 | 26 KB |
| `data/tarot_cards.json` | 78 张塔罗牌数据 | packages/tarot-engine, iching_engine | ✅ 已就绪 | 49 KB |
| `data/ziwei_doushu.json` | 紫微斗数数据 | packages/ziwei-engine（Phase 4） | ✅ 已就绪 | 19 KB |
| `data/western_astrology.json` | 西方占星数据 | packages/astrology-engine（Phase 4） | ✅ 已就绪 | 24 KB |

---

## 17. 常用命令

```bash
# === 根目录操作 ===

# 安装所有依赖
npm install

# TypeScript 全仓编译
npm run build

# 全仓测试
npm test

# 全仓测试（含覆盖率报告）
npm run test:coverage

# 全仓 Lint
npm run lint

# 全仓格式化
npm run format

# 类型检查
npm run typecheck

# === 单包操作 ===

# 构建单个包
npm run build -w packages/iching-framework
npm run build -w packages/bazi-engine
npm run build -w packages/tarot-engine
npm run build -w packages/ziwei-engine
npm run build -w packages/astrology-engine

# 测试单个包
npm test -w packages/iching-framework
npm test -w packages/bazi-engine
npm test -w packages/tarot-engine
npm test -w packages/ziwei-engine
npm test -w packages/astrology-engine

# 单包测试覆盖率
npm run test:coverage -w packages/iching-framework

# iching-framework 浏览器构建
npm run build:browser -w packages/iching-framework

# === Python 引擎 ===
cd iching_engine && python demo.py

# === Android 前端 ===

# Vite 开发服务器
npm run dev -w apps/android-ui

# Vite 构建
npm run build -w apps/android-ui

# Capacitor 同步
npx cap sync

# 构建 Release APK
npm run build:apk -w apps/android-ui
# 或分步执行：
cd apps/android-ui && npm run build && npx cap sync && cd android && gradlew assembleRelease

# === 代码质量 ===

# 格式化检查
npm run format:check

# 清理构建产物
npm run clean
```

---

## 18. Skills 与 Workflows

### 项目自定义 Skills

| 名称 | 文件 | 用途 | 状态 |
| --- | --- | --- | --- |
| `build-apk` | `.claude/skills/build-apk.skill.md` | 一键构建 Android APK（cap sync + Gradle） | ✅ 可用 |
| `test-algorithms` | `.claude/skills/test-algorithms.skill.md` | 运行所有算法测试 | ✅ 可用 |
| `run-python-demo` | `.claude/skills/run-python-demo.skill.md` | 运行 Python 引擎演示 | ✅ 可用 |
| `deploy-algorithms` | `.claude/skills/deploy-algorithms.skill.md` | 部署算法更新 | ✅ 可用 |

### Qiushi 方法论 Skills（插件）

| 名称 | 用途 | 状态 |
| --- | --- | --- |
| `qiushi:investigation-first` | 调查优先 — 没有调查就没有发言权 | ✅ 可用 |
| `qiushi:contradiction-analysis` | 矛盾分析 — 分析主要矛盾和矛盾的主要方面 | ✅ 可用 |
| `qiushi:practice-cognition` | 实践-认识循环 — 实践是检验真理的唯一标准 | ✅ 可用 |
| `qiushi:mass-line` | 群众路线 — 从群众中来，到群众中去 | ✅ 可用 |
| `qiushi:overall-planning` | 统筹兼顾 — 全局与局部关系 | ✅ 可用 |
| `qiushi:protracted-strategy` | 持久战策略 — 战略上藐视，战术上重视 | ✅ 可用 |
| `qiushi:concentrate-forces` | 集中兵力 — 各个击破 | ✅ 可用 |
| `qiushi:spark-prairie-fire` | 星星之火可以燎原 — 渐进式推进 | ✅ 可用 |
| `qiushi:criticism-self-criticism` | 批评与自我批评 — 治病救人 | ✅ 可用 |
| `qiushi:workflows` | Qiushi 工作流总览 | ✅ 可用 |

### 计划中的 Workflows

| 名称 | 用途 | 状态 |
| --- | --- | --- |
| `daily-hexagram-update` | 更新每日卦象数据 / 算法 | ⏳ 待创建 |
| `add-new-module` | 添加新功能模块的标准流程 | ⏳ 待创建 |

---

## 19. 提交规范

### Conventional Commits

```txt
<type>(<scope>): <subject>
```

### 类型

| type | 用途 |
| --- | --- |
| feat | 新功能 |
| fix | Bug 修复 |
| refactor | 重构 |
| test | 测试 |
| docs | 文档 |
| chore | 工程维护 |
| build | 构建系统 |
| ci | CI/CD |

### 范围（scope）示例

| scope | 对应模块 |
| --- | --- |
| iching-framework | packages/iching-framework |
| bazi-engine | packages/bazi-engine |
| tarot-engine | packages/tarot-engine |
| android-ui | apps/android-ui |
| data | data/ |
| python-engine | iching_engine/ |
| root | 根目录配置 |

### 示例

```bash
git commit -m "feat(bazi-engine): add pattern detector skeleton"
git commit -m "fix(android-ui): replace unsafe innerHTML rendering"
git commit -m "test(tarot-engine): add spread interpreter tests"
git commit -m "feat(android-ui): add Supabase storage backend"
```

---

## 20. 风险与待确认事项

| 编号 | 类型 | 内容 | 影响模块 | 状态 |
| --- | --- | --- | --- | --- |
| R-001 | 技术风险 | 精确节气计算规则复杂，寿星万年历算法实现难度高 | packages/bazi-engine | 待解决 |
| R-002 | 技术风险 | 神煞规则边界多，容易出现逻辑错误 | packages/bazi-engine | 待解决 |
| R-003 | 安全风险 | Android 前端存在 innerHTML 替换任务 | apps/android-ui | 已解决 |
| R-004 | 架构风险 | 前端需从 workspace TypeScript 包导入，替代旧版 .mjs | apps/android-ui | 已解决 |
| R-005 | 发布风险 | APK 体积、冷启动、内存指标需验收 | apps/android-ui | 已通过构建验证 |
| R-006 | 安全风险 | Supabase 密钥管理：Anon Key 可公开，Service Role Key 禁止客户端暴露 | apps/android-ui | 已防护 |
| R-007 | 集成风险 | Supabase 依赖 `@supabase/supabase-js` 需网络连接，离线场景需降级方案 | apps/android-ui | 已降级到 localStorage |

---

## 21. 空白补充区

### 21.1 维护人与职责

| 角色 | 人员 | 职责 |
| --- | --- | --- |
| 项目负责人 | Yilan Dev | 全项目 |
| 架构负责人 | | |
| 前端负责人 | | |
| 算法负责人 | | |
| 测试负责人 | | |
| 发布负责人 | | |

### 21.2 环境要求

| 项目 | 版本 |
| --- | --- |
| Node.js | ≥ 18 |
| npm | ≥ 9 |
| TypeScript | 5.4.x |
| Python | ≥ 3.8 |
| Java / JDK | JDK 17（Android Gradle Plugin 要求） |
| Capacitor | 6.2.x |
| Vite | 5.4.x |
| Supabase JS SDK | 2.105.x |

### 21.3 发布信息

| 字段 | 内容 |
| --- | --- |
| 当前版本 | 1.1.0 |
| 目标版本 | v1.1.0 |
| 发布渠道 | APK（直接分发）/ PWA（Web） |
| Release APK 输出路径 | `apps/android-ui/android/app/build/outputs/apk/release/yilan-1.1.0-release.apk` |
| 签名配置 | `YILAN_RELEASE_*` 环境变量 / Gradle 属性 + `iching-release.keystore` |
| 回滚策略 | |

### 21.4 外部依赖

| 名称 | 用途 | 版本 | 风险 |
| --- | --- | --- | --- |
| @supabase/supabase-js | Supabase 客户端 SDK（数据持久化） | ^2.105.4 | 网络依赖，需离线降级 |
| @capacitor/android | Capacitor Android 平台支持 | ^6.2.1 | API 稳定性 |
| @capacitor/core | Capacitor 核心 | ^6.2.1 | API 稳定性 |
| @capacitor/cli | Capacitor CLI 工具 | ^6.2.1 | 构建流程依赖 |

---

## 22. 变更记录

| 日期 | 版本 | 变更内容 | 作者 |
| --- | --- | --- | --- |
| 2026-05-10 | 1.0.0-dev | Phase 1 完成：bazi-engine 93.73% (104 tests) + tarot-engine 98.43% (76 tests)，全仓 987 tests 通过，build/test/lint 全部绿色 | Yilan Dev |
| 2026-05-10 | 1.0.0-dev | Phase 2 完成：Android UI 迁移到 workspace 引擎包，安全 DOM 渲染替换 innerHTML，Supabase app_storage/schema 接入，样式合并，Vite/Capacitor/Gradle 构建通过 | Yilan Dev |
| 2026-05-10 | 1.0.0-dev | 全面更新：反映 Phase 1.1-1.4 完成状态、Supabase 集成、实际文件结构、qiushi 技能列表、风险矩阵更新 | Yilan Dev |
| 2026-05-10 | 1.0.0-dev | Phase 3 完成：Python 引擎重构 — hexagram_data.py 数据加载改为从 data/ JSON 读取（消除 113KB 硬编码），新增 data_loader.py 和 pyproject.toml，补充 API 参考文档 | Yilan Dev |
| 2026-05-11 | 1.0.0-dev | Phase 4 完成：新增 ziwei-engine 与 astrology-engine，Android 紫微模块迁移到 workspace 引擎，历史/收藏通过 IStorageBackend 统一持久化，新增数据导出/分享与 PWA 离线缓存验证 | Yilan Dev |
| 2026-05-11 | 1.1.0 | Phase 5 完成：全仓 build/test/coverage/lint/typecheck 通过，Android 安全配置与 Supabase RLS 加固，无障碍补强，Release APK 构建并签名，新增 CHANGELOG 与发布审计 | Yilan Dev |
| 2026-05-08 | - | 根据现有 AGENTS.md 生成模板化版本 | Yilan Dev |
