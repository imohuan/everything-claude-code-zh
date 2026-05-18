---
description: 运行确定性的仓库 harness audit 并返回优先级评分卡。
---

# Harness Audit 命令

运行确定性的仓库 harness audit 并返回优先级评分卡。

## 用法

`/harness-audit [scope] [--format text|json] [--root path]`

- `scope`（可选）：`repo`（默认）、`hooks`、`skills`、`commands`、`agents`
- `--format`：输出样式（默认 `text`，`json` 用于自动化）
- `--root`：审计特定路径而非当前工作目录

## 确定性引擎

始终运行：

```bash
node scripts/harness-audit.js <scope> --format <text|json> [--root <path>]
```

此脚本是评分和检查的真实来源。不要发明额外的维度或临时检查点。

Rubric 版本：`2026-03-30`。

该脚本计算 7 个固定类别（每个归一化为 `0-10`）：

1. Tool Coverage
2. Context Efficiency
3. Quality Gates
4. Memory Persistence
5. Eval Coverage
6. Security Guardrails
7. Cost Efficiency

分数来自显式的文件/规则检查，对于相同的 commit 是可重现的。
该脚本默认审计当前工作目录，并自动检测目标是 ECC 仓库本身还是使用 ECC 的消费者项目。

## 输出契约

返回：

1. `overall_score`（满分 `max_score`，`repo` 为 70；范围审计则较小）
2. 类别分数和具体发现
3. 失败的检查及确切文件路径
4. 来自确定性输出的前 3 个行动（`top_actions`）
5. 建议下一步应用的 ECC skills

## 检查清单

- 直接使用脚本输出；不要手动重新评分。
- 如果请求 `--format json`，原样返回脚本的 JSON。
- 如果请求 text，总结失败的检查和主要行动。
- 包含来自 `checks[]` 和 `top_actions[]` 的确切文件路径。

## 示例结果

```text
Harness Audit (repo): 66/70
- Tool Coverage: 10/10 (10/10 pts)
- Context Efficiency: 9/10 (9/10 pts)
- Quality Gates: 10/10 (10/10 pts)

Top 3 Actions:
1) [Security Guardrails] Add prompt/tool preflight security guards in hooks/hooks.json. (hooks/hooks.json)
2) [Tool Coverage] Sync commands/harness-audit.md and .opencode/commands/harness-audit.md. (.opencode/commands/harness-audit.md)
3) [Eval Coverage] Increase automated test coverage across scripts/hooks/lib. (tests/)
```

## 参数

$ARGUMENTS:
- `repo|hooks|skills|commands|agents`（可选范围）
- `--format text|json`（可选输出格式）
