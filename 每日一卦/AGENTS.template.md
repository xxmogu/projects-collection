# AGENTS.md — {{PROJECT_NAME}} 项目级 AI 代理指南

> 项目级 AI 代理编排、开发流程、质量门禁与模块指南。
> 本文件基于实际项目状态生成，配合项目级 `.claude/settings.json` 和全局代理规则使用。

---

## 0. 文档元信息

| 字段 | 内容 |
| --- | --- |
| 项目名称 | {{PROJECT_NAME}} |
| 文档版本 | {{DOC_VERSION}} |
| 最后更新日期 | {{LAST_UPDATED}} |
| 维护人 | {{MAINTAINER}} |
| 仓库地址 | {{REPO_URL}} |
| 适用范围 | 项目特定代理编排与使用规范，配合项目级 `.claude/settings.json` 和全局代理规则使用 |

---

## 1. 项目简介

| 字段 | 内容 |
| --- | --- |
| 项目定位 | {{PROJECT_POSITIONING}} |
| 核心功能 | {{CORE_FEATURES}} |
| 扩展方向 | {{EXTENSION_DIRECTIONS}} |
| 架构形态 | {{ARCHITECTURE_TYPE}} |
| 核心技术 | {{CORE_TECH_STACK}} |
| 目标平台 | {{TARGET_PLATFORMS}} |
| 当前主阶段 | {{CURRENT_PHASE}} |

---

## 2. 当前计划总览

| Phase | 名称 | 状态 | 预估工时 | 完成标准 |
| --- | --- | --- | --- | --- |
| Phase 0 | {{PHASE_0_NAME}} | {{PHASE_0_STATUS}} | {{PHASE_0_EFFORT}} | {{PHASE_0_CRITERIA}} |
| Phase 1 | {{PHASE_1_NAME}} | {{PHASE_1_STATUS}} | {{PHASE_1_EFFORT}} | {{PHASE_1_CRITERIA}} |
| Phase N | ... | ... | ... | ... |

**合计预估**：{{TOTAL_EFFORT}}

---

## 3. 目标技术架构

```txt
{{PROJECT_NAME}}/
├── packages/
│   ├── {{PACKAGE_1}}/     ← {{PACKAGE_1_DESC}}
│   ├── {{PACKAGE_2}}/     ← {{PACKAGE_2_DESC}}
│   └── ...
├── apps/
│   └── {{APP_1}}/         ← {{APP_1_DESC}}
├── data/                  ← {{DATA_DIR_DESC}}
├── docs/                  ← {{DOCS_DIR_DESC}}
├── .github/workflows/     ← CI/CD
└── package.json           ← workspace root
```

### 依赖方向

```txt
apps/{{APP}} → packages/* → data/
{{EXTERNAL_DEPENDENCIES}}
```

### 架构约束

| 约束 | 要求 |
| --- | --- |
| Monorepo 依赖方向 | 上层可依赖下层，反之禁止 |
| 前端依赖 | {{FRONTEND_DEPENDENCY_RULE}} |
| 共享数据 | {{SHARED_DATA_RULE}} |
| {{EXTRA_CONSTRAINT_NAME}} | {{EXTRA_CONSTRAINT_RULE}} |

---

## 4. 技术栈代理映射

| 领域 | 推荐代理 | 适用场景 | 触发时机 |
| --- | --- | --- | --- |
| {{DOMAIN_1}} | {{AGENT_1}} | {{SCOPE_1}} | {{TRIGGER_1}} |
| 架构设计 | architect | 分层架构决策、模块边界定义 | 架构变更前 |
| 实现规划 | planner | 新功能实现规划 | 新功能开始前 |
| 代码审查 | code-reviewer | 通用代码审查 | 提交前 |
| 安全审查 | security-reviewer | 用户输入处理、密钥管理 | 安全相关变更 |
| 构建修复 | build-error-resolver | 构建失败 | 构建失败时 |
| 死代码清理 | refactor-cleaner | 代码维护与重构 | 清理任务 |
| 文档更新 | doc-updater | 更新文档 | 文档同步时 |
| 自我审查 | self-critic | 每阶段完成后进行批评与自我批评审查 | 阶段结束时 |
| TDD 指导 | tdd-guide | 测试设计、回归测试 | 新功能或 Bug 修复时 |
| E2E 测试 | e2e-runner | 前端端到端验证 | 前端重构后 |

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
3. TDD：使用 `tdd-guide` 代理设计测试。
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
| 修改 apps/* | `npm run build` / `npm run lint` | 安全检查、响应式检查 | build 通过 |
| 修复 Bug | 回归测试 + `npm test` | 相关测试覆盖 | 回归测试通过 |
| 阶段完成 | build / test / lint / reviewer | 文档与任务状态同步 | 全部检查通过 |
| {{EXTRA_GATE_SCENARIO}} | {{EXTRA_GATE_COMMANDS}} | {{EXTRA_GATE_CHECKS}} | {{EXTRA_GATE_CRITERIA}} |

---

## 8. 代码质量规则

| 规则 | 要求 |
| --- | --- |
| 文件大小 | < 800 行 |
| 函数大小 | < 50 行 |
| 嵌套深度 | < 4 层 |
| 测试覆盖 | ≥ {{COVERAGE_THRESHOLD}}% |
| 不可变性 | 所有类型使用 `Readonly`，禁止 mutation |
| 纯函数 | algorithms/ 层零副作用 |
| 依赖方向 | 上层可依赖下层，反之禁止，monorepo 内单向依赖 |
| 错误处理 | 显式错误处理，无静默吞异常 |
| 密钥管理 | 使用环境变量，禁止硬编码（参考 `.env.example`） |

---

## 9-N. Phase 详细规划（按需填充）

> 每个 Phase 包含以下子章节：

### N.1 状态

{{PHASE_STATUS}} — {{PHASE_SUMMARY}}

### N.2 任务清单

| 编号 | 任务 | 优先级 | 预估工时 | 状态 |
| --- | --- | --- | --- | --- |
| {{TASK_ID}} | {{TASK_DESC}} | {{PRIORITY}} | {{EFFORT}} | {{STATUS}} |

### N.3 文件结构

```txt
{{MODULE_PATH}}/
├── src/
│   ├── algorithms/       ← {{ALGORITHMS_DESC}}
│   ├── core/             ← {{CORE_DESC}}
│   ├── services/         ← {{SERVICES_DESC}}
│   └── plugins/          ← {{PLUGINS_DESC}}
└── test/
    └── ...
```

### N.4 退出标准

- [ ] {{EXIT_CRITERION_1}}
- [ ] {{EXIT_CRITERION_2}}
- [ ] build / test / lint 通过
- [ ] 测试覆盖率 ≥ {{THRESHOLD}}%
- [ ] AGENTS.md / DIRECTORY.md 已更新

---

## 模块指南

### 模块模板

| 字段 | 内容 |
| --- | --- |
| 类型 | {{MODULE_TYPE}} |
| 推荐代理 | {{RECOMMENDED_AGENTS}} |
| 分层架构 | {{LAYER_ARCHITECTURE}} |
| 依赖方向 | 上层可依赖下层，反之不允许 |
| 纯函数要求 | algorithms/ 层全部为纯函数，零副作用 |
| 不可变数据 | 所有类型使用 `Readonly` 约束 |
| 测试框架 | {{TEST_FRAMEWORK}} |
| 构建 | {{BUILD_CONFIG}} |
| 目标覆盖率 | {{COVERAGE_TARGET}}%+ |
| 当前覆盖率 | {{CURRENT_COVERAGE}}%（{{TEST_COUNT}} 个测试） |
| 源文件数 | {{SOURCE_FILE_COUNT}} |
| 测试文件数 | {{TEST_FILE_COUNT}} |
| 当前状态 | {{CURRENT_STATUS}} |

---

## 数据文件索引

| 文件 | 用途 | 被引用者 | 状态 | 大小 |
| --- | --- | --- | --- | --- |
| {{DATA_FILE}} | {{DATA_PURPOSE}} | {{DATA_CONSUMERS}} | {{DATA_STATUS}} | {{DATA_SIZE}} |

---

## 常用命令

```bash
# === 根目录操作 ===

# 安装所有依赖
npm install

# 全仓编译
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
npm run build -w packages/{{PACKAGE_NAME}}

# 测试单个包
npm test -w packages/{{PACKAGE_NAME}}

# 单包测试覆盖率
npm run test:coverage -w packages/{{PACKAGE_NAME}}

# === 前端 ===

# 开发服务器
npm run dev -w apps/{{APP_NAME}}

# 构建
npm run build -w apps/{{APP_NAME}}

# === 代码质量 ===

# 格式化检查
npm run format:check

# 清理构建产物
npm run clean
```

---

## Skills 与 Workflows

### 项目自定义 Skills

| 名称 | 文件 | 用途 | 状态 |
| --- | --- | --- | --- |
| {{SKILL_NAME}} | `.claude/skills/{{SKILL_FILE}}` | {{SKILL_PURPOSE}} | {{SKILL_STATUS}} |

### 方法论 Skills（插件）

| 名称 | 用途 | 状态 |
| --- | --- | --- |
| {{METHOD_SKILL_NAME}} | {{METHOD_SKILL_PURPOSE}} | {{METHOD_SKILL_STATUS}} |

### 计划中的 Workflows

| 名称 | 用途 | 状态 |
| --- | --- | --- |
| {{WORKFLOW_NAME}} | {{WORKFLOW_PURPOSE}} | ⏳ 待创建 |

---

## 提交规范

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
| {{SCOPE_1}} | {{SCOPE_1_MODULE}} |
| {{SCOPE_2}} | {{SCOPE_2_MODULE}} |
| root | 根目录配置 |

### 示例

```bash
git commit -m "feat({{scope}}): {{description}}"
git commit -m "fix({{scope}}): {{description}}"
git commit -m "test({{scope}}): {{description}}"
```

---

## 风险与待确认事项

| 编号 | 类型 | 内容 | 影响模块 | 缓解措施 | 状态 |
| --- | --- | --- | --- | --- | --- |
| R-{{N}} | {{RISK_TYPE}} | {{RISK_DESC}} | {{RISK_MODULE}} | {{RISK_MITIGATION}} | {{RISK_STATUS}} |

---

## 空白补充区

### 维护人与职责

| 角色 | 人员 | 职责 |
| --- | --- | --- |
| 项目负责人 | {{PROJECT_LEAD}} | 全项目 |
| 架构负责人 | {{ARCHITECTURE_LEAD}} | |
| 前端负责人 | {{FRONTEND_LEAD}} | |
| 算法负责人 | {{ALGORITHM_LEAD}} | |
| 测试负责人 | {{TEST_LEAD}} | |
| 发布负责人 | {{RELEASE_LEAD}} | |

### 环境要求

| 项目 | 版本 |
| --- | --- |
| {{RUNTIME_1}} | ≥ {{VERSION_1}} |
| {{RUNTIME_2}} | ≥ {{VERSION_2}} |

### 发布信息

| 字段 | 内容 |
| --- | --- |
| 当前版本 | {{CURRENT_VERSION}} |
| 目标版本 | {{TARGET_VERSION}} |
| 发布渠道 | {{RELEASE_CHANNELS}} |
| 构建产物路径 | {{BUILD_ARTIFACT_PATH}} |
| 签名配置 | {{SIGNING_CONFIG}} |
| 回滚策略 | {{ROLLBACK_STRATEGY}} |

### 外部依赖

| 名称 | 用途 | 版本 | 风险 |
| --- | --- | --- | --- |
| {{DEP_NAME}} | {{DEP_PURPOSE}} | {{DEP_VERSION}} | {{DEP_RISK}} |

---

## 变更记录

| 日期 | 版本 | 变更内容 | 作者 |
| --- | --- | --- | --- |
| {{DATE}} | {{VERSION}} | {{CHANGE_DESC}} | {{AUTHOR}} |
