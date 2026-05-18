---
description: 代码审查 — 本地未提交的更改或 GitHub PR（传递 PR 编号/URL 进入 PR 模式）
argument-hint: [pr-number | pr-url | 留空进行本地审查]
---

# 代码审查

> PR 审查模式改编自 PRPs-agentic-eng by Wirasm。PRP 工作流系列的一部分。

**输入**：$ARGUMENTS

---

## 模式选择

如果 `$ARGUMENTS` 包含 PR 编号、PR URL 或 `--pr`：
→ 跳转到下方的 **PR 审查模式**。

否则：
→ 使用 **本地审查模式**。

---

## 本地审查模式

对未提交更改进行全面的安全和质量审查。

### 阶段 1 — GATHER

```bash
git diff --name-only HEAD
```

如果没有更改的文件，停止："Nothing to review."

### 阶段 2 — REVIEW

完整读取每个更改的文件。检查：

**安全问题（CRITICAL）：**
- 硬编码的凭据、API keys、tokens
- SQL injection 漏洞
- XSS 漏洞
- 缺少输入验证
- 不安全的依赖
- 路径遍历风险

**代码质量（HIGH）：**
- 函数 > 50 行
- 文件 > 800 行
- 嵌套深度 > 4 层
- 缺少错误处理
- console.log 语句
- TODO/FIXME 注释
- 公共 API 缺少 JSDoc

**最佳实践（MEDIUM）：**
- 突变模式（应使用不可变方式）
- 代码/注释中的 emoji 使用
- 新代码缺少测试
- 可访问性问题（a11y）

### 阶段 3 — REPORT

生成报告，包含：
- 严重程度：CRITICAL、HIGH、MEDIUM、LOW
- 文件位置和行号
- 问题描述
- 建议的修复

如果发现 CRITICAL 或 HIGH 问题，阻止 commit。
永远不要批准存在安全漏洞的代码。

---

## PR 审查模式

全面的 GitHub PR 审查 — 获取 diff、读取完整文件、运行验证、发布审查。

### 阶段 1 — FETCH

解析输入以确定 PR：

| 输入 | 操作 |
|---|---|
| 编号（如 `42`） | 用作 PR 编号 |
| URL（`github.com/.../pull/42`） | 提取 PR 编号 |
| 分支名称 | 通过 `gh pr list --head <branch>` 查找 PR |

```bash
gh pr view <NUMBER> --json number,title,body,author,baseRefName,headRefName,changedFiles,additions,deletions
gh pr diff <NUMBER>
```

如果找不到 PR，报错停止。存储 PR 元数据供后续阶段使用。

### 阶段 2 — CONTEXT

构建审查上下文：

1. **项目规则** — 读取 `CLAUDE.md`、`.claude/docs/` 和任何 contributing guidelines
2. **规划产物** — 检查 `.claude/prds/`、`.claude/plans/`、`.claude/reviews/` 和旧版 `.claude/PRPs/{prds,plans,reports,reviews}/` 获取与此 PR 相关的上下文
3. **PR 意图** — 解析 PR 描述中的目标、关联 issue、测试计划
4. **更改的文件** — 列出所有修改的文件并按类型分类（source、test、config、docs）

### 阶段 3 — REVIEW

**完整**读取每个更改的文件（不仅仅是 diff hunks — 你需要周围的上下文）。

对于 PR 审查，在 PR head revision 获取完整文件内容：
```bash
gh pr diff <NUMBER> --name-only | while IFS= read -r file; do
  gh api "repos/{owner}/{repo}/contents/$file?ref=<head-branch>" --jq '.content' | base64 -d
done
```

在 7 个类别中应用审查清单：

| 类别 | 检查内容 |
|---|---|
| **Correctness** | 逻辑错误、off-by-ones、null 处理、边界情况、race conditions |
| **Type Safety** | 类型不匹配、不安全的 cast、`any` 使用、缺少 generics |
| **Pattern Compliance** | 符合项目约定（命名、文件结构、错误处理、imports） |
| **Security** | Injection、auth 缺失、secret 暴露、SSRF、路径遍历、XSS |
| **Performance** | N+1 查询、缺少索引、无界循环、内存泄漏、大 payload |
| **Completeness** | 缺少测试、缺少错误处理、不完整的 migrations、缺少文档 |
| **Maintainability** | 死代码、magic numbers、深层嵌套、命名不清晰、缺少类型 |

为每个发现分配严重程度：

| 严重程度 | 含义 | 操作 |
|---|---|---|
| **CRITICAL** | 安全漏洞或数据丢失风险 | 合并前必须修复 |
| **HIGH** | 可能导致问题的 bug 或逻辑错误 | 合并前应该修复 |
| **MEDIUM** | 代码质量问题或缺少最佳实践 | 建议修复 |
| **LOW** | 风格问题或次要建议 | 可选 |

### 阶段 4 — VALIDATE

运行可用的验证命令：

从配置文件（`package.json`、`Cargo.toml`、`go.mod`、`pyproject.toml` 等）检测项目类型，然后运行相应的命令：

**Node.js / TypeScript**（有 `package.json`）：
```bash
npm run typecheck 2>/dev/null || npx tsc --noEmit 2>/dev/null  # Type check
npm run lint                                                    # Lint
npm test                                                        # Tests
npm run build                                                   # Build
```

**Rust**（有 `Cargo.toml`）：
```bash
cargo clippy -- -D warnings  # Lint
cargo test                   # Tests
cargo build                  # Build
```

**Go**（有 `go.mod`）：
```bash
go vet ./...    # Lint
go test ./...   # Tests
go build ./...  # Build
```

**Python**（有 `pyproject.toml` / `setup.py`）：
```bash
pytest  # Tests
```

仅运行适用于检测到的项目类型的命令。记录每个的通过/失败。

### 阶段 5 — DECIDE

根据发现形成建议：

| 条件 | 决定 |
|---|---|
| 零 CRITICAL/HIGH 问题，验证通过 | **APPROVE** |
| 只有 MEDIUM/LOW 问题，验证通过 | **APPROVE** 附带评论 |
| 任何 HIGH 问题或验证失败 | **REQUEST CHANGES** |
| 任何 CRITICAL 问题 | **BLOCK** — 合并前必须修复 |

特殊情况：
- Draft PR → 始终使用 **COMMENT**（不 approve/block）
- 仅 docs/config 更改 → 轻量审查，专注于正确性
- 显式 `--approve` 或 `--request-changes` 标志 → 覆盖决定（但仍报告所有发现）

### 阶段 6 — REPORT

在 `.claude/reviews/pr-<NUMBER>-review.md` 创建审查产物，除非仓库已对此工作流使用旧版 `.claude/PRPs/reviews/`：

```markdown
# PR Review: #<NUMBER> — <TITLE>

**Reviewed**: <date>
**Author**: <author>
**Branch**: <head> → <base>
**Decision**: APPROVE | REQUEST CHANGES | BLOCK

## Summary
<1-2 sentence overall assessment>

## Findings

### CRITICAL
<findings or "None">

### HIGH
<findings or "None">

### MEDIUM
<findings or "None">

### LOW
<findings or "None">

## Validation Results

| Check | Result |
|---|---|
| Type check | Pass / Fail / Skipped |
| Lint | Pass / Fail / Skipped |
| Tests | Pass / Fail / Skipped |
| Build | Pass / Fail / Skipped |

## Files Reviewed
<list of files with change type: Added/Modified/Deleted>
```

### 阶段 7 — PUBLISH

将审查发布到 GitHub：

```bash
# 如果 APPROVE
gh pr review <NUMBER> --approve --body "<summary of review>"

# 如果 REQUEST CHANGES
gh pr review <NUMBER> --request-changes --body "<summary with required fixes>"

# 如果仅 COMMENT（draft PR 或信息性）
gh pr review <NUMBER> --comment --body "<summary>"
```

对于特定行的内联评论，使用 GitHub review comments API：
```bash
gh api "repos/{owner}/{repo}/pulls/<NUMBER>/comments" \
  -f body="<comment>" \
  -f path="<file>" \
  -F line=<line-number> \
  -f side="RIGHT" \
  -f commit_id="$(gh pr view <NUMBER> --json headRefOid --jq .headRefOid)"
```

或者，一次性发布包含多个内联评论的审查：
```bash
gh api "repos/{owner}/{repo}/pulls/<NUMBER>/reviews" \
  -f event="COMMENT" \
  -f body="<overall summary>" \
  --input comments.json  # [{"path": "file", "line": N, "body": "comment"}, ...]
```

### 阶段 8 — OUTPUT

向用户报告：

```
PR #<NUMBER>: <TITLE>
Decision: <APPROVE|REQUEST_CHANGES|BLOCK>

Issues: <critical_count> critical, <high_count> high, <medium_count> medium, <low_count> low
Validation: <pass_count>/<total_count> checks passed

Artifacts:
  Review: .claude/reviews/pr-<NUMBER>-review.md
  GitHub: <PR URL>

Next steps:
  - <contextual suggestions based on decision>
```

---

## 边界情况

- **没有 `gh` CLI**：回退到仅本地审查（读取 diff，跳过 GitHub 发布）。警告用户。
- **分支分叉**：建议 `git fetch origin && git rebase origin/<base>` 在审查之前。
- **大型 PR（>50 个文件）**：警告审查范围。首先关注 source 更改，然后是 tests，最后是 config/docs。
