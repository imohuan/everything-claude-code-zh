---
description: 启动带有安全默认值和明确停止条件的托管自主循环模式。
---

# Loop Start Command

启动带有安全默认值的托管自主循环模式。

## Usage

`/loop-start [pattern] [--mode safe|fast]`

- `pattern`: `sequential`、`continuous-pr`、`rfc-dag`、`infinite`
- `--mode`:
  - `safe`（默认）：严格的质量闸门和检查点
  - `fast`：减少闸门以提高速度

## Flow

1. 确认仓库状态和分支策略。
2. 选择循环模式和模型层级策略。
3. 为所选模式启用所需的 hooks/profile。
4. 创建循环计划并在 `.claude/plans/` 下写入 runbook。
5. 打印启动和监控循环的命令。

## Required Safety Checks

- 在第一次循环迭代之前验证测试通过。
- 确保 `ECC_HOOK_PROFILE` 未在全局范围内禁用。
- 确保循环有明确的停止条件。

## Arguments

$ARGUMENTS:
- `<pattern>` 可选（`sequential|continuous-pr|rfc-dag|infinite`）
- `--mode safe|fast` 可选
