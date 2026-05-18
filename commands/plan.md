---
description: 重述需求、评估风险，并创建逐步实施计划。在用户 CONFIRM 之前不要碰任何代码。
argument-hint: "[feature description | path/to/*.prd.md]"
---

# Plan Command

此命令在编写任何代码之前创建全面的实施计划。它接受自由形式的需求或 PRD markdown 文件。

默认内联运行。默认情况下不要调用 Task tool 或任何 subagent。这使 `/plan` 可用于不带 agent 文件的插件安装。

## What This Command Does

1. **重述需求** - 澄清需要构建什么
2. **识别风险** - 暴露潜在问题和阻碍因素
3. **创建步骤计划** - 将实施分解为多个阶段
4. **等待确认** - 必须在继续之前获得用户批准

## When to Use

在以下情况使用 `/plan`：
- 开始新功能
- 进行重大架构更改
- 处理复杂重构
- 多个文件/组件将受到影响
- 需求不清晰或模糊

## How It Works

助手将：

1. **分析请求** 并用清晰的术语重述需求
2. **将计划扎根于** 仓库可用时的相关代码库模式
3. **分解为多个阶段**，包含具体、可操作的步骤
4. **识别依赖关系** 组件之间
5. **评估风险** 和潜在阻碍因素
6. **估算复杂度**（High/Medium/Low）
7. **展示计划** 并等待你的明确确认

## Input Modes

| Input | Mode | Behavior |
|---|---|---|
| `path/to/name.prd.md` | PRD artifact mode | 读取 PRD，选择下一个待交付的交付里程碑或实施阶段，并写入 `.claude/plans/{name}.plan.md` |
| 任何其他 markdown 路径 | Reference mode | 读取文件作为上下文并生成内联计划 |
| 自由文本 | Conversational mode | 生成内联计划 |
| 空输入 | Clarification mode | 询问应该计划什么 |

在 PRD artifact 模式下，如果需要则创建 `.claude/plans/`。如果 PRD 包含 `Delivery Milestones` 表格，仅将选定的行从 `pending` 更新为 `in-progress`，并将其 `Plan` 单元格设置为生成的计划路径。如果 PRD 使用带有 `Implementation Phases` 的旧版 `.claude/PRPs/prds/` 格式，读取它而不迁移路径。

## Pattern Grounding

在编写计划之前，搜索代码库以找到实施应模仿的约定。为每个相关类别捕获顶部示例并附带文件引用：

| Category | What to capture |
|---|---|
| Naming | 受影响区域中的文件、函数、类型、命令或脚本命名 |
| Error handling | 如何引发、返回、记录或优雅地处理失败 |
| Logging | 级别、格式和记录什么内容 |
| Data access | Repository、service、query 或文件系统模式 |
| Tests | 测试文件位置、框架、fixtures 和断言风格 |

如果不存在类似代码，明确说明。不要编造模式。

## PRD Artifact Output

当使用 `.prd.md` 文件调用时，使用以下结构将计划写入 `.claude/plans/{kebab-case-name}.plan.md`：

````markdown
# Plan: {Feature Name}

**Source PRD**: {path}
**Selected Milestone**: {milestone or phase name}
**Complexity**: {Small | Medium | Large}

## Summary
{2-3 sentences}

## Patterns to Mirror
| Category | Source | Pattern |
|---|---|---|
| Naming | `path:line` | {short description} |
| Errors | `path:line` | {short description} |
| Tests | `path:line` | {short description} |

## Files to Change
| File | Action | Why |
|---|---|---|
| `path` | CREATE / UPDATE / DELETE | {reason} |

## Tasks
### Task 1: {name}
- **Action**: {what to do}
- **Mirror**: {pattern to follow}
- **Validate**: {command that proves correctness}

## Validation
```bash
{project-specific validation commands}
```

## Risks
| Risk | Likelihood | Mitigation |
|---|---|---|

## Acceptance
- [ ] All tasks complete
- [ ] Validation passes
- [ ] Patterns mirrored, not reinvented
````

写入工件后，报告其路径并在编写代码之前等待确认。

## Example Usage

```
User: /plan I need to add real-time notifications when markets resolve

Assistant:
# Implementation Plan: Real-Time Market Resolution Notifications

## Requirements Restatement
- Send notifications to users when markets they're watching resolve
- Support multiple notification channels (in-app, email, webhook)
- Ensure notifications are delivered reliably
- Include market outcome and user's position result

## Implementation Phases

### Phase 1: Database Schema
- Add notifications table with columns: id, user_id, market_id, type, status, created_at
- Add user_notification_preferences table for channel preferences
- Create indexes on user_id and market_id for performance

### Phase 2: Notification Service
- Create notification service in lib/notifications.ts
- Implement notification queue using BullMQ/Redis
- Add retry logic for failed deliveries
- Create notification templates

### Phase 3: Integration Points
- Hook into market resolution logic (when status changes to "resolved")
- Query all users with positions in market
- Enqueue notifications for each user

### Phase 4: Frontend Components
- Create NotificationBell component in header
- Add NotificationList modal
- Implement real-time updates via Supabase subscriptions
- Add notification preferences page

## Dependencies
- Redis (for queue)
- Email service (SendGrid/Resend)
- Supabase real-time subscriptions

## Risks
- HIGH: Email deliverabilities (SPF/DKIM required)
- MEDIUM: Performance with 1000+ users per market
- MEDIUM: Notification spam if markets resolve frequently
- LOW: Real-time subscription overhead

## Estimated Complexity: MEDIUM
- Backend: 4-6 hours
- Frontend: 3-4 hours
- Testing: 2-3 hours
- Total: 9-13 hours

**WAITING FOR CONFIRMATION**: Proceed with this plan? (yes/no/modify)
```

## Important Notes

**CRITICAL**: 此命令在你明确用 "yes" 或 "proceed" 或类似的肯定响应确认计划之前**不会**编写任何代码。

如果你想要更改，请响应：
- "modify: [your changes]"
- "different approach: [alternative]"
- "skip phase 2 and do phase 3 first"

## Integration with Other Commands

计划完成后：
- 使用 `tdd-workflow` skill 以 test-driven development 实施
- 如果出现构建错误，使用 `/build-fix`
- 使用 `/code-review` 审查完成的实施
- 使用 `/pr` 或 `/prp-pr` 打开 pull request

> **需要先有需求？** 使用 `/plan-prd` 在 `.claude/prds/{name}.prd.md` 创建精简 PRD。
>
> **需要旧版 PRP 流程？** 使用 `/prp-plan` 进行深度 PRP 规划，附带 `.claude/PRPs/` 工件。使用 `/prp-implement` 执行这些计划，附带严格的验证循环。

## Optional Planner Agent

ECC 还为包含 agent 文件的手动安装提供了 `planner` agent。仅当本地运行时已暴露该 subagent 且用户明确要求你委托规划时才使用它。

如果 `planner` subagent 不可用，继续内联规划，而不是显示 "Agent type 'planner' not found" 错误。

对于手动安装，源文件位于：
`agents/planner.md`
