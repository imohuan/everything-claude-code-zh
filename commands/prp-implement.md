---
description: 执行实现计划，带有严格的验证循环
argument-hint: <path/to/plan.md>
---

> 改编自 Wirasm 的 PRPs-agentic-eng。PRP 工作流系列的一部分。

# PRP Implement

逐步执行计划文件，带有持续验证。每次变更都立即验证——永远不要累积损坏的状态。

**核心理念**：验证循环尽早捕获错误。每次变更后运行检查。立即修复问题。

**黄金法则**：如果验证失败，在继续之前修复它。永远不要累积损坏的状态。

---

## Phase 0 — DETECT

### Package Manager Detection

| File Exists | Package Manager | Runner |
|---|---|---|
| `bun.lockb` | bun | `bun run` |
| `pnpm-lock.yaml` | pnpm | `pnpm run` |
| `yarn.lock` | yarn | `yarn` |
| `package-lock.json` | npm | `npm run` |
| `pyproject.toml` or `requirements.txt` | uv / pip | `uv run` or `python -m` |
| `Cargo.toml` | cargo | `cargo` |
| `go.mod` | go | `go` |

### Validation Scripts

检查 `package.json`（或等效文件）中的可用脚本：

```bash
# For Node.js projects
cat package.json | grep -A 20 '"scripts"'
```

记录可用的命令：type-check、lint、test、build。

---

## Phase 1 — LOAD

读取计划文件：

```bash
cat "$ARGUMENTS"
```

从计划中提取以下部分：
- **Summary** — 正在构建什么
- **Patterns to Mirror** — 要遵循的代码约定
- **Files to Change** — 要创建或修改的内容
- **Step-by-Step Tasks** — 实现序列
- **Validation Commands** — 如何验证正确性
- **Acceptance Criteria** — 完成的定义

如果文件不存在或不是有效的计划：
```
Error: Plan file not found or invalid.
Run /prp-plan <feature-description> to create a plan first.
```

**CHECKPOINT**：计划已加载。所有部分已识别。任务已提取。

---

## Phase 2 — PREPARE

### Git State

```bash
git branch --show-current
git status --porcelain
```

### Branch Decision

| Current State | Action |
|---|---|
| On feature branch | 使用当前分支 |
| On main, clean working tree | 创建功能分支：`git checkout -b feat/{plan-name}` |
| On main, dirty working tree | **停止** — 要求用户先 stash 或 commit |
| In a git worktree for this feature | 使用 worktree |

### Sync Remote

```bash
git pull --rebase origin $(git branch --show-current) 2>/dev/null || true
```

**CHECKPOINT**：在正确的分支上。工作树就绪。远程已同步。

---

## Phase 3 — EXECUTE

按顺序处理计划中的每个任务。

### Per-Task Loop

对于 **Step-by-Step Tasks** 中的每个任务：

1. **读取 MIRROR 引用** — 打开任务 MIRROR 字段中引用的模式文件。在写代码之前理解约定。

2. **实现** — 精确按照模式编写代码。应用 GOTCHA 警告。使用指定的 IMPORTS。

3. **立即验证** — 每次文件变更后：
   ```bash
   # 运行 type-check（根据项目调整命令）
   [type-check command from Phase 0]
   ```
   如果 type-check 失败 → 在移动到下一个文件之前修复错误。

4. **跟踪进度** — 记录：`[done] Task N: [task name] — complete`

### Handling Deviations

如果实现必须偏离计划：
- 记录**什么**变了
- 记录**为什么**变了
- 继续使用修正后的方法
- 这些偏离将在报告中捕获

**CHECKPOINT**：所有任务已执行。偏离已记录。

---

## Phase 4 — VALIDATE

运行计划中的所有验证级别。在每个级别修复问题后再继续。

### Level 1: Static Analysis

```bash
# Type checking — 要求零错误
[project type-check command]

# Linting — 在可能时自动修复
[project lint command]
[project lint-fix command]
```

如果自动修复后仍有 lint 错误，手动修复。

### Level 2: Unit Tests

为每个新函数编写测试（如计划的 Testing Strategy 中指定）。

```bash
[project test command for affected area]
```

- 每个函数至少需要一个测试
- 覆盖计划中列出的边界情况
- 如果测试失败 → 修复实现（而非测试，除非测试本身有错）

### Level 3: Build Check

```bash
[project build command]
```

构建必须成功，零错误。

### Level 4: Integration Testing (if applicable)

```bash
# Start server, run tests, stop server
[project dev server command] &
SERVER_PID=$!

# Wait for server to be ready (adjust port as needed)
SERVER_READY=0
for i in $(seq 1 30); do
  if curl -sf http://localhost:PORT/health >/dev/null 2>&1; then
    SERVER_READY=1
    break
  fi
  sleep 1
done

if [ "$SERVER_READY" -ne 1 ]; then
  kill "$SERVER_PID" 2>/dev/null || true
  echo "ERROR: Server failed to start within 30s" >&2
  exit 1
fi

[integration test command]
TEST_EXIT=$?

kill "$SERVER_PID" 2>/dev/null || true
wait "$SERVER_PID" 2>/dev/null || true

exit "$TEST_EXIT"
```

### Level 5: Edge Case Testing

通过计划的 Testing Strategy 清单中的边界情况。

**CHECKPOINT**：所有 5 个验证级别通过。零错误。

---

## Phase 5 — REPORT

### Create Implementation Report

```bash
mkdir -p .claude/PRPs/reports
```

将报告写入 `.claude/PRPs/reports/{plan-name}-report.md`：

```markdown
# Implementation Report: [Feature Name]

## Summary
[What was implemented]

## Assessment vs Reality

| Metric | Predicted (Plan) | Actual |
|---|---|---|
| Complexity | [from plan] | [actual] |
| Confidence | [from plan] | [actual] |
| Files Changed | [from plan] | [actual count] |

## Tasks Completed

| # | Task | Status | Notes |
|---|---|---|---|
| 1 | [task name] | [done] Complete | |
| 2 | [task name] | [done] Complete | Deviated — [reason] |

## Validation Results

| Level | Status | Notes |
|---|---|---|
| Static Analysis | [done] Pass | |
| Unit Tests | [done] Pass | N tests written |
| Build | [done] Pass | |
| Integration | [done] Pass | or N/A |
| Edge Cases | [done] Pass | |

## Files Changed

| File | Action | Lines |
|---|---|---|
| `path/to/file` | CREATED | +N |
| `path/to/file` | UPDATED | +N / -M |

## Deviations from Plan
[List any deviations with WHAT and WHY, or "None"]

## Issues Encountered
[List any problems and how they were resolved, or "None"]

## Tests Written

| Test File | Tests | Coverage |
|---|---|---|
| `path/to/test` | N tests | [area covered] |

## Next Steps
- [ ] Code review via `/code-review`
- [ ] Create PR via `/prp-pr`
```

### Update PRD (if applicable)

如果此实现是针对 PRD 阶段的：
1. 将阶段状态从 `in-progress` 更新为 `complete`
2. 添加报告路径作为引用

### Archive Plan

```bash
mkdir -p .claude/PRPs/plans/completed
mv "$ARGUMENTS" .claude/PRPs/plans/completed/
```

**CHECKPOINT**：报告已创建。PRD 已更新。计划已归档。

---

## Phase 6 — OUTPUT

向用户报告：

```
## Implementation Complete

- **Plan**: [plan file path] → archived to completed/
- **Branch**: [current branch name]
- **Status**: [done] All tasks complete

### Validation Summary

| Check | Status |
|---|---|
| Type Check | [done] |
| Lint | [done] |
| Tests | [done] (N written) |
| Build | [done] |
| Integration | [done] or N/A |

### Files Changed
- [N] files created, [M] files updated

### Deviations
[Summary or "None — implemented exactly as planned"]

### Artifacts
- Report: `.claude/PRPs/reports/{name}-report.md`
- Archived Plan: `.claude/PRPs/plans/completed/{name}.plan.md`

### PRD Progress (if applicable)
| Phase | Status |
|---|---|
| Phase 1 | [done] Complete |
| Phase 2 | [next] |
| ... | ... |

> Next step: Run `/prp-pr` to create a pull request, or `/code-review` to review changes first.
```

---

## Handling Failures

### Type Check Fails
1. 仔细阅读错误消息
2. 修复源文件中的类型错误
3. 重新运行 type-check
4. 仅在干净时继续

### Tests Fail
1. 识别 bug 在实现中还是在测试中
2. 修复根本原因（通常是实现）
3. 重新运行测试
4. 仅在绿色时继续

### Lint Fails
1. 先运行自动修复
2. 如果仍有错误，手动修复
3. 重新运行 lint
4. 仅在干净时继续

### Build Fails
1. 通常是类型或导入问题——检查错误消息
2. 修复有问题的文件
3. 重新运行构建
4. 仅在成功时继续

### Integration Test Fails
1. 检查服务器是否正确启动
2. 验证端点/路由是否存在
3. 检查请求格式是否匹配预期
4. 修复并重新运行

---

## Success Criteria

- **TASKS_COMPLETE**: 计划中的所有任务已执行
- **TYPES_PASS**: 零类型错误
- **LINT_PASS**: 零 lint 错误
- **TESTS_PASS**: 所有测试绿色，已编写新测试
- **BUILD_PASS**: 构建成功
- **REPORT_CREATED**: 实现报告已保存
- **PLAN_ARCHIVED**: 计划已移至 `completed/`

---

## Next Steps

- 运行 `/code-review` 在提交前审查变更
- 运行 `/prp-commit` 使用描述性消息提交
- 运行 `/prp-pr` 创建 pull request
- 如果 PRD 还有更多阶段，运行 `/prp-plan <next-phase>`
