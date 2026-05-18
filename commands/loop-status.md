---
description: 检查活跃循环状态、进度、失败信号和建议的干预措施。
---

# Loop Status Command

检查活跃循环状态、进度和失败信号。

此 slash command 仅在当前会话将其出队后才能运行。如果你需要检查卡住或兄弟会话，请从另一个终端运行打包的 CLI：

```bash
npx --package ecc-universal ecc loop-status --json
```

CLI 扫描 `~/.claude/projects/**` 下的本地 Claude transcript JSONL 文件，并报告过时的 `ScheduleWakeup` 调用或没有匹配 `tool_result` 的 `Bash` tool 调用。

## Usage

`/loop-status [--watch]`

## What to Report

- 活跃循环模式
- 当前阶段和最后一个成功的检查点
- 失败的检查（如果有）
- 估算的时间/成本偏差
- 建议的干预（continue/pause/stop）

## Cross-Session CLI

- `ecc loop-status --json` 为最近的本地 Claude transcript 发出机器可读的状态。
- `ecc loop-status --home <dir>` 在检查另一个本地配置文件或挂载的工作区时扫描不同的主目录。
- `ecc loop-status --transcript <session.jsonl>` 直接检查一个 transcript。
- `ecc loop-status --bash-timeout-seconds 1800` 调整过时的 Bash 阈值。
- `ecc loop-status --exit-code` 在发现过时循环或 tool 信号时退出 `2`，或在无法扫描 transcript 时退出 `1`。
- `--exit-code` 与 `--watch` 一起使用时需要 `--watch-count`，以便 watchdog 脚本不会永远等待进程退出。
- `ecc loop-status --watch` 刷新状态直到被中断。
- `ecc loop-status --watch --watch-count 3 --exit-code` 刷新有限次数，然后以看到的最高状态退出。
- `ecc loop-status --watch --watch-count 3` 为脚本和交接发出有限的观察流。
- `ecc loop-status --watch --write-dir ~/.claude/loops` 维护 `index.json` 和每个会话的 JSON 快照，供兄弟终端或 watchdog 脚本使用。

## Watch Mode

当存在 `--watch` 时，定期刷新状态。使用 `--json` 时，每次刷新作为每行一个 JSON 对象发出，以便另一个终端或脚本可以消费该流。

## Snapshot Files

当单独的进程需要在不等待当前 Claude 会话出队 `/loop-status` 的情况下检查循环状态时，使用 `--write-dir <dir>`。CLI 写入：

- `index.json`，每个检查的会话一行。
- `<session-id>.json`，包含该会话的完整状态负载。

这些文件是本地 transcript 分析的快照。它们不控制或超时 Claude Code 运行时 tool 调用。

## Arguments

$ARGUMENTS:
- `--watch` 可选
