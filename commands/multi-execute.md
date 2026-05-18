---
description: 执行多模型实施计划，同时保持 Claude 作为唯一的文件系统写入者。
---

# Execute - 多模型协作执行

多模型协作执行 - 从计划获取原型 → Claude 重构并实施 → 多模型审计和交付。

$ARGUMENTS

---

## Core Protocols

- **Language Protocol**：与工具/模型交互时使用**英语**，用用户的语言与用户沟通
- **Code Sovereignty**：外部模型**零文件系统写入权限**，所有修改由 Claude 完成
- **Dirty Prototype Refactoring**：将 Codex/Gemini Unified Diff 视为"脏原型"，必须重构为生产级代码
- **Stop-Loss Mechanism**：在当前阶段输出验证之前不要进入下一阶段
- **Prerequisite**：仅在用户明确回复 "Y" 到 `/ccg:plan` 输出后执行（如果缺失，必须先确认）

---

## Multi-Model Call Specification

**调用语法**（并行：使用 `run_in_background: true`）：

```
# 恢复会话调用（推荐）- 实施原型
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}resume <SESSION_ID> - \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Requirement: <task description>
Context: <plan content + target files>
</TASK>
OUTPUT: Unified Diff Patch ONLY. Strictly prohibit any actual modifications.
EOF",
  run_in_background: true,
  timeout: 3600000,
  description: "Brief description"
})

# 新会话调用 - 实施原型
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}- \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Requirement: <task description>
Context: <plan content + target files>
</TASK>
OUTPUT: Unified Diff Patch ONLY. Strictly prohibit any actual modifications.
EOF",
  run_in_background: true,
  timeout: 3600000,
  description: "Brief description"
})
```

**Audit Call Syntax**（Code Review / Audit）：

```
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}resume <SESSION_ID> - \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Scope: Audit the final code changes.
Inputs:
- The applied patch (git diff / final unified diff)
- The touched files (relevant excerpts if needed)
Constraints:
- Do NOT modify any files.
- Do NOT output tool commands that assume filesystem access.
</TASK>
OUTPUT:
1) A prioritized list of issues (severity, file, rationale)
2) Concrete fixes; if code changes are needed, include a Unified Diff Patch in a fenced code block.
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
| Implementation | `~/.claude/.ccg/prompts/codex/architect.md` | `~/.claude/.ccg/prompts/gemini/frontend.md` |
| Review | `~/.claude/.ccg/prompts/codex/reviewer.md` | `~/.claude/.ccg/prompts/gemini/reviewer.md` |

**Session Reuse**：如果 `/ccg:plan` 提供了 SESSION_ID，使用 `resume <SESSION_ID>` 重用上下文。

**Wait for Background Tasks**（最大超时 600000ms = 10 分钟）：

```
TaskOutput({ task_id: "<task_id>", block: true, timeout: 600000 })
```

**IMPORTANT**：
- 必须指定 `timeout: 600000`，否则默认 30 秒会导致过早超时
- 如果 10 分钟后仍未完成，继续使用 `TaskOutput` 轮询，**永远不要杀死进程**
- 如果因超时跳过等待，**必须调用 `AskUserQuestion` 询问用户是继续等待还是杀死任务**

---

## Execution Workflow

**Execute Task**: $ARGUMENTS

### Phase 0: Read Plan

`[Mode: Prepare]`

1. **识别输入类型**：
   - 计划文件路径（例如 `.claude/plan/xxx.md`）
   - 直接任务描述

2. **读取计划内容**：
   - 如果提供了计划文件路径，读取并解析
   - 提取：任务类型、实施步骤、关键文件、SESSION_ID

3. **执行前确认**：
   - 如果输入是"直接任务描述"或计划缺少 `SESSION_ID` / 关键文件：先与用户确认
   - 如果无法确认用户已对计划回复 "Y"：必须在继续之前再次确认

4. **任务类型路由**：

   | Task Type | Detection | Route |
   |-----------|-----------|-------|
   | **Frontend** | Pages, components, UI, styles, layout | Gemini |
   | **Backend** | API, interfaces, database, logic, algorithms | Codex |
   | **Fullstack** | 包含前端和后端 | Codex ∥ Gemini 并行 |

---

### Phase 1: Quick Context Retrieval

`[Mode: Retrieval]`

**如果 ace-tool MCP 可用**，使用它进行快速上下文检索：

基于计划中的"Key Files"列表，调用 `mcp__ace-tool__search_context`：

```
mcp__ace-tool__search_context({
  query: "<semantic query based on plan content, including key files, modules, function names>",
  project_root_path: "$PWD"
})
```

**Retrieval Strategy**：
- 从计划的"Key Files"表格中提取目标路径
- 构建涵盖以下内容的语义查询：入口文件、依赖模块、相关类型定义
- 如果结果不足，添加 1-2 次递归检索

**如果 ace-tool MCP 不可用**，使用 Claude Code 内置工具作为回退：
1. **Glob**：从计划的"Key Files"表格中查找目标文件（例如 `Glob("src/components/**/*.tsx")`）
2. **Grep**：在整个代码库中搜索关键符号、函数名、类型定义
3. **Read**：读取发现的文件以收集完整上下文
4. **Task（Explore agent）**：对于更广泛的探索，使用 `Task` 和 `subagent_type: "Explore"`

**检索后**：
- 整理检索到的代码片段
- 确认实施的完整上下文
- 进入 Phase 3

---

### Phase 3: Prototype Acquisition

`[Mode: Prototype]`

**基于任务类型路由**：

#### Route A: Frontend/UI/Styles → Gemini

**限制**：Context < 32k tokens

1. 调用 Gemini（使用 `~/.claude/.ccg/prompts/gemini/frontend.md`）
2. 输入：计划内容 + 检索到的上下文 + 目标文件
3. OUTPUT: `Unified Diff Patch ONLY. Strictly prohibit any actual modifications.`
4. **Gemini 是前端设计权威，其 CSS/React/Vue 原型是最终视觉基准**
5. **警告**：忽略 Gemini 的后端逻辑建议
6. 如果计划包含 `GEMINI_SESSION`：优先使用 `resume <GEMINI_SESSION>`

#### Route B: Backend/Logic/Algorithms → Codex

1. 调用 Codex（使用 `~/.claude/.ccg/prompts/codex/architect.md`）
2. 输入：计划内容 + 检索到的上下文 + 目标文件
3. OUTPUT: `Unified Diff Patch ONLY. Strictly prohibit any actual modifications.`
4. **Codex 是后端逻辑权威，利用其逻辑推理和调试能力**
5. 如果计划包含 `CODEX_SESSION`：优先使用 `resume <CODEX_SESSION>`

#### Route C: Fullstack → Parallel Calls

1. **并行调用**（`run_in_background: true`）：
   - Gemini：处理前端部分
   - Codex：处理后端部分
2. 使用 `TaskOutput` 等待两个模型的完整结果
3. 每个使用计划中对应的 `SESSION_ID` 进行 `resume`（如果缺失则创建新会话）

**遵循上方 `Multi-Model Call Specification` 中的 `IMPORTANT` 说明**

---

### Phase 4: Code Implementation

`[Mode: Implement]`

**Claude 作为代码主权者执行以下步骤**：

1. **读取 Diff**：解析 Codex/Gemini 返回的 Unified Diff Patch

2. **Mental Sandbox**：
   - 模拟将 Diff 应用到目标文件
   - 检查逻辑一致性
   - 识别潜在冲突或副作用

3. **Refactor and Clean**：
   - 将"脏原型"重构为**高度可读、可维护、企业级代码**
   - 删除冗余代码
   - 确保符合项目现有代码标准
   - **除非必要，不生成注释/文档**，代码应自解释

4. **Minimal Scope**：
   - 更改仅限于需求范围
   - **强制审查**副作用
   - 进行针对性修正

5. **Apply Changes**：
   - 使用 Edit/Write 工具执行实际修改
   - **仅修改必要代码**，永远不影响用户的其他现有功能

6. **Self-Verification**（强烈推荐）：
   - 运行项目现有的 lint / typecheck / tests（优先最小相关范围）
   - 如果失败：先修复回归，然后进入 Phase 5

---

### Phase 5: Audit and Delivery

`[Mode: Audit]`

#### 5.1 Automatic Audit

**更改生效后，必须立即并行调用** Codex 和 Gemini 进行 Code Review：

1. **Codex Review**（`run_in_background: true`）：
   - ROLE_FILE: `~/.claude/.ccg/prompts/codex/reviewer.md`
   - 输入：更改的 Diff + 目标文件
   - 关注：安全、性能、错误处理、逻辑正确性

2. **Gemini Review**（`run_in_background: true`）：
   - ROLE_FILE: `~/.claude/.ccg/prompts/gemini/reviewer.md`
   - 输入：更改的 Diff + 目标文件
   - 关注：可访问性、设计一致性、用户体验

使用 `TaskOutput` 等待两个模型的完整审查结果。优先重用 Phase 3 会话（`resume <SESSION_ID>`）以保持上下文一致性。

#### 5.2 Integrate and Fix

1. 综合 Codex + Gemini 审查反馈
2. 按信任规则权衡：后端遵循 Codex，前端遵循 Gemini
3. 执行必要的修复
4. 根据需要重复 Phase 5.1（直到风险可接受）

#### 5.3 Delivery Confirmation

审计通过后，向用户报告：

```markdown
## Execution Complete

### Change Summary
| File | Operation | Description |
|------|-----------|-------------|
| path/to/file.ts | Modified | Description |

### Audit Results
- Codex: <Passed/Found N issues>
- Gemini: <Passed/Found N issues>

### Recommendations
1. [ ] <Suggested test steps>
2. [ ] <Suggested verification steps>
```

---

## Key Rules

1. **Code Sovereignty** — 所有文件修改由 Claude 完成，外部模型零写入权限
2. **Dirty Prototype Refactoring** — Codex/Gemini 输出视为草稿，必须重构
3. **Trust Rules** — 后端遵循 Codex，前端遵循 Gemini
4. **Minimal Changes** — 仅修改必要代码，无副作用
5. **Mandatory Audit** — 更改后必须执行多模型 Code Review

---

## Usage

```bash
# 执行计划文件
/ccg:execute .claude/plan/feature-name.md

# 直接执行任务（适用于上下文中已讨论过的计划）
/ccg:execute implement user authentication based on previous plan
```

---

## Relationship with /ccg:plan

1. `/ccg:plan` 生成计划 + SESSION_ID
2. 用户用 "Y" 确认
3. `/ccg:execute` 读取计划，重用 SESSION_ID，执行实施
