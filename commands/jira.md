---
description: 检索 Jira 工单、分析需求、更新状态或添加评论。使用 jira-integration skill 和 MCP 或 REST API。
---

# Jira Command

直接从你的工作流中与 Jira 工单交互 — 获取工单、分析需求、添加评论和转换状态。

## Usage

```
/jira get <TICKET-KEY>          # 获取并分析工单
/jira comment <TICKET-KEY>      # 添加进度评论
/jira transition <TICKET-KEY>   # 更改工单状态
/jira search <JQL>              # 使用 JQL 搜索问题
```

## What This Command Does

1. **获取和分析** — 获取 Jira 工单并提取需求、验收标准、测试场景和依赖关系
2. **评论** — 向工单添加结构化的进度更新
3. **转换** — 将工单通过工作流状态移动（To Do → In Progress → Done）
4. **搜索** — 使用 JQL 查询查找问题

## How It Works

### `/jira get <TICKET-KEY>`

1. 从 Jira 获取工单（通过 MCP `jira_get_issue` 或 REST API）
2. 提取所有字段：summary、description、acceptance criteria、priority、labels、linked issues
3. 可选获取评论以获取额外上下文
4. 生成结构化分析：

```
Ticket: PROJ-1234
Summary: [title]
Status: [status]
Priority: [priority]
Type: [Story/Bug/Task]

Requirements:
1. [extracted requirement]
2. [extracted requirement]

Acceptance Criteria:
- [ ] [criterion from ticket]

Test Scenarios:
- Happy Path: [description]
- Error Case: [description]
- Edge Case: [description]

Dependencies:
- [linked issues, APIs, services]

Recommended Next Steps:
- /plan to create implementation plan
- `tdd-workflow` skill to implement with tests first
```

### `/jira comment <TICKET-KEY>`

1. 总结当前会话进度（构建、测试、提交的内容）
2. 格式化为结构化评论
3. 发布到 Jira 工单

### `/jira transition <TICKET-KEY>`

1. 获取工单的可用转换
2. 向用户显示选项
3. 执行选定的转换

### `/jira search <JQL>`

1. 对 Jira 执行 JQL 查询
2. 返回匹配问题的摘要表格

## Prerequisites

此命令需要 Jira 凭据。选择一种：

**Option A — MCP Server（推荐）：**
将 `jira` 添加到你的 `mcpServers` 配置（参见 `mcp-configs/mcp-servers.json` 获取模板）。

**Option B — 环境变量：**
```bash
export JIRA_URL="https://yourorg.atlassian.net"
export JIRA_EMAIL="your.email@example.com"
export JIRA_API_TOKEN="your-api-token"
```

如果缺少凭据，停止并指导用户进行设置。

## Integration with Other Commands

分析工单后：
- 使用 `/plan` 从需求创建实施计划
- 使用 `tdd-workflow` skill 以 test-driven development 实施
- 实施后使用 `/code-review`
- 使用 `/jira comment` 将进度发布回工单
- 工作完成时使用 `/jira transition` 移动工单

## Related

- **Skill:** `skills/jira-integration/`
- **MCP config:** `mcp-configs/mcp-servers.json` → `jira`
