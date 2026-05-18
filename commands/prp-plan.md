---
description: 创建包含代码库分析和模式提取的全面功能实现计划
argument-hint: <feature description | path/to/prd.md>
---

> 改编自 Wirasm 的 PRPs-agentic-eng。PRP 工作流系列的一部分。

# PRP Plan

创建详细的、自包含的实现计划，捕获所有代码库模式、约定和上下文，以便在单次传递中实现功能。

**核心理念**：一个好的计划包含实现所需的一切，无需进一步提问。每个模式、每个约定、每个陷阱——一次性捕获，贯穿始终引用。

**黄金法则**：如果你在实现期间需要搜索代码库，现在就捕获该知识到计划中。

---

## Phase 0 — DETECT

从 `$ARGUMENTS` 确定输入类型：

| Input Pattern | Detection | Action |
|---|---|---|
| 以 `.prd.md` 结尾的路径 | PRD 的文件路径 | 解析 PRD，查找下一个 pending 阶段 |
| 包含 "Implementation Phases" 的 `.md` 路径 | 类似 PRD 的文档 | 解析阶段，查找下一个 pending |
| 任何其他文件的路径 | 参考文件 | 读取文件获取上下文，视为自由格式 |
| 自由格式文本 | 功能描述 | 直接进入 Phase 1 |
| 空/空白 | 无输入 | 询问用户要规划什么功能 |

### PRD Parsing (when input is a PRD)

1. 使用 `cat "$PRD_PATH"` 读取 PRD 文件
2. 解析 **Implementation Phases** 部分
3. 按状态查找阶段：
   - 查找 `pending` 阶段
   - 检查依赖链（一个阶段可能依赖于之前的阶段为 `complete`）
   - 选择**下一个符合条件的 pending 阶段**
4. 从选定的阶段提取：
   - 阶段名称和描述
   - 验收标准
   - 对之前阶段的依赖
   - 任何范围说明或约束
5. 使用阶段描述作为要规划的功能

如果没有剩余的 pending 阶段，报告所有阶段已完成。

---

## Phase 1 — PARSE

提取并澄清功能需求。

### Feature Understanding

从输入（PRD 阶段或自由格式描述）中识别：

- **What** 正在构建什么（具体的交付物）
- **Why** 为什么重要（用户价值）
- **Who** 谁使用它（目标用户/系统）
- **Where** 它适合哪里（代码库的哪部分）

### User Story

格式为：
```
As a [type of user],
I want [capability],
So that [benefit].
```

### Complexity Assessment

| Level | Indicators | Typical Scope |
|---|---|---|
| **Small** | 单文件、隔离变更、无新依赖 | 1-3 个文件，<100 行 |
| **Medium** | 多个文件、遵循现有模式、少量新概念 | 3-10 个文件，100-500 行 |
| **Large** | 跨领域关注点、新模式、外部集成 | 10+ 个文件，500+ 行 |
| **XL** | 架构变更、新子系统、需要迁移 | 20+ 个文件，考虑拆分 |

### Ambiguity Gate

如果以下任何一项不清楚，**停止并询问用户**后再继续：

- 核心交付物模糊
- 成功标准未定义
- 存在多种有效解释
- 技术方法有重大未知因素

不要猜测。提问。基于假设构建的计划在实现期间会失败。

---

## Phase 2 — EXPLORE

收集深入的代码库情报。直接搜索代码库以获取以下每个类别。

### Codebase Search (8 Categories)

对于每个类别，使用 grep、find 和文件读取进行搜索：

1. **Similar Implementations** — 查找类似于计划功能的现有功能。寻找类似的模式、端点、组件或模块。

2. **Naming Conventions** — 识别代码库相关区域中文件、函数、变量、类和导出的命名方式。

3. **Error Handling** — 查找在类似代码路径中如何捕获、传播、记录和向用户返回错误。

4. **Logging Patterns** — 识别记录什么内容、以什么级别、以及什么格式。

5. **Type Definitions** — 查找相关的类型、接口、schema 以及它们的组织方式。

6. **Test Patterns** — 查找如何测试类似功能。注意测试文件位置、命名、setup/teardown 模式和断言风格。

7. **Configuration** — 查找相关的配置文件、环境变量和功能标志。

8. **Dependencies** — 识别类似功能使用的包、导入和内部模块。

### Codebase Analysis (5 Traces)

读取相关文件以追踪：

1. **Entry Points** — 请求/操作如何进入系统并到达你要修改的区域？
2. **Data Flow** — 数据如何在相关代码路径中移动？
3. **State Changes** — 什么状态被修改以及在哪里？
4. **Contracts** — 必须遵守哪些接口、API 或协议？
5. **Patterns** — 使用了什么架构模式（repository、service、controller 等）？

### Unified Discovery Table

将发现编译到单一参考中：

| Category | File:Lines | Pattern | Key Snippet |
|---|---|---|---|
| Naming | `src/services/userService.ts:1-5` | camelCase services, PascalCase types | `export class UserService` |
| Error | `src/middleware/errorHandler.ts:10-25` | Custom AppError class | `throw new AppError(...)` |
| ... | ... | ... | ... |

---

## Phase 3 — RESEARCH

如果功能涉及外部库、API 或不熟悉的技术：

1. 搜索网络获取官方文档
2. 查找使用示例和最佳实践
3. 识别特定版本的陷阱

将每个发现格式化为：

```
KEY_INSIGHT: [what you learned]
APPLIES_TO: [which part of the plan this affects]
GOTCHA: [any warnings or version-specific issues]
```

如果功能仅使用成熟的内部模式，跳过此阶段并注明："No external research needed — feature uses established internal patterns."

---

## Phase 4 — DESIGN

### UX Transformation (if applicable)

记录前后用户体验：

**Before:**
```
┌─────────────────────────────┐
│  [Current user experience]  │
│  Show the current flow,     │
│  what the user sees/does    │
└─────────────────────────────┘
```

**After:**
```
┌─────────────────────────────┐
│  [New user experience]      │
│  Show the improved flow,    │
│  what changes for the user  │
└─────────────────────────────┘
```

### Interaction Changes

| Touchpoint | Before | After | Notes |
|---|---|---|---|
| ... | ... | ... | ... |

如果功能纯粹是后端/内部的且没有 UX 变更，注明："Internal change — no user-facing UX transformation."

---

## Phase 5 — ARCHITECT

### Strategic Design

定义实现方法：

- **Approach**：高级策略（例如，"遵循现有 repository 模式添加新的 service 层"）
- **Alternatives Considered**：评估了哪些其他方法以及为什么拒绝它们
- **Scope**：将构建什么的具体边界
- **NOT Building**：明确不构建的内容列表（防止实现期间的范围蔓延）

---

## Phase 6 — GENERATE

使用以下模板编写完整的计划文档。保存到 `.claude/PRPs/plans/{kebab-case-feature-name}.plan.md`。

如果目录不存在则创建：
```bash
mkdir -p .claude/PRPs/plans
```

### Plan Template

````markdown
# Plan: [Feature Name]

## Summary
[2-3 sentence overview]

## User Story
As a [user], I want [capability], so that [benefit].

## Problem → Solution
[Current state] → [Desired state]

## Metadata
- **Complexity**: [Small | Medium | Large | XL]
- **Source PRD**: [path or "N/A"]
- **PRD Phase**: [phase name or "N/A"]
- **Estimated Files**: [count]

---

## UX Design

### Before
[ASCII diagram or "N/A — internal change"]

### After
[ASCII diagram or "N/A — internal change"]

### Interaction Changes
| Touchpoint | Before | After | Notes |
|---|---|---|---|

---

## Mandatory Reading

Files that MUST be read before implementing:

| Priority | File | Lines | Why |
|---|---|---|---|
| P0 (critical) | `path/to/file` | 1-50 | Core pattern to follow |
| P1 (important) | `path/to/file` | 10-30 | Related types |
| P2 (reference) | `path/to/file` | all | Similar implementation |

## External Documentation

| Topic | Source | Key Takeaway |
|---|---|---|
| ... | ... | ... |

---

## Patterns to Mirror

Code patterns discovered in the codebase. Follow these exactly.

### NAMING_CONVENTION
// SOURCE: [file:lines]
[actual code snippet showing the naming pattern]

### ERROR_HANDLING
// SOURCE: [file:lines]
[actual code snippet showing error handling]

### LOGGING_PATTERN
// SOURCE: [file:lines]
[actual code snippet showing logging]

### REPOSITORY_PATTERN
// SOURCE: [file:lines]
[actual code snippet showing data access]

### SERVICE_PATTERN
// SOURCE: [file:lines]
[actual code snippet showing service layer]

### TEST_STRUCTURE
// SOURCE: [file:lines]
[actual code snippet showing test setup]

---

## Files to Change

| File | Action | Justification |
|---|---|---|
| `path/to/file.ts` | CREATE | New service for feature |
| `path/to/existing.ts` | UPDATE | Add new method |

## NOT Building

- [Explicit item 1 that is out of scope]
- [Explicit item 2 that is out of scope]

---

## Step-by-Step Tasks

### Task 1: [Name]
- **ACTION**: [What to do]
- **IMPLEMENT**: [Specific code/logic to write]
- **MIRROR**: [Pattern from Patterns to Mirror section to follow]
- **IMPORTS**: [Required imports]
- **GOTCHA**: [Known pitfall to avoid]
- **VALIDATE**: [How to verify this task is correct]

### Task 2: [Name]
- **ACTION**: ...
- **IMPLEMENT**: ...
- **MIRROR**: ...
- **IMPORTS**: ...
- **GOTCHA**: ...
- **VALIDATE**: ...

[Continue for all tasks...]

---

## Testing Strategy

### Unit Tests

| Test | Input | Expected Output | Edge Case? |
|---|---|---|---|
| ... | ... | ... | ... |

### Edge Cases Checklist
- [ ] Empty input
- [ ] Maximum size input
- [ ] Invalid types
- [ ] Concurrent access
- [ ] Network failure (if applicable)
- [ ] Permission denied

---

## Validation Commands

### Static Analysis
```bash
# Run type checker
[project-specific type check command]
```
EXPECT: Zero type errors

### Unit Tests
```bash
# Run tests for affected area
[project-specific test command]
```
EXPECT: All tests pass

### Full Test Suite
```bash
# Run complete test suite
[project-specific full test command]
```
EXPECT: No regressions

### Database Validation (if applicable)
```bash
# Verify schema/migrations
[project-specific db command]
```
EXPECT: Schema up to date

### Browser Validation (if applicable)
```bash
# Start dev server and verify
[project-specific dev server command]
```
EXPECT: Feature works as designed

### Manual Validation
- [ ] [Step-by-step manual verification checklist]

---

## Acceptance Criteria
- [ ] All tasks completed
- [ ] All validation commands pass
- [ ] Tests written and passing
- [ ] No type errors
- [ ] No lint errors
- [ ] Matches UX design (if applicable)

## Completion Checklist
- [ ] Code follows discovered patterns
- [ ] Error handling matches codebase style
- [ ] Logging follows codebase conventions
- [ ] Tests follow test patterns
- [ ] No hardcoded values
- [ ] Documentation updated (if needed)
- [ ] No unnecessary scope additions
- [ ] Self-contained — no questions needed during implementation

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| ... | ... | ... | ... |

## Notes
[Any additional context, decisions, or observations]
```

---

## Output

### Save the Plan

将生成的计划写入：
```
.claude/PRPs/plans/{kebab-case-feature-name}.plan.md
```

### Update PRD (if input was a PRD)

如果此计划是从 PRD 阶段生成的：
1. 将阶段状态从 `pending` 更新为 `in-progress`
2. 将计划文件路径作为引用添加到阶段中

### Report to User

```
## Plan Created

- **File**: .claude/PRPs/plans/{kebab-case-feature-name}.plan.md
- **Source PRD**: [path or "N/A"]
- **Phase**: [phase name or "standalone"]
- **Complexity**: [level]
- **Scope**: [N files, M tasks]
- **Key Patterns**: [top 3 discovered patterns]
- **External Research**: [topics researched or "none needed"]
- **Risks**: [top risk or "none identified"]
- **Confidence Score**: [1-10] — likelihood of single-pass implementation

> Next step: Run `/prp-implement .claude/PRPs/plans/{name}.plan.md` to execute this plan.
```

---

## Verification

在最终确定之前，根据以下清单验证计划：

### Context Completeness
- [ ] 所有相关文件已发现并记录
- [ ] 命名约定已捕获并附带示例
- [ ] 错误处理模式已记录
- [ ] 测试模式已识别
- [ ] 依赖已列出

### Implementation Readiness
- [ ] 每个任务都有 ACTION、IMPLEMENT、MIRROR 和 VALIDATE
- [ ] 没有任务需要额外的代码库搜索
- [ ] 已指定导入路径
- [ ] 在适用情况下记录了 GOTCHA

### Pattern Faithfulness
- [ ] 代码片段是实际的代码库示例（非编造）
- [ ] SOURCE 引用指向真实的文件和行号
- [ ] 模式涵盖命名、错误、日志记录、数据访问和测试
- [ ] 新代码将与现有代码无法区分

### Validation Coverage
- [ ] 已指定静态分析命令
- [ ] 已指定测试命令
- [ ] 已包含构建验证

### UX Clarity
- [ ] 前后状态已记录（或标记为 N/A）
- [ ] 已列出交互变更
- [ ] 已识别 UX 的边界情况

### No Prior Knowledge Test
对此代码库不熟悉的开发者应该能够仅使用此计划实现功能，而无需搜索代码库或提问。如果不是，添加缺失的上下文。

---

## Next Steps

- 运行 `/prp-implement <plan-path>` 执行此计划
- 运行 `/plan` 进行快速对话式规划，无需产物
- 如果范围不明确，运行 `/prp-prd` 先创建 PRD
````
