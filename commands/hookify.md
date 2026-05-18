---
description: 通过对话分析或显式指令创建 hooks 以防止不需要的行为
---

通过分析对话模式或用户显式指令，创建 hook 规则以防止不需要的 Claude Code 行为。

## Usage

`/hookify [description of behavior to prevent]`

如果未提供参数，分析当前对话以找到值得防止的行为。

## Workflow

### Step 1: Gather Behavior Info

- 带参数：解析用户对不需要行为的描述
- 不带参数：使用 `conversation-analyzer` agent 查找：
  - 显式纠正
  - 对重复错误的沮丧反应
  - 已还原的更改
  - 重复出现的类似问题

### Step 2: Present Findings

向用户显示：

- 行为描述
- 提议的事件类型
- 提议的模式或匹配器
- 提议的操作

### Step 3: Generate Rule Files

对于每个批准的规则，在 `.claude/hookify.{name}.local.md` 创建文件：

```yaml
---
name: rule-name
enabled: true
event: bash|file|stop|prompt|all
action: block|warn
pattern: "regex pattern"
---
Message shown when rule triggers.
```

### Step 4: Confirm

报告创建的规则以及如何使用 `/hookify-list` 和 `/hookify-configure` 管理它们。
