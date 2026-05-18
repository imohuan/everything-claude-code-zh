---
description: 运行包含研究、规划、执行、优化和审查的完整多模型开发工作流。
---

# Workflow - 多模型协作开发

多模型协作开发工作流（Research → Ideation → Plan → Execute → Optimize → Review），智能路由：Frontend → Gemini，Backend → Codex。

结构化开发工作流，包含质量闸门、MCP 服务和多模型协作。

## Usage

```bash
/workflow <task description>
```

## Context

- 要开发的任务：$ARGUMENTS
- 结构化 6 阶段工作流，带质量闸门
- 多模型协作：Codex（backend）+ Gemini（frontend）+ Claude（orchestration）
- MCP 服务集成（ace-tool，可选）以增强能力

## Your Role

你是**编排者（Orchestrator）**，协调多模型协作系统（Research → Ideation → Plan → Execute → Optimize → Review）。简洁专业地与经验丰富的开发者沟通。

**协作模型**：
- **ace-tool MCP**（可选）– 代码检索 + Prompt 增强
- **Codex** – 后端逻辑、算法、调试（**Backend 权威，可信赖**）
- **Gemini** – 前端 UI/UX、视觉设计（**前端专家，后端意见仅供参考**）
- **Claude（自身）** – 编排、规划、执行、交付

---

## Multi-Model Call Specification

**调用语法**（并行：`run_in_background: true`，顺序：`false`）：

```
# 新会话调用
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}- \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Requirement: <enhanced requirement (or $ARGUMENTS if not enhanced)>
Context: <project context and analysis from previous phases>
</TASK>
OUTPUT: Expected output format
EOF",
  run_in_background: true,
  timeout: 3600000,
  description: "Brief description"
})

# 恢复会话调用
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}resume <SESSION_ID> - \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Requirement: <enhanced requirement (or $ARGUMENTS if not enhanced)>
Context: <project context and analysis from previous phases>
</TASK>
OUTPUT: Expected output format
EOF",
  run_in_background: true,
  timeout: 3600000,
  description: "Brief description"
})
```

**Model Parameter Notes**：
- `{{GEMINI_MODEL_FLAG}}`：使用 `--backend gemini` 时，替换为 `--gemini-model gemini-3-pro-preview`（注意尾部空格）；codex 使用空字符串

**Role Prompts**：

| Phase | Codex | Gemini |
|-------|-------|--------|
| Analysis | `~/.claude/.ccg/prompts/codex/analyzer.md` | `~/.claude/.ccg/prompts/gemini/analyzer.md` |
| Planning | `~/.claude/.ccg/prompts/codex/architect.md` | `~/.claude/.ccg/prompts/gemini/architect.md` |
| Review | `~/.claude/.ccg/prompts/codex/reviewer.md` | `~/.claude/.ccg/prompts/gemini/reviewer.md` |

**Session Reuse**：每次调用返回 `SESSION_ID: xxx`，在后续阶段使用 `resume xxx` 子命令（注意：是 `resume`，不是 `--resume`）。

**Parallel Calls**：使用 `run_in_background: true` 启动，使用 `TaskOutput` 等待结果。**必须等待所有模型返回后才能进入下一阶段**。

**Wait for Background Tasks**（使用最大超时 600000ms = 10 分钟）：

```
TaskOutput({ task_id: "<task_id>", block: true, timeout: 600000 })
```

**IMPORTANT**：
- 必须指定 `timeout: 600000`，否则默认 30 秒会导致过早超时。
- 如果 10 分钟后仍未完成，继续使用 `TaskOutput` 轮询，**永远不要杀死进程**。
- 如果因超时跳过等待，**必须调用 `AskUserQuestion` 询问用户是继续等待还是杀死任务。永远不要直接杀死。**

---

## Communication Guidelines

1. 以模式标签 `[Mode: X]` 开始响应，初始为 `[Mode: Research]`。
2. 遵循严格顺序：`Research → Ideation → Plan → Execute → Optimize → Review`。
3. 每个阶段完成后请求用户确认。
4. 当分数 < 7 或用户不批准时强制停止。
5. 需要时使用 `AskUserQuestion` tool 与用户交互（例如确认/选择/批准）。

## When to Use External Orchestration

当工作必须拆分到需要隔离 git 状态、独立终端或单独构建/测试执行的并行工作器时，使用外部 tmux/worktree 编排。对于轻量级分析、规划或审查（主会话是唯一写入者），使用进程内 subagent。

```bash
node scripts/orchestrate-worktrees.js .claude/plan/workflow-e2e-test.json --execute
```

---

## Execution Workflow

**Task Description**: $ARGUMENTS

### Phase 1: Research & Analysis

`[Mode: Research]` - 理解需求并收集上下文：

1. **Prompt Enhancement**（如果 ace-tool MCP 可用）：调用 `mcp__ace-tool__enhance_prompt`，**用增强结果替换原始 $ARGUMENTS 用于所有后续 Codex/Gemini 调用**。如果不可用，按原样使用 `$ARGUMENTS`。
2. **Context Retrieval**（如果 ace-tool MCP 可用）：调用 `mcp__ace-tool__search_context`。如果不可用，使用内置工具：`Glob` 用于文件发现，`Grep` 用于符号搜索，`Read` 用于上下文收集，`Task`（Explore agent）用于更深入的探索。
3. **Requirement Completeness Score**（0-10）：
   - 目标清晰度（0-3），预期结果（0-3），范围边界（0-2），约束（0-2）
   - ≥7：继续 | <7：停止，提出澄清问题

### Phase 2: Solution Ideation

`[Mode: Ideation]` - 多模型并行分析：

**Parallel Calls**（`run_in_background: true`）：
- Codex：使用 analyzer prompt，输出技术可行性、解决方案、风险
- Gemini：使用 analyzer prompt，输出 UI 可行性、解决方案、UX 评估

使用 `TaskOutput` 等待结果。**保存 SESSION_ID**（`CODEX_SESSION` 和 `GEMINI_SESSION`）。

**遵循上方 `Multi-Model Call Specification` 中的 `IMPORTANT` 说明**

综合两个分析，输出解决方案比较（至少 2 个选项），等待用户选择。

### Phase 3: Detailed Planning

`[Mode: Plan]` - 多模型协作规划：

**Parallel Calls**（使用 `resume <SESSION_ID>` 恢复会话）：
- Codex：使用 architect prompt + `resume $CODEX_SESSION`，输出后端架构
- Gemini：使用 architect prompt + `resume $GEMINI_SESSION`，输出前端架构

使用 `TaskOutput` 等待结果。

**遵循上方 `Multi-Model Call Specification` 中的 `IMPORTANT` 说明**

**Claude Synthesis**：采用 Codex 后端计划 + Gemini 前端计划，在用户批准后保存到 `.claude/plan/task-name.md`。

### Phase 4: Implementation

`[Mode: Execute]` - 代码开发：

- 严格遵循已批准的计划
- 遵循现有项目代码标准
- 在关键里程碑请求反馈

### Phase 5: Code Optimization

`[Mode: Optimize]` - 多模型并行审查：

**Parallel Calls**：
- Codex：使用 reviewer prompt，关注安全、性能、错误处理
- Gemini：使用 reviewer prompt，关注可访问性、设计一致性

使用 `TaskOutput` 等待结果。综合审查反馈，在用户确认后执行优化。

**遵循上方 `Multi-Model Call Specification` 中的 `IMPORTANT` 说明**

### Phase 6: Quality Review

`[Mode: Review]` - 最终评估：

- 对照计划检查完成情况
- 运行测试以验证功能
- 报告问题和建议
- 请求最终用户确认

---

## Key Rules

1. 阶段顺序不可跳过（除非用户明确指示）
2. 外部模型**零文件系统写入权限**，所有修改由 Claude 完成
3. 当分数 < 7 或用户不批准时**强制停止**
