---
description: 使用 specialized agents 进行全面的 PR 审查
---

对 pull request 运行全面的多视角审查。

## Usage

`/review-pr [PR-number-or-URL] [--focus=comments|tests|errors|types|code|simplify]`

如果未指定 PR，则审查当前分支的 PR。如果未指定 focus，则运行完整的审查堆栈。

## Steps

1. 识别 PR：
   - 使用 `gh pr view` 获取 PR 详情、变更文件和 diff
2. 查找项目指南：
   - 查找 `CLAUDE.md`、lint 配置、TypeScript 配置、仓库约定
3. 运行 specialized review agents：
   - `code-reviewer`
   - `comment-analyzer`
   - `pr-test-analyzer`
   - `silent-failure-hunter`
   - `type-design-analyzer`
   - `code-simplifier`
4. 聚合结果：
   - 去重重叠发现
   - 按严重性排序
5. 报告按严重性分组的发现

## Confidence Rule

仅报告置信度 >= 80 的问题：

- Critical：bug、安全、数据丢失
- Important：缺少测试、质量问题、风格违规
- Advisory：仅在明确要求时才提供建议
