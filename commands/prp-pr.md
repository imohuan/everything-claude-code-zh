---
description: "从当前分支创建 GitHub PR，包含未推送的提交——发现模板、分析变更、推送"
argument-hint: "[base-branch] (default: main)"
---

# Create Pull Request

> 改编自 Wirasm 的 PRPs-agentic-eng。PRP 工作流系列的一部分。

**Input**: `$ARGUMENTS` — 可选，可能包含 base 分支名称和/或标志（例如 `--draft`）。

**解析 `$ARGUMENTS`**：
- 提取任何可识别的标志（`--draft`）
- 将剩余的非标志文本视为 base 分支名称
- 如果未指定，默认 base 分支为 `main`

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
| Not on base branch | Current branch ≠ base | 停止："Switch to a feature branch first." |
| Clean working directory | No uncommitted changes | 警告："You have uncommitted changes. Commit or stash first. Use `/prp-commit` to commit." |
| Has commits ahead | `git log origin/<base>..HEAD` not empty | 停止："No commits ahead of `<base>`. Nothing to PR." |
| No existing PR | `gh pr list --head <branch> --json number` is empty | 停止："PR already exists: #<number>. Use `gh pr view <number> --web` to open it." |

如果所有检查通过，继续。

---

## Phase 2 — DISCOVER

### PR Template

按顺序搜索 PR 模板：

1. `.github/PULL_REQUEST_TEMPLATE/` 目录——如果存在，列出文件让用户选择（或使用 `default.md`）
2. `.github/PULL_REQUEST_TEMPLATE.md`
3. `.github/pull_request_template.md`
4. `docs/pull_request_template.md`

如果找到，读取它并使用其结构作为 PR 正文。

### Commit Analysis

```bash
git log origin/<base>..HEAD --format="%h %s" --reverse
```

分析提交以确定：
- **PR title**：使用 conventional commit 格式，带类型前缀——`feat: ...`、`fix: ...` 等
  - 如果有多种类型，使用主导类型
  - 如果是单次提交，按原样使用其消息
- **Change summary**：按类型/区域对提交分组

### File Analysis

```bash
git diff origin/<base>..HEAD --stat
git diff origin/<base>..HEAD --name-only
```

对变更文件分类：source、tests、docs、config、migrations。

### PRP Artifacts

检查相关的 PRP 产物：
- `.claude/PRPs/reports/` — 实现报告
- `.claude/PRPs/plans/` — 已执行的计划
- `.claude/PRPs/prds/` — 相关的 PRD

如果存在，在 PR 正文中引用它们。

---

## Phase 3 — PUSH

```bash
git push -u origin HEAD
```

如果推送因分歧失败：
```bash
git fetch origin
git rebase origin/<base>
git push -u origin HEAD
```

如果 rebase 发生冲突，停止并通知用户。

---

## Phase 4 — CREATE

### With Template

如果在 Phase 2 中找到了 PR 模板，使用提交和文件分析填写每个部分。保留所有模板部分——如果不适用，将部分保留为 "N/A" 而非删除它们。

### Without Template

使用以下默认格式：

```markdown
## Summary

<1-2 sentence description of what this PR does and why>

## Changes

<bulleted list of changes grouped by area>

## Files Changed

<table or list of changed files with change type: Added/Modified/Deleted>

## Testing

<description of how changes were tested, or "Needs testing">

## Related Issues

<linked issues with Closes/Fixes/Relates to #N, or "None">
```

### Create the PR

```bash
gh pr create \
  --title "<PR title>" \
  --base <base-branch> \
  --body "<PR body>"
  # 如果从 $ARGUMENTS 中解析到 --draft 标志则添加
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

CI Checks: <status summary or "pending" or "none configured">

Artifacts referenced:
  - <any PRP reports/plans linked in PR body>

Next steps:
  - gh pr view <number> --web   → open in browser
  - /code-review <number>       → review the PR
  - gh pr merge <number>        → merge when ready
```

---

## Edge Cases

- **No `gh` CLI**：停止并显示："GitHub CLI (`gh`) is required. Install: <https://cli.github.com/>"
- **Not authenticated**：停止并显示："Run `gh auth login` first."
- **Force push needed**：如果远程有分歧且已 rebase，使用 `git push --force-with-lease`（永远不要 `--force`）。
- **Multiple PR templates**：如果 `.github/PULL_REQUEST_TEMPLATE/` 有多个文件，列出它们并要求用户选择。
- **Large PR (>20 files)**：警告 PR 大小。如果变更在逻辑上可分离，建议拆分。
