---
description: "使用自然语言文件目标快速提交——用通俗英语描述要提交的内容"
argument-hint: "[target description] (blank = all changes)"
---

# Smart Commit

> 改编自 Wirasm 的 PRPs-agentic-eng。PRP 工作流系列的一部分。

**Input**: $ARGUMENTS

---

## Phase 1 — ASSESS

```bash
git status --short
```

如果输出为空 → 停止："Nothing to commit."

向用户显示变更摘要（已添加、已修改、已删除、未跟踪）。

---

## Phase 2 — INTERPRET & STAGE

解释 `$ARGUMENTS` 以确定要暂存的内容：

| Input | Interpretation | Git Command |
|---|---|---|
| *(blank / empty)* | 暂存所有内容 | `git add -A` |
| `staged` | 使用已暂存的内容 | *(no git add)* |
| `*.ts` or `*.py` etc. | 暂存匹配的 glob | `git add '*.ts'` |
| `except tests` | 暂存所有，然后取消暂存测试 | `git add -A && git reset -- '**/*.test.*' '**/*.spec.*' '**/test_*' 2>/dev/null \|\| true` |
| `only new files` | 仅暂存未跟踪文件 | `git ls-files --others --exclude-standard \| grep . && git ls-files --others --exclude-standard \| xargs git add` |
| `the auth changes` | 从 status/diff 解释——查找与 auth 相关的文件 | `git add <matched files>` |
| Specific filenames | 暂存这些文件 | `git add <files>` |

对于自然语言输入（如 "the auth changes"），交叉引用 `git status` 输出和 `git diff` 以识别相关文件。向用户显示你正在暂存哪些文件以及原因。

```bash
git add <determined files>
```

暂存后，验证：
```bash
git diff --cached --stat
```

如果没有暂存任何内容，停止："No files matched your description."

---

## Phase 3 — COMMIT

以祈使语气编写单行提交消息：

```
{type}: {description}
```

Types:
- `feat` — 新功能或能力
- `fix` — Bug 修复
- `refactor` — 代码重构，不改变行为
- `docs` — 文档变更
- `test` — 添加或更新测试
- `chore` — 构建、配置、依赖
- `perf` — 性能改进
- `ci` — CI/CD 变更

Rules:
- 祈使语气（"add feature" 而非 "added feature"）
- 类型前缀后小写
- 末尾无句号
- 不超过 72 个字符
- 描述**什么**变了，而非**如何**变的

```bash
git commit -m "{type}: {description}"
```

---

## Phase 4 — OUTPUT

向用户报告：

```
Committed: {hash_short}
Message:   {type}: {description}
Files:     {count} file(s) changed

Next steps:
  - git push           → push to remote
  - /prp-pr            → create a pull request
  - /code-review       → review before pushing
```

---

## Examples

| You say | What happens |
|---|---|
| `/prp-commit` | 暂存所有，自动生成消息 |
| `/prp-commit staged` | 仅提交已暂存的内容 |
| `/prp-commit *.ts` | 暂存所有 TypeScript 文件，提交 |
| `/prp-commit except tests` | 暂存除测试文件外的所有内容 |
| `/prp-commit the database migration` | 从 status 中查找 DB 迁移文件，暂存它们 |
| `/prp-commit only new files` | 仅暂存未跟踪文件 |
