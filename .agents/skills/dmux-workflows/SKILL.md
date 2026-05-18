---
name: dmux-workflows
description: Multi-agent orchestration using dmux (tmux pane manager for AI agents). Patterns for parallel agent workflows across Claude Code, Codex, OpenCode, and other harnesses. Use when running multiple agent sessions in parallel or coordinating multi-agent development workflows.
---

# dmux Workflows

使用 dmux（agent harness 的 tmux 窗格管理器）编排并行 AI agent 会话。

## 何时激活

- 并行运行多个 agent 会话
- 跨 Claude Code、Codex 和其他 harness 协调工作
- 受益于分而治之并行性的复杂任务
- 用户说"并行运行"、"拆分这个工作"、"使用 dmux"或"多 agent"

## 什么是 dmux

dmux 是一个基于 tmux 的编排工具，用于管理 AI agent 窗格：
- 按 `n` 创建带提示的新窗格
- 按 `m` 将窗格输出合并回主会话
- 支持：Claude Code、Codex、OpenCode、Cline、Gemini、Qwen

**安装：** `npm install -g dmux` 或参见 [github.com/standardagents/dmux](https://github.com/standardagents/dmux)

## 快速开始

```bash
# Start dmux session
dmux

# Create agent panes (press 'n' in dmux, then type prompt)
# Pane 1: "Implement the auth middleware in src/auth/"
# Pane 2: "Write tests for the user service"
# Pane 3: "Update API documentation"

# Each pane runs its own agent session
# Press 'm' to merge results back
```

## 工作流模式

### 模式 1：研究 + 实现

将研究和实现拆分为并行轨道：

```
Pane 1 (Research): "Research best practices for rate limiting in Node.js.
  Check current libraries, compare approaches, and write findings to
  /tmp/rate-limit-research.md"

Pane 2 (Implement): "Implement rate limiting middleware for our Express API.
  Start with a basic token bucket, we'll refine after research completes."

# After Pane 1 completes, merge findings into Pane 2's context
```

### 模式 2：多文件功能

在独立文件之间并行化工作：

```
Pane 1: "Create the database schema and migrations for the billing feature"
Pane 2: "Build the billing API endpoints in src/api/billing/"
Pane 3: "Create the billing dashboard UI components"

# Merge all, then do integration in main pane
```

### 模式 3：测试 + 修复循环

在一个窗格中运行测试，在另一个窗格中修复：

```
Pane 1 (Watcher): "Run the test suite in watch mode. When tests fail,
  summarize the failures."

Pane 2 (Fixer): "Fix failing tests based on the error output from pane 1"
```

### 模式 4：跨 Harness

使用不同的 AI 工具执行不同的任务：

```
Pane 1 (Claude Code): "Review the security of the auth module"
Pane 2 (Codex): "Refactor the utility functions for performance"
Pane 3 (Claude Code): "Write E2E tests for the checkout flow"
```

### 模式 5：代码审查流水线

并行审查视角：

```
Pane 1: "Review src/api/ for security vulnerabilities"
Pane 2: "Review src/api/ for performance issues"
Pane 3: "Review src/api/ for test coverage gaps"

# Merge all reviews into a single report
```

## 最佳实践

1. **仅独立任务。** 不要并行化相互依赖输出的任务。
2. **清晰的边界。** 每个窗格应处理不同的文件或关注点。
3. **战略性合并。** 在合并之前审查窗格输出以避免冲突。
4. **使用 git worktrees。** 对于容易文件冲突的工作，每个窗格使用单独的 worktree。
5. **资源意识。** 每个窗格使用 API token — 保持总窗格数在 5-6 以下。

## Git Worktree 集成

对于触及重叠文件的任务：

```bash
# Create worktrees for isolation
git worktree add ../feature-auth feat/auth
git worktree add ../feature-billing feat/billing

# Run agents in separate worktrees
# Pane 1: cd ../feature-auth && claude
# Pane 2: cd ../feature-billing && claude

# Merge branches when done
git merge feat/auth
git merge feat/billing
```

## 互补工具

| Tool | What It Does | When to Use |
|------|-------------|-------------|
| **dmux** | agent 的 tmux 窗格管理 | 并行 agent 会话 |
| **Superset** | 10+ 并行 agent 的终端 IDE | 大规模编排 |
| **Claude Code Task tool** | 进程内子 agent 生成 | 会话内的编程并行性 |
| **Codex multi-agent** | 内置 agent 角色 | Codex 特定的并行工作 |

## 故障排除

- **窗格无响应：** 检查 agent 会话是否等待输入。使用 `m` 读取输出。
- **合并冲突：** 使用 git worktrees 隔离每个窗格的文件更改。
- **高 token 使用：** 减少并行窗格数。每个窗格都是一个完整的 agent 会话。
- **找不到 tmux：** 使用 `brew install tmux`（macOS）或 `apt install tmux`（Linux）安装。
