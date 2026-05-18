---
name: strategic-compact
description: Suggests manual context compaction at logical intervals to preserve context through task phases rather than arbitrary auto-compaction.
---

# Strategic Compact Skill

建议在工作流的战略点进行手动 `/compact`，而不是依赖任意的自动压缩。

## 何时激活

- 运行接近上下文限制的长会话（200K+ token）
- 处理多阶段任务（研究 → 计划 → 实现 → 测试）
- 在同一会话中切换不相关的任务
- 完成主要里程碑并开始新工作后
- 当响应变慢或变得不那么连贯时（上下文压力）

## 为什么需要战略压缩？

自动压缩在任意点触发：
- 经常在任务中途，丢失重要上下文
- 不了解逻辑任务边界
- 会中断复杂的多步操作

在逻辑边界进行战略压缩：
- **探索之后，执行之前** — 压缩研究上下文，保留实现计划
- **完成里程碑后** — 为下一阶段重新开始
- **重大上下文转换之前** — 在不同任务之前清除探索上下文

## 工作原理

`suggest-compact.js` 脚本在 PreToolUse (Edit/Write) 上运行并：

1. **跟踪工具调用** — 计算会话中的工具调用次数
2. **阈值检测** — 在可配置阈值时建议（默认：50 次调用）
3. **定期提醒** — 超过阈值后每 25 次调用提醒一次

## Hook 设置

添加到你的 `~/.claude/settings.json`：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit",
        "hooks": [{ "type": "command", "command": "node ~/.claude/skills/strategic-compact/suggest-compact.js" }]
      },
      {
        "matcher": "Write",
        "hooks": [{ "type": "command", "command": "node ~/.claude/skills/strategic-compact/suggest-compact.js" }]
      }
    ]
  }
}
```

## 配置

环境变量：
- `COMPACT_THRESHOLD` — 首次建议前的工具调用次数（默认：50）

## 压缩决策指南

使用此表决定何时压缩：

| Phase Transition | Compact? | Why |
|-----------------|----------|-----|
| Research → Planning | Yes | Research context is bulky; plan is the distilled output |
| Planning → Implementation | Yes | Plan is in TodoWrite or a file; free up context for code |
| Implementation → Testing | Maybe | Keep if tests reference recent code; compact if switching focus |
| Debugging → Next feature | Yes | Debug traces pollute context for unrelated work |
| Mid-implementation | No | Losing variable names, file paths, and partial state is costly |
| After a failed approach | Yes | Clear the dead-end reasoning before trying a new approach |

## 压缩后保留什么

了解什么会保留有助于你自信地压缩：

| Persists | Lost |
|----------|------|
| CLAUDE.md instructions | Intermediate reasoning and analysis |
| TodoWrite task list | File contents you previously read |
| Memory files (`~/.claude/memory/`) | Multi-step conversation context |
| Git state (commits, branches) | Tool call history and counts |
| Files on disk | Nuanced user preferences stated verbally |

## 最佳实践

1. **计划后压缩** — 计划一旦在 TodoWrite 中确定，就压缩以重新开始
2. **调试后压缩** — 在继续之前清除错误解决上下文
3. **实现中途不要压缩** — 保留相关更改的上下文
4. **阅读建议** — hook 告诉你*何时*，你决定*是否*
5. **压缩前写入** — 在压缩之前将重要上下文保存到文件或内存
6. **使用带摘要的 `/compact`** — 添加自定义消息：`/compact Focus on implementing auth middleware next`

## 相关

- [The Longform Guide](https://x.com/affaanmustafa/status/2014040193557471352) — Token optimization section
- Memory persistence hooks — For state that survives compaction
- `continuous-learning` skill — Extracts patterns before session ends
