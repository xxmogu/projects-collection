# AGENTS.md 归档快照 — 易览（Yilan）v1.2.0

> 归档日期：2026-05-13 | 原文件：AGENTS.md（1610 行）
> 归档原因：清理进行中项目文档，保留已完成阶段的完整记录

---

## 项目概要

| 字段 | 内容 |
| --- | --- |
| 项目名称 | 易览（Yilan）— 东方智慧生活平台 |
| 核心功能 | 以《易经》每日一卦为核心，扩展八字/塔罗/紫微/占星 |
| 架构 | Monorepo（npm workspaces）：6 个 TS 引擎包 + 1 个 Android 前端 + 1 个 Python 参考实现 |
| 核心技术 | TypeScript + Vite/Capacitor/Android + Python 3 + Supabase |
| 目标平台 | Android / PWA |

---

## Phase 完成总览

| Phase | 名称 | 状态 | 工时 | 关键成果 |
| --- | --- | --- | --- | --- |
| 0 | 工程基础建设 | ✅ | 1 天 | Monorepo + CI/CD + Lint |
| 1 | TypeScript 引擎补全 + 测试 | ✅ | 5-7 天 | iching 96.78% / bazi 93.73% / tarot 98.43%，987 tests |
| 2 | Android 前端重构 | ✅ | 4-6 天 | Vite + Capacitor + Gradle 构建链，安全 DOM 渲染，Supabase 集成 |
| 3 | Python 引擎维护 | ✅ | 1-2 天 | 消除 113KB 硬编码，统一 data/ JSON 加载 |
| 4 | 新功能与集成 | ✅ | 3-5 天 | ziwei-engine + astrology-engine，PWA 离线，数据导出/分享 |
| 5 | 质量验收与发布 | ✅ | 2-3 天 | APK 签名构建 v1.1.0，CHANGELOG，安全/无障碍审查 |
| 6 | 用户系统 + AI 卦象分析 | ⏳ 进行中 | 8-12 天 | 详见 AGENTS.md 原文件 §15（已随原文件删除） |

**合计**：24-37 天（已交付 5 个 Phase）

---

## 模块清单

| 模块 | 类型 | 覆盖率 | 测试数 | 源文件 | 架构 |
| --- | --- | --- | --- | --- | --- |
| iching-framework | TS 核心 | 96.78% | 807 | 28 | plugins → registry → atoms → services → algorithms → core |
| bazi-engine | TS 八字 | 93.73% | 104 | 21 | core → algorithms → services → plugins |
| tarot-engine | TS 塔罗 | 98.43% | 76 | 19 | core → algorithms → services → plugins |
| ziwei-engine | TS 紫微 | 95.51% | 11 | — | core → algorithms → engine |
| astrology-engine | TS 占星 | 97.36% | 12 | — | core → algorithms → engine |
| ai-engine | TS AI（新增） | 0% | 0 | 0 | Phase 6 待实现 |
| android-ui | 前端 App | — | — | — | Vite 5 + Capacitor 6 + MD3 |
| iching_engine | Python 参考 | — | — | 17 | 算法验证 |

---

## 数据文件

| 文件 | 用途 | 大小 |
| --- | --- | --- |
| `data/zhouyi_64_hexagrams.json` | 64 卦 384 爻辞 | 131 KB |
| `data/shengchen_bazi.json` | 八字体系数据 | 26 KB |
| `data/tarot_cards.json` | 78 张塔罗牌 | 49 KB |
| `data/ziwei_doushu.json` | 紫微斗数数据 | 19 KB |
| `data/western_astrology.json` | 西方占星数据 | 24 KB |

---

## 技术架构

```txt
易览 Monorepo/
├── packages/
│   ├── iching-framework/     ← @yilan/iching
│   ├── bazi-engine/          ← @yilan/bazi
│   ├── tarot-engine/         ← @yilan/tarot
│   ├── ziwei-engine/         ← @yilan/ziwei（Phase 4）
│   ├── astrology-engine/     ← @yilan/astrology（Phase 4）
│   └── ai-engine/            ← @yilan/ai（Phase 6 新增，未完成）
├── apps/android-ui/          ← Vite → Capacitor → APK
├── data/                     ← 5 个 JSON 共享数据
├── iching_engine/            ← Python 参考实现
└── archive/                  ← 项目快照
```

依赖方向：`apps/android-ui → packages/* → data/`

---

## 质量指标

| 指标 | 状态 |
| --- | --- |
| 全仓 build | ✅ 通过 |
| 全仓 test | ✅ 987+ tests 通过 |
| 全仓 lint | ✅ 0 errors |
| 全仓 typecheck | ✅ 通过 |
| 测试覆盖率 | ✅ 全部 ≥ 85%（核心包 93-98%） |
| APK 体积 | ✅ 3.37 MiB / 3.53 MB |
| 安全审查 | ✅ 通过 |
| 无障碍审查 | ✅ 通过 |

---

## 代码质量规则

- 文件 < 800 行，函数 < 50 行，嵌套 < 4 层
- 测试覆盖率 ≥ 85%，algorithms/ 层纯函数零副作用
- 所有类型 `Readonly`，禁止 mutation
- 显式错误处理，环境变量管理密钥

---

## Phase 6 进行中状态（截至归档时）

- **用户管理系统**：Supabase Auth 配置、profiles 表 + RLS、AuthService、登录/注册 UI（所有任务 ⏳ 待实现）
- **AI 引擎**：`packages/ai-engine` 包创建、DeepSeek API 客户端、提示词工程、LRU 缓存、Edge Function 代理（所有任务 ⏳ 待实现）
- **前端集成**：AI 解读 UI、用户中心、对话式探索（所有任务 ⏳ 待实现）
- **已交付**：架构决策（ADRs）、Schema 设计、系统提示词模板、成本估算、风险矩阵

---

## 风险矩阵（已解决/活跃）

| 编号 | 内容 | 状态 |
| --- | --- | --- |
| R-001 | 精确节气计算复杂 | 待解决 |
| R-002 | 神煞规则边界多 | 待解决 |
| R-003 | innerHTML XSS 风险 | ✅ 已解决 |
| R-004 | 前端引擎包导入 | ✅ 已解决 |
| R-005 | APK 体积/性能 | ✅ 已通过验证 |
| R-006 | Supabase 密钥管理 | ✅ 已防护 |
| R-007 | Supabase 离线降级 | ✅ 已降级 |
| R-008 | DeepSeek API 不可用 | 待关注（Phase 6） |
| R-009 | AI API 成本超预算 | 待关注（Phase 6） |
| R-010 | 提示注入攻击 | 待关注（Phase 6） |
| R-011 | API Key 泄露 | ✅ 已防护 |
| R-012 | 用户数据隐私 | 待告知 |
| R-013 | AI 响应延迟 | 待验证 |
| R-014 | Supabase Auth 与匿名存储冲突 | 待关注 |

---

## 变更记录

| 日期 | 版本 | 事件 |
| --- | --- | --- |
| 2026-05-08 | — | AGENTS.md 初始创建 |
| 2026-05-10 | 1.0.0-dev | Phase 1 完成：iching/bazi/tarot 三引擎达标，987 tests |
| 2026-05-10 | 1.0.0-dev | Phase 2 完成：Android UI 重构，Supabase 集成 |
| 2026-05-10 | 1.0.0-dev | Phase 3 完成：Python 引擎数据加载重构 |
| 2026-05-11 | 1.0.0-dev | Phase 4 完成：ziwei + astrology 引擎，PWA 离线 |
| 2026-05-11 | 1.1.0 | Phase 5 完成：质量验收，Release APK，CHANGELOG |
| 2026-05-11 | 1.2.0 | Phase 6 启动：用户系统 + AI 卦象分析详细计划 |
| 2026-05-13 | — | **归档**：AGENTS.md 浓缩为本文档并存入 archive/，原文件删除 |
