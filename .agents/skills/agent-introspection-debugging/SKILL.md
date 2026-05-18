---
name: agent-introspection-debugging
description: Structured self-debugging workflow for AI agent failures using capture, diagnosis, contained recovery, and introspection reports.
---

# Agent Introspection Debugging

当 agent 运行反复失败、消耗 token 却无进展、在同一工具上循环或偏离预期任务时，使用此技能。

这是一项工作流技能，而非隐藏运行时。它教会 agent 在升级给人工之前系统地自我调试。

## 何时激活

- 最大工具调用/循环限制失败
- 反复重试但无前进进展
- 上下文增长或提示漂移导致输出质量下降
- 期望与现实之间的文件系统或环境状态不匹配
- 可能通过诊断和较小纠正动作恢复的工具失败

## 范围边界

在以下情况激活此技能：
- 在盲目重试前捕获失败状态
- 诊断常见的 agent 特定失败模式
- 应用受限的恢复动作
- 生成结构化的、人类可读的调试报告

不要将此技能用作以下情况的主要来源：
- 代码更改后的功能验证；使用 `verification-loop`
- 当已有更窄的 ECC 技能时的框架特定调试
- 当前 harness 无法自动强制执行的运行时承诺

## 四阶段循环

### 阶段 1：失败捕获

在尝试恢复之前，精确记录失败。

捕获：
- 错误类型、消息和可用的堆栈跟踪
- 最后有意义的工具调用序列
- agent 试图做什么
- 当前上下文压力：重复提示、过大的粘贴日志、重复计划或失控的笔记
- 当前环境假设：cwd、分支、相关服务状态、预期文件

最小捕获模板：

```markdown
## Failure Capture
- Session / task:
- Goal in progress:
- Error:
- Last successful step:
- Last failed tool / command:
- Repeated pattern seen:
- Environment assumptions to verify:
```

### 阶段 2：根因诊断

在更改任何内容之前，将失败匹配到已知模式。

| Pattern | Likely Cause | Check |
| --- | --- | --- |
| Maximum tool calls / repeated same command | loop or no-exit observer path | inspect the last N tool calls for repetition |
| Context overflow / degraded reasoning | unbounded notes, repeated plans, oversized logs | inspect recent context for duplication and low-signal bulk |
| `ECONNREFUSED` / timeout | service unavailable or wrong port | verify service health, URL, and port assumptions |
| `429` / quota exhaustion | retry storm or missing backoff | count repeated calls and inspect retry spacing |
| file missing after write / stale diff | race, wrong cwd, or branch drift | re-check path, cwd, git status, and actual file existence |
| tests still failing after "fix" | wrong hypothesis | isolate the exact failing test and re-derive the bug |

诊断问题：
- 这是逻辑失败、状态失败、环境失败还是策略失败？
- agent 是否失去了真正的目标并开始优化错误的子任务？
- 失败是确定性的还是瞬态的？
- 什么是最小的可逆动作可以验证诊断？

### 阶段 3：受限恢复

用最小的动作来改变诊断面进行恢复。

安全的恢复动作：
- 停止重复重试并重述假设
- 修剪低信号上下文，仅保留活动目标、阻碍和证据
- 重新检查实际的文件系统/分支/进程状态
- 将任务缩小到一个失败的命令、一个文件或一个测试
- 从推测性推理切换到直接观察
- 当失败高风险或外部阻塞时升级给人工

不要声称不支持的自动修复动作，如"重置 agent 状态"或"更新 harness 配置"，除非你确实在当前环境中通过真实工具执行它们。

受限恢复检查清单：

```markdown
## Recovery Action
- Diagnosis chosen:
- Smallest action taken:
- Why this is safe:
- What evidence would prove the fix worked:
```

### 阶段 4：内省报告

以一份报告结束，使恢复对下一个 agent 或人类可读。

```markdown
## Agent Self-Debug Report
- Session / task:
- Failure:
- Root cause:
- Recovery action:
- Result: success | partial | blocked
- Token / time burn risk:
- Follow-up needed:
- Preventive change to encode later:
```

## 恢复启发式

按以下顺序优先选择这些干预：

1. 用一句话重述真正的目标。
2. 验证世界状态而不是信任记忆。
3. 缩小失败范围。
4. 运行一个有区分度的检查。
5. 然后再重试。

坏模式：
- 用略微不同的措辞重试同一动作三次

好模式：
- 捕获失败
- 分类模式
- 运行一个直接检查
- 仅在检查支持时才更改计划

## 与 ECC 集成

- 恢复后如果更改了代码，使用 `verification-loop`。
- 当失败模式值得转化为直觉或后续技能时，使用 `continuous-learning-v2`。
- 当问题不是技术失败而是决策歧义时，使用 `council`。
- 当失败来自冲突的本地状态或 repo 漂移时，使用 `workspace-surface-audit`。

## 输出标准

当此技能激活时，不要仅以"我修好了它"结束。

始终提供：
- 失败模式
- 根因假设
- 恢复动作
- 证明情况现在更好或仍然受阻的证据
