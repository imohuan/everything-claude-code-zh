---
description: "从当前分支创建带有未推送提交的 GitHub PR — 发现模板、分析更改、推送"
argument-hint: "[base-branch] (默认: main)"
---

# Create Pull Request

**Input**: `$ARGUMENTS` — 可选，可能包含 base 分支名称和/或标志（例如 `--draft`）。

**Parse `$ARGUMENTS`**:
- 提取任何已识别的标志（`--draft`）
- 将剩余的非标志文本视为 base 分支名称
- 如果未指定，则默认 base 分支为 `main`

---

## Phase 1 — VALIDATE

检查前置条件：

```bash
git branch --show-current
git status --short
git log origin/<base>..HEAD --oneline
```

| Check | Condition | Action if Failed |
|---|---|---|
| 不在 base 分支上 | 当前分支 ≠ base | 停止："请先切换到功能分支。" |
| 工作目录干净 | 没有未提交的更改 | 警告："你有未提交的更改。请先提交或暂存。" |
| 有超前的提交 | `git log origin/<base>..HEAD` 不为空 | 停止："没有领先于 `<base>` 的提交。没有可 PR 的内容。" |
| 没有现有 PR | `gh pr list --head <branch> --json number` 为空 | 停止："PR 已存在：#<number>。使用 `gh pr view <number> --web` 打开它。" |

如果所有检查通过，继续。

---

## Phase 2 — DISCOVER

### PR Template

按顺序搜索 PR 模板：

1. `.github/PULL_REQUEST_TEMPLATE/` 目录 — 如果存在，列出文件并让用户选择（或使用 `default.md`）
2. `.github/PULL_REQUEST_TEMPLATE.md`
3. `.github/pull_request_template.md`
4. `docs/pull_request_template.md`

如果找到，读取它并使用其结构作为 PR body。

### Commit Analysis

```bash
git log origin/<base>..HEAD --format="%h %s" --reverse
```

分析提交以确定：
- **PR title**: 使用 conventional commit 格式，带有类型前缀 — `feat: ...`、`fix: ...` 等
  - 如果有多种类型，使用主导类型
  - 如果是单个提交，按原样使用其消息
- **Change summary**: 按类型/区域分组提交

### File Analysis

```bash
git diff origin/<base>..HEAD --stat
git diff origin/<base>..HEAD --name-only
```

分类更改的文件：source、tests、docs、config、migrations。

### Planning Artifacts

检查由 `/plan-prd`、`/plan` 或旧版 PRP 工作流生成的相关工件：
- `.claude/prds/` — 此 PR 实现的 PRD 里程碑
- `.claude/plans/` — 此 PR 执行的计划
- `.claude/PRPs/prds/` — 旧版 PRP PRD
- `.claude/PRPs/plans/` — 旧版 PRP 实现计划
- `.claude/PRPs/reports/` — 旧版 PRP 实现报告

如果存在，在 PR body 中引用这些。

---

## Phase 3 — PUSH

```bash
git push -u origin HEAD
```

如果推送因分歧而失败：
```bash
git fetch origin
git rebase origin/<base>
git push -u origin HEAD
```

如果 rebase 发生冲突，停止并通知用户。

---

## Phase 4 — CREATE

### With Template

如果在 Phase 2 中找到了 PR 模板，使用提交和文件分析填写每个部分。保留所有模板部分 — 将不适用的部分保留为 "N/A"，而不是删除它们。

### Without Template

使用此默认格式：

```markdown
## Summary

<1-2 句话描述此 PR 做什么以及为什么>

## Changes

<按区域分组的更改列表>

## Files Changed

<更改的文件表格或列表，带有更改类型：Added/Modified/Deleted>

## Testing

<描述如何测试更改，或 "Needs testing">

## Related Issues

<链接的问题，带有 Closes/Fixes/Relates to #N，或 "None">
```

### Create the PR

```bash
gh pr create \
  --title "<PR title>" \
  --base <base-branch> \
  --body "<PR body>"
  # 如果从 $ARGUMENTS 解析到 --draft 标志，则添加 --draft
```

---

## Phase 5 — VERIFY

```bash
gh pr view --json number,url,title,state,baseRefName,headRefName,additions,deletions,changedFiles
gh pr checks --json name,status,conclusion 2>/dev/null || true
```

---

## Phase 6 — OUTPUT

向用户报告：

```
PR #<number>: <title>
URL: <url>
Branch: <head> → <base>
Changes: +<additions> -<deletions> across <changedFiles> files

CI Checks: <状态摘要或 "pending" 或 "none configured">

Artifacts referenced:
  - <PR body 中链接的任何 PRD/plan>

Next steps:
  - gh pr view <number> --web   → 在浏览器中打开
  - /code-review <number>       → 审查 PR
  - gh pr merge <number>        → 准备好后合并
```

---

## Edge Cases

- **没有 `gh` CLI**: 停止并显示："需要 GitHub CLI (`gh`)。安装：<https://cli.github.com/>"
- **未认证**: 停止并显示："请先运行 `gh auth login`。"
- **需要 force push**: 如果远程有分歧且已执行 rebase，使用 `git push --force-with-lease`（永远不要使用 `--force`）。
- **多个 PR 模板**: 如果 `.github/PULL_REQUEST_TEMPLATE/` 有多个文件，列出它们并要求用户选择。
- **大型 PR（>20 个文件）**: 警告 PR 大小。如果更改在逻辑上可分离，建议拆分。
