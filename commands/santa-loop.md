---
description: 对抗性双审收敛循环——两个独立的模型审查者都必须在代码发布前批准。
---

# Santa Loop

使用 santa-method skill 的对抗性双审收敛循环。两个独立的审查者——不同的模型、无共享上下文——必须都返回 NICE 后代码才能发布。

## Purpose

对当前任务输出运行两个独立的审查者（Claude Opus + 外部模型）。两者都必须返回 NICE 后才能推送代码。如果任一返回 NAUGHTY，修复所有标记的问题，提交，并重新运行新的审查者——最多 3 轮。

## Usage

```
/santa-loop [file-or-glob | description]
```

## Workflow

### Step 1: Identify What to Review

从 `$ARGUMENTS` 确定范围，或回退到未提交的变更：

```bash
git diff --name-only HEAD
```

读取所有变更的文件以构建完整的审查上下文。如果 `$ARGUMENTS` 指定了路径、文件或描述，则使用该范围。

### Step 2: Build the Rubric

构建适合被审查文件类型的评分标准。每个标准必须有客观的 PASS/FAIL 条件。至少包含：

| Criterion | Pass Condition |
|-----------|---------------|
| Correctness | 逻辑正确，无 bug，处理边界情况 |
| Security | 无 secrets、注入、XSS 或 OWASP Top 10 问题 |
| Error handling | 显式处理错误，无静默吞掉 |
| Completeness | 所有需求已解决，无遗漏情况 |
| Internal consistency | 文件或章节之间无矛盾 |
| No regressions | 变更不会破坏现有行为 |

根据文件类型添加特定领域的标准（例如 TS 的类型安全、Rust 的内存安全、SQL 的迁移安全）。

### Step 3: Dual Independent Review

使用 Agent 工具**并行**启动两个审查者（在单条消息中同时执行以并发运行）。两者都必须完成后才能进入裁决门。

每个审查者将每个评分标准评估为 PASS 或 FAIL，然后返回结构化的 JSON：

```json
{
  "verdict": "PASS" | "FAIL",
  "checks": [
    {"criterion": "...", "result": "PASS|FAIL", "detail": "..."}
  ],
  "critical_issues": ["..."],
  "suggestions": ["..."]
}
```

裁决门（Step 4）将这些映射为 NICE/NAUGHTY：都 PASS → NICE，任一 FAIL → NAUGHTY。

#### Reviewer A: Claude Agent (always runs)

启动一个 Agent（subagent_type: `code-reviewer`，model: `opus`），附带完整评分标准 + 所有被审查文件。提示必须包含：
- 完整的评分标准
- 所有被审查文件的内容
- "你是一个独立的质量审查者。你还没有看到任何其他审查。你的工作是发现问题，而不是批准。"
- 返回上述结构化的 JSON 裁决

#### Reviewer B: External Model (Claude fallback only if no external CLI installed)

首先，检测哪些 CLI 可用：
```bash
command -v codex >/dev/null 2>&1 && echo "codex" || true
command -v gemini >/dev/null 2>&1 && echo "gemini" || true
```

构建审查者提示（与审查者 A 相同的评分标准和指令）并写入唯一的临时文件：
```bash
PROMPT_FILE=$(mktemp /tmp/santa-reviewer-b-XXXXXX.txt)
cat > "$PROMPT_FILE" << 'EOF'
... full rubric + file contents + reviewer instructions ...
EOF
```

使用第一个可用的 CLI：

**Codex CLI**（如果已安装）
```bash
codex exec --sandbox read-only -m gpt-5.4 -C "$(pwd)" - < "$PROMPT_FILE"
rm -f "$PROMPT_FILE"
```

**Gemini CLI**（如果已安装且 codex 未安装）
```bash
gemini -p "$(cat "$PROMPT_FILE")" -m gemini-2.5-pro
rm -f "$PROMPT_FILE"
```

**Claude Agent fallback**（仅当 `codex` 和 `gemini` 都未安装时）
启动第二个 Claude Agent（subagent_type: `code-reviewer`，model: `opus`）。记录警告：两个审查者共享相同的模型系列——未实现真正的模型多样性，但仍强制执行上下文隔离。

在所有情况下，审查者必须返回与审查者 A 相同的结构化 JSON 裁决。

### Step 4: Verdict Gate

- **Both PASS** → **NICE** — 进入 Step 6（推送）
- **Either FAIL** → **NAUGHTY** — 合并两个审查者的所有关键问题，去重，进入 Step 5

### Step 5: Fix Cycle (NAUGHTY path)

1. 显示两个审查者的所有关键问题
2. 修复每个标记的问题——只修改被标记的内容，不做附带重构
3. 在单次提交中提交所有修复：
   ```
   fix: address santa-loop review findings (round N)
   ```
4. 使用**新的审查者**重新运行 Step 3（不记得之前的轮次）
5. 重复直到两者都返回 PASS

**最多 3 次迭代。** 如果 3 轮后仍然是 NAUGHTY，停止并呈现剩余问题：

```
SANTA LOOP ESCALATION (exceeded 3 iterations)

Remaining issues after 3 rounds:
- [list all unresolved critical issues from both reviewers]

Manual review required before proceeding.
```

不要推送。

### Step 6: Push (NICE path)

当两个审查者都返回 PASS 时：

```bash
git push -u origin HEAD
```

### Step 7: Final Report

打印输出报告（见下方 Output 部分）。

## Output

```
SANTA VERDICT: [NICE / NAUGHTY (escalated)]

Reviewer A (Claude Opus):   [PASS/FAIL]
Reviewer B ([model used]):  [PASS/FAIL]

Agreement:
  Both flagged:      [issues caught by both]
  Reviewer A only:   [issues only A caught]
  Reviewer B only:   [issues only B caught]

Iterations: [N]/3
Result:     [PUSHED / ESCALATED TO USER]
```

## Notes

- 审查者 A（Claude Opus）始终运行——无论工具如何都保证至少有一个强大的审查者。
- 模型多样性是审查者 B 的目标。GPT-5.4 或 Gemini 2.5 Pro 提供真正的独立性——不同的训练数据、不同的偏见、不同的盲点。Claude-only 回退仍然通过上下文隔离提供价值，但失去了模型多样性。
- 使用最强的可用模型：审查者 A 使用 Opus，审查者 B 使用 GPT-5.4 或 Gemini 2.5 Pro。
- 外部审查者使用 `--sandbox read-only`（Codex）运行，以防止审查期间仓库被修改。
- 每轮使用新的审查者可以防止之前发现的锚定偏见。
- 评分标准是最重要的输入。如果审查者敷衍通过或标记主观风格问题，请收紧它。
- NAUGHTY 轮次会发生提交，因此即使循环被中断，修复也会被保留。
- 仅在 NICE 后推送——永远不要在循环中间推送。
