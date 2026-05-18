---
description: "生成精简的、以问题为核心的 PRD，并移交给 /plan 进行实施规划。"
argument-hint: "[product/feature idea] (留空 = 开始提问)"
---

# PRD Command

生成**产品需求文档** — SDLC 的需求阶段工件。捕获对成功*必须*为真的内容以及*为什么*，在*如何*之前停止。实施分解委托给 `/plan`。

**Input**: `$ARGUMENTS`

## Scope of this command

| 此命令做 | 此命令不做 |
|---|---|
| 框定问题和用户 | 设计架构 |
| 捕获成功标准和范围 | 选择文件或编写模式 |
| 列出未决问题和风险 | 枚举实施任务 |
| 写入 `.claude/prds/{name}.prd.md` | 生成实施计划 — 那是 `/plan` 的工作 |

如果你发现自己在写实施细节，停止并删除它。它属于 `/plan`。

**反废话规则**：当信息缺失时，写 `TBD — needs validation via {method}`。永远不要编造听起来合理的需求。

## Workflow

四个阶段。每个阶段是一个单独的闸门 — 提问，等待用户，然后继续。没有嵌套循环，没有并行研究仪式。

### Phase 1 — FRAME

如果 `$ARGUMENTS` 为空，询问：

> 你想构建什么？一到两句话。

如果已提供，用一句话重述并询问：

> 我理解：*{restated}*。正确，还是我应该调整？

然后在一组中询问框定问题：

> 1. **Who** 有这个问题？（具体角色或细分）
> 2. **What** 是可观察到的痛苦？（描述行为，而不是假设的需求）
> 3. **Why** 他们不能用现有的东西解决它？
> 4. **Why now?** — 什么变化使这值得做？

等待用户。没有答案（或明确的 "skip"）不要继续。

### Phase 2 — GROUND

请求证据。这是最短的阶段，也是最重要的：

> 你有什么证据证明这个问题是真实的并且值得解决？（用户引用、支持工单、指标、观察到的行为、失败的变通方法 — 任何具体的东西）

如果用户没有，将 PRD 的 Evidence 部分记录为 `Assumption — needs validation via {user research | analytics | prototype}`。这使 PRD 保持诚实。

### Phase 3 — DECIDE

范围和假设在一组中：

> 1. **Hypothesis** — 完整：*我们相信 **{capability}** 将为 **{users}** **{solve problem}**。当我们看到 **{measurable outcome}** 时，我们就知道我们是对的。*
> 2. **MVP** — 测试假设所需的最小值？
> 3. **Out of scope** — 你明确**不**构建什么（即使用户要求）？
> 4. **Open questions** — 可能改变方法的不确定性？

等待响应。

### Phase 4 — GENERATE & HAND OFF

创建目录（如果需要），写入 PRD，并报告。

```bash
mkdir -p .claude/prds
```

**Output path**: `.claude/prds/{kebab-case-name}.prd.md`

#### PRD Template

```markdown
# {Product / Feature Name}

## Problem
{2–3 sentences: who has what problem, and what's the cost of leaving it unsolved?}

## Evidence
- {User quote, data point, or observation}
- {OR: "Assumption — needs validation via {method}"}

## Users
- **Primary**: {role, context, what triggers the need}
- **Not for**: {who this explicitly excludes}

## Hypothesis
We believe **{capability}** will **{solve problem}** for **{users}**.
We'll know we're right when **{measurable outcome}**.

## Success Metrics
| Metric | Target | How measured |
|---|---|---|
| {primary} | {number} | {method} |

## Scope
**MVP** — {the minimum to test the hypothesis}

**Out of scope**
- {item} — {why deferred}

## Delivery Milestones
<!-- Business outcomes, not engineering tasks. /plan turns each into a plan. -->
<!-- Status: pending | in-progress | complete -->

| # | Milestone | Outcome | Status | Plan |
|---|---|---|---|---|
| 1 | {name} | {user-visible change} | pending | — |
| 2 | {name} | {user-visible change} | pending | — |

## Open Questions
- [ ] {question that could change scope or approach}

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|

---
*Status: DRAFT — requirements only. Implementation planning pending via /plan.*
```

#### Report to user

```
PRD created: .claude/prds/{name}.prd.md

Problem:    {one line}
Hypothesis: {one line}
MVP:        {one line}

Validation status:
  Problem  {validated | assumption}
  Users    {concrete | generic — refine}
  Metrics  {defined | TBD}

Open questions: {count}

Next step: /plan .claude/prds/{name}.prd.md
  → /plan will pick the next pending milestone and produce an implementation plan.
```

## Integration

- `/plan <prd-path>` — 消费 PRD 并为下一个待处理里程碑生成实施计划。
- `tdd-workflow` skill — 以 test-first 实施计划。
- `/pr` — 打开引用 PRD 和计划的 PR。

## Success criteria

- **PROBLEM_CLEAR**: 问题具体且有证据（或标记为假设）。
- **USER_CONCRETE**: 主要用户是具体角色，不是 "users"。
- **HYPOTHESIS_TESTABLE**: 包含可衡量的结果。
- **SCOPE_BOUNDED**: 明确的 MVP 和明确的超出范围。
- **NO_IMPLEMENTATION_DETAIL**: 文件路径、库或任务分解不存在 — 如果出现了，将它们移到 `/plan` 步骤。
