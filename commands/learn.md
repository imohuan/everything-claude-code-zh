---
description: 从当前会话中提取可重用的模式，并将它们保存为候选技能或指南。
---

# /learn - 提取可重用的模式

分析当前会话并提取任何值得保存为技能的模式。

## Trigger

在会话中的任何时刻，当你解决了一个非平凡的问题时运行 `/learn`。

## What to Extract

查找：

1. **Error Resolution Patterns**
   - 发生了什么错误？
   - 根本原因是什么？
   - 什么修复了它？
   - 这对于类似错误是否可重用？

2. **Debugging Techniques**
   - 非显而易见的调试步骤
   - 有效的工具组合
   - 诊断模式

3. **Workarounds**
   - 库的怪癖
   - API 限制
   - 特定于版本的修复

4. **Project-Specific Patterns**
   - 发现的代码库约定
   - 做出的架构决策
   - 集成模式

## Output Format

在 `~/.claude/skills/learned/[pattern-name].md` 创建技能文件：

```markdown
# [Descriptive Pattern Name]

**Extracted:** [Date]
**Context:** [Brief description of when this applies]

## Problem
[What problem this solves - be specific]

## Solution
[The pattern/technique/workaround]

## Example
[Code example if applicable]

## When to Use
[Trigger conditions - what should activate this skill]
```

## Process

1. 审查会话以提取可提取的模式
2. 识别最有价值/可重用的洞察
3. 起草技能文件
4. 在保存之前请求用户确认
5. 保存到 `~/.claude/skills/learned/`

## Notes

- 不要提取平凡的修复（拼写错误、简单的语法错误）
- 不要提取一次性问题（特定的 API 中断等）
- 专注于将在未来会话中节省时间的模式
- 保持技能专注 — 每个技能一个模式
