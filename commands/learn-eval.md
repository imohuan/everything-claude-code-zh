---
description: "从会话中提取可重用的模式，在保存前自我评估质量，并确定正确的保存位置（Global vs Project）。"
---

# /learn-eval - 提取、评估，然后保存

在写入任何技能文件之前，扩展 `/learn`，增加质量闸门、保存位置决策和知识放置感知。

## What to Extract

查找：

1. **Error Resolution Patterns** — 根本原因 + 修复 + 可重用性
2. **Debugging Techniques** — 非显而易见的步骤、工具组合
3. **Workarounds** — 库的怪癖、API 限制、特定于版本的修复
4. **Project-Specific Patterns** — 约定、架构决策、集成模式

## Process

1. 审查会话以提取可提取的模式
2. 识别最有价值/可重用的洞察

3. **确定保存位置：**
   - 问："这个模式在其他项目中有用吗？"
   - **Global**（`~/.claude/skills/learned/`）：可在 2+ 个项目之间使用的通用模式（bash 兼容性、LLM API 行为、调试技术等）
   - **Project**（当前项目中的 `.claude/skills/learned/`）：项目特定知识（特定配置文件的怪癖、项目特定的架构决策等）
   - 如果不确定，选择 Global（将 Global → Project 移动比反过来更容易）

4. 使用以下格式起草技能文件：

```markdown
---
name: pattern-name
description: "Under 130 characters"
user-invocable: false
origin: auto-extracted
---

# [Descriptive Pattern Name]

**Extracted:** [Date]
**Context:** [Brief description of when this applies]

## Problem
[What problem this solves - be specific]

## Solution
[The pattern/technique/workaround - with code examples]

## When to Use
[Trigger conditions]
```

5. **Quality gate — Checklist + Holistic verdict**

   ### 5a. Required checklist（通过实际读取文件验证）

   在评估草稿之前执行**所有**以下操作：

   - [ ] 按关键词 grep `~/.claude/skills/` 和相关项目 `.claude/skills/` 文件以检查内容重叠
   - [ ] 检查 MEMORY.md（项目和全局）以查找重叠
   - [ ] 考虑追加到现有技能是否足够
   - [ ] 确认这是可重用的模式，不是一次性修复

   ### 5b. Holistic verdict

   综合 checklist 结果和草稿质量，然后选择**一个**：

   | Verdict | Meaning | Next Action |
   |---------|---------|-------------|
   | **Save** | 独特、具体、范围明确 | 进入步骤 6 |
   | **Improve then Save** | 有价值但需要改进 | 列出改进 → 修改 → 重新评估（一次） |
   | **Absorb into [X]** | 应追加到现有技能 | 显示目标技能和添加内容 → 步骤 6 |
   | **Drop** | 平凡、冗余或过于抽象 | 解释推理并停止 |

**Guideline dimensions**（影响裁决，不评分）：

- **Specificity & Actionability**：包含可立即使用的代码示例或命令
- **Scope Fit**：名称、触发条件和内容对齐并专注于单个模式
- **Uniqueness**：提供现有技能未涵盖的价值（由 checklist 结果告知）
- **Reusability**：未来会话中存在现实的触发场景

6. **Verdict-specific confirmation flow**

- **Improve then Save**：呈现所需的改进 + 修改后的草稿 + 一次重新评估后的更新 checklist/verdict；如果修改后的裁决是 **Save**，在用户确认后保存，否则遵循新的裁决
- **Save**：呈现保存路径 + checklist 结果 + 1 行裁决理由 + 完整草稿 → 在用户确认后保存
- **Absorb into [X]**：呈现目标路径 + 添加内容（diff 格式）+ checklist 结果 + 裁决理由 → 在用户确认后追加
- **Drop**：仅显示 checklist 结果 + 推理（不需要确认）

7. 保存到确定的位置 / 吸收到确定的位置

## Output Format for Step 5

```
### Checklist
- [x] skills/ grep: no overlap (or: overlap found → details)
- [x] MEMORY.md: no overlap (or: overlap found → details)
- [x] Existing skill append: new file appropriate (or: should append to [X])
- [x] Reusability: confirmed (or: one-off → Drop)

### Verdict: Save / Improve then Save / Absorb into [X] / Drop

**Rationale:** (1-2 sentences explaining the verdict)
```

## Design Rationale

此版本替换了之前的 5 维度数字评分量表（Specificity、Actionability、Scope Fit、Non-redundancy、Coverage 评分 1-5），改为基于 checklist 的整体裁决系统。现代前沿模型（Opus 4.6+）具有强大的上下文判断力 — 将丰富的定性信号强制转换为数字评分会丢失细微差别，并可能产生误导性的总分。整体方法让模型自然地权衡所有因素，产生更准确的保存/丢弃决策，同时显式的 checklist 确保不会跳过关键检查。

## Notes

- 不要提取平凡的修复（拼写错误、简单的语法错误）
- 不要提取一次性问题（特定的 API 中断等）
- 专注于将在未来会话中节省时间的模式
- 保持技能专注 — 每个技能一个模式
- 当裁决是 Absorb 时，追加到现有技能而不是创建新文件
