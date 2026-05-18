---
description: 创建多模型实施计划，不修改生产代码。
---

# Plan - 多模型协作规划

多模型协作规划 - 上下文检索 + 双模型分析 → 生成逐步实施计划。

$ARGUMENTS

---

## Core Protocols

- **Language Protocol**：与工具/模型交互时使用**英语**，用用户的语言与用户沟通
- **Mandatory Parallel**：Codex/Gemini 调用必须使用 `run_in_background: true`（包括单模型调用，以避免阻塞主线程）
- **Code Sovereignty**：外部模型**零文件系统写入权限**，所有修改由 Claude 完成
- **Stop-Loss Mechanism**：在当前阶段输出验证之前不要进入下一阶段
- **Planning Only**：此命令允许读取上下文和写入 `.claude/plan/*` 计划文件，但**绝不修改生产代码**

---

## Multi-Model Call Specification

**调用语法**（并行：使用 `run_in_background: true`）：

```
Bash({
  command: "~/.claude/bin/codeagent-wrapper {{LITE_MODE_FLAG}}--backend <codex|gemini> {{GEMINI_MODEL_FLAG}}- \"$PWD\" <<'EOF'
ROLE_FILE: <role prompt path>
<TASK>
Requirement: <enhanced requirement>
Context: <retrieved project context>
</TASK>
OUTPUT: Step-by-step implementation plan with pseudo-code. DO NOT modify any files.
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

**Session Reuse**：每次调用返回 `SESSION_ID: xxx`（通常由 wrapper 输出），**必须保存**供后续 `/ccg:execute` 使用。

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

**Planning Task**: $ARGUMENTS

### Phase 1: Full Context Retrieval

`[Mode: Research]`

#### 1.1 Prompt Enhancement（必须首先执行）

**如果 ace-tool MCP 可用**，调用 `mcp__ace-tool__enhance_prompt` tool：

```
mcp__ace-tool__enhance_prompt({
  prompt: "$ARGUMENTS",
  conversation_history: "<last 5-10 conversation turns>",
  project_root_path: "$PWD"
})
```

等待增强后的 prompt，**用增强结果替换原始 $ARGUMENTS** 用于所有后续阶段。

**如果 ace-tool MCP 不可用**：跳过此步骤并在所有后续阶段按原样使用原始 `$ARGUMENTS`。

#### 1.2 Context Retrieval

**如果 ace-tool MCP 可用**，调用 `mcp__ace-tool__search_context` tool：

```
mcp__ace-tool__search_context({
  query: "<semantic query based on enhanced requirement>",
  project_root_path: "$PWD"
})
```

- 使用自然语言构建语义查询（Where/What/How）
- **绝不基于假设回答**

**如果 ace-tool MCP 不可用**，使用 Claude Code 内置工具作为回退：
1. **Glob**：按模式查找相关文件（例如 `Glob("**/*.ts")`、`Glob("src/**/*.py")`）
2. **Grep**：搜索关键符号、函数名、类定义（例如 `Grep("className|functionName")`）
3. **Read**：读取发现的文件以收集完整上下文
4. **Task（Explore agent）**：对于更深入的探索，使用 `Task` 和 `subagent_type: "Explore"` 在整个代码库中搜索

#### 1.3 Completeness Check

- 必须获取相关类、函数、变量的**完整定义和签名**
- 如果上下文不足，触发**递归检索**
- 优先输出：入口文件 + 行号 + 关键符号名；仅在需要消除歧义时添加最少代码片段

#### 1.4 Requirement Alignment

- 如果需求仍有歧义，**必须**输出引导性问题给用户
- 直到需求边界清晰（无遗漏，无冗余）

### Phase 2: Multi-Model Collaborative Analysis

`[Mode: Analysis]`

#### 2.1 Distribute Inputs

**并行调用** Codex 和 Gemini（`run_in_background: true`）：

将**原始需求**（不带预设意见）分发给两个模型：

1. **Codex 后端分析**：
   - ROLE_FILE: `~/.claude/.ccg/prompts/codex/analyzer.md`
   - 关注：技术可行性、架构影响、性能考虑、潜在风险
   - OUTPUT: 多视角解决方案 + 利弊分析

2. **Gemini 前端分析**：
   - ROLE_FILE: `~/.claude/.ccg/prompts/gemini/analyzer.md`
   - 关注：UI/UX 影响、用户体验、视觉设计
   - OUTPUT: 多视角解决方案 + 利弊分析

使用 `TaskOutput` 等待两个模型的完整结果。**保存 SESSION_ID**（`CODEX_SESSION` 和 `GEMINI_SESSION`）。

#### 2.2 Cross-Validation

综合各方观点并迭代优化：

1. **识别共识**（强信号）
2. **识别分歧**（需要权衡）
3. **互补优势**：后端逻辑遵循 Codex，前端设计遵循 Gemini
4. **逻辑推理**：消除解决方案中的逻辑漏洞

#### 2.3（可选但推荐）双模型计划草稿

为减少 Claude 综合计划中遗漏的风险，可以并行让两个模型输出"计划草稿"（仍然**不允许**修改文件）：

1. **Codex 计划草稿**（后端权威）：
   - ROLE_FILE: `~/.claude/.ccg/prompts/codex/architect.md`
   - OUTPUT: 逐步计划 + 伪代码（关注：数据流/边界情况/错误处理/测试策略）

2. **Gemini 计划草稿**（前端权威）：
   - ROLE_FILE: `~/.claude/.ccg/prompts/gemini/architect.md`
   - OUTPUT: 逐步计划 + 伪代码（关注：信息架构/交互/可访问性/视觉一致性）

使用 `TaskOutput` 等待两个模型的完整结果，记录他们建议中的关键差异。

#### 2.4 Generate Implementation Plan (Claude Final Version)

综合两个分析，生成**逐步实施计划**：

```markdown
## Implementation Plan: <Task Name>

### Task Type
- [ ] Frontend (→ Gemini)
- [ ] Backend (→ Codex)
- [ ] Fullstack (→ Parallel)

### Technical Solution
<Optimal solution synthesized from Codex + Gemini analysis>

### Implementation Steps
1. <Step 1> - Expected deliverable
2. <Step 2> - Expected deliverable
...

### Key Files
| File | Operation | Description |
|------|-----------|-------------|
| path/to/file.ts:L10-L50 | Modify | Description |

### Risks and Mitigation
| Risk | Mitigation |
|------|------------|

### SESSION_ID (for /ccg:execute use)
- CODEX_SESSION: <session_id>
- GEMINI_SESSION: <session_id>
```

### Phase 2 End: Plan Delivery (Not Execution)

**`/ccg:plan` 的职责到此结束，必须执行以下操作**：

1. 向用户展示完整的实施计划（包括伪代码）
2. 将计划保存到 `.claude/plan/<feature-name>.md`（从需求中提取功能名称，例如 `user-auth`、`payment-module`）
3. 以**粗体文本**输出提示（必须使用实际保存的文件路径）：

---
**Plan generated and saved to `.claude/plan/actual-feature-name.md`**

**Please review the plan above. You can:**
- **Modify plan**: Tell me what needs adjustment, I'll update the plan
- **Execute plan**: Copy the following command to a new session

```
/ccg:execute .claude/plan/actual-feature-name.md
```
---

**NOTE**：上面的 `actual-feature-name.md` 必须替换为实际保存的文件名！

4. **立即终止当前响应**（到此停止。不再有 tool 调用。）

**绝对禁止**：
- 询问用户 "Y/N" 然后自动执行（执行是 `/ccg:execute` 的职责）
- 对生产代码的任何写入操作
- 自动调用 `/ccg:execute` 或任何实施操作
- 在用户未明确要求修改时继续触发模型调用

---

## Plan Saving

规划完成后，将计划保存到：

- **首次规划**：`.claude/plan/<feature-name>.md`
- **迭代版本**：`.claude/plan/<feature-name>-v2.md`、`.claude/plan/<feature-name>-v3.md`...

计划文件写入应在向用户展示计划之前完成。

---

## Plan Modification Flow

如果用户请求修改计划：

1. 根据用户反馈调整计划内容
2. 更新 `.claude/plan/<feature-name>.md` 文件
3. 重新展示修改后的计划
4. 提示用户再次审查或执行

---

## Next Steps

用户批准后，**手动**执行：

```bash
/ccg:execute .claude/plan/<feature-name>.md
```

---

## Key Rules

1. **仅规划，不实施** — 此命令不执行任何代码更改
2. **无 Y/N 提示** — 仅展示计划，让用户决定下一步
3. **信任规则** — 后端遵循 Codex，前端遵循 Gemini
4. 外部模型**零文件系统写入权限**
5. **SESSION_ID 交接** — 计划末尾必须包含 `CODEX_SESSION` / `GEMINI_SESSION`（供 `/ccg:execute resume <SESSION_ID>` 使用）
