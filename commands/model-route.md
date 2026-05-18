---
description: 根据复杂度、风险和预算为当前任务推荐最佳模型层级。
---

# Model Route Command

根据复杂度和预算为当前任务推荐最佳模型层级。

## Usage

`/model-route [task-description] [--budget low|med|high]`

## Routing Heuristic

- `haiku`：确定性的、低风险的机械性更改
- `sonnet`：实施和重构的默认选择
- `opus`：架构、深度审查、模糊需求

## Required Output

- 推荐的模型
- 置信度级别
- 为什么此模型适合
- 如果首次尝试失败的回退模型

## Arguments

$ARGUMENTS:
- `[task-description]` 可选的自由文本
- `--budget low|med|high` 可选
