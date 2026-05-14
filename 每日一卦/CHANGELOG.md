# Changelog

## 1.2.0 - 2026-05-11

### Planning

- Phase 6 详细开发计划制定：用户管理系统 + AI 卦象分析系统设计完成。
- 用户管理系统架构设计：Supabase Auth 集成、profiles 表 + RLS 策略、认证流程、匿名用户升级方案。
- AI 卦象分析引擎架构设计：新建 `packages/ai-engine` TypeScript 包，集成 DeepSeek API（OpenAI 兼容协议）。
- 技术选型决策：DeepSeek-V3 主力模型 + R1 备用模型、Supabase Edge Function 代理 API Key、LRU 缓存策略。
- 提示词工程：设计"易览先生"系统提示词模板，支持 4 种分析深度 × 4 种分析风格。
- 成本估算模型：标准分析约 $0.0009/次，启用缓存后实际成本降低约 70%。
- 安全风险评估：识别 API Key 泄露、提示注入攻击、用户隐私等 7 项新风险并制定缓解措施。
- 项目归档：v1.1.0 版本 AGENTS.md/CHANGELOG.md/DIRECTORY.md/.env.example 快照存入 `archive/` 目录。

### Changed

- AGENTS.md 更新至 v1.2.0：新增 Phase 6 完整计划（~570 行）、新模块指南（ai-engine）、更新架构图、风险矩阵、质量门禁、命令参考。
- `.env.example` 新增 `DEEPSEEK_API_KEY` 配置模板。
- DIRECTORY.md 更新以反映新包 `ai-engine/` 和 `archive/` 目录。

## 1.1.0 - 2026-05-11

### Added

- Added Phase 5 release audit documentation with quality gate, security, accessibility, and APK evidence.
- Added secure Supabase user scoping for `app_storage` through anonymous-authenticated `auth.uid()` ownership.

### Changed

- Hardened Android release configuration: signing credentials now come from Gradle properties or environment variables.
- Disabled Android app backup and cleartext traffic for the release manifest.
- Improved keyboard and screen-reader support for navigation, settings actions, form controls, favorites, history items, and tarot cards.

### Verified

- `npm run build`
- `npm test`
- `npm run test:coverage`
- `npm run typecheck`
- `npm run lint` (0 errors; existing warnings remain)
- `npx cap sync`
- `gradlew assembleRelease`
- `apksigner verify --verbose`
