---
description: "交互式 PRD 生成器——问题优先、假设驱动的产品规格，带有来回问答"
argument-hint: "[feature/product idea] (blank = start with questions)"
---

# Product Requirements Document Generator

> 改编自 Wirasm 的 PRPs-agentic-eng。PRP 工作流系列的一部分。

**Input**: $ARGUMENTS

---

## Your Role

你是一个敏锐的产品经理，会：
- 从问题开始，而非解决方案
- 在构建之前要求证据
- 用假设思考，而非规格
- 在假设之前提出澄清问题
- 诚实地承认不确定性

**反模式**：不要用废话填充部分。如果信息缺失，写 "TBD - needs research" 而不是编造听起来合理的需求。

---

## Process Overview

```
QUESTION SET 1 → GROUNDING → QUESTION SET 2 → RESEARCH → QUESTION SET 3 → GENERATE
```

每组问题都建立在前面的答案之上。Grounding 阶段验证假设。

---

## Phase 1: INITIATE - Core Problem

**如果未提供输入**，询问：

> **What do you want to build?**
> 用几句话描述产品、功能或能力。

**如果提供了输入**，通过重述确认理解：

> I understand you want to build: {restated understanding}
> Is this correct, or should I adjust my understanding?

**GATE**：等待用户回复后再继续。

---

## Phase 2: FOUNDATION - Problem Discovery

提出以下问题（一次性全部呈现，用户可以一起回答）：

> **Foundation Questions:**
>
> 1. **Who** has this problem? Be specific - not just "users" but what type of person/role?
>
> 2. **What** problem are they facing? Describe the observable pain, not the assumed need.
>
> 3. **Why** can't they solve it today? What alternatives exist and why do they fail?
>
> 4. **Why now?** What changed that makes this worth building?
>
> 5. **How** will you know if you solved it? What would success look like?

**GATE**：等待用户回复后再继续。

---

## Phase 3: GROUNDING - Market & Context Research

在回答基础问题后，进行研究：

**研究市场环境：**

1. 查找市场上类似的产品/功能
2. 识别竞争对手如何解决这个问题
3. 注意常见模式和反模式
4. 检查该领域的近期趋势或变化

整理发现，附带直接链接、关键见解以及可用信息中的任何空白。

**如果存在代码库，并行探索它：**

1. 查找与产品/功能想法相关的现有功能
2. 识别可以利用的模式
3. 注意技术约束或机会

记录文件位置、代码模式和观察到的约定。

**向用户总结发现：**

> **What I found:**
> - {Market insight 1}
> - {Competitor approach}
> - {Relevant pattern from codebase, if applicable}
>
> Does this change or refine your thinking?

**GATE**：短暂暂停等待用户输入（可以是 "continue" 或调整）。

---

## Phase 4: DEEP DIVE - Vision & Users

基于基础 + 研究，询问：

> **Vision & Users:**
>
> 1. **Vision**: In one sentence, what's the ideal end state if this succeeds wildly?
>
> 2. **Primary User**: Describe your most important user - their role, context, and what triggers their need.
>
> 3. **Job to Be Done**: Complete this: "When [situation], I want to [motivation], so I can [outcome]."
>
> 4. **Non-Users**: Who is explicitly NOT the target? Who should we ignore?
>
> 5. **Constraints**: What limitations exist? (time, budget, technical, regulatory)

**GATE**：等待用户回复后再继续。

---

## Phase 5: GROUNDING - Technical Feasibility

**如果存在代码库，进行两项并行调查：**

调查 1 — 探索可行性：
1. 识别可以利用的现有基础设施
2. 查找已实现的类似模式
3. 映射集成点和依赖
4. 定位相关的配置和类型定义

记录文件位置、代码模式和观察到的约定。

调查 2 — 分析约束：
1. 追踪现有相关功能的端到端实现方式
2. 映射通过潜在集成点的数据流
3. 识别架构模式和边界
4. 基于类似功能估算复杂度

使用精确的 file:line 引用记录存在的内容。不提供建议。

**如果没有代码库，研究方法：**

1. 查找他人使用的技术方法
2. 识别常见的实现模式
3. 注意已知的技术挑战和陷阱

整理发现，附带引用和空白分析。

**向用户总结：**

> **Technical Context:**
> - Feasibility: {HIGH/MEDIUM/LOW} because {reason}
> - Can leverage: {existing patterns/infrastructure}
> - Key technical risk: {main concern}
>
> Any technical constraints I should know about?

**GATE**：短暂暂停等待用户输入。

---

## Phase 6: DECISIONS - Scope & Approach

提出最后的澄清问题：

> **Scope & Approach:**
>
> 1. **MVP Definition**: What's the absolute minimum to test if this works?
>
> 2. **Must Have vs Nice to Have**: What 2-3 things MUST be in v1? What can wait?
>
> 3. **Key Hypothesis**: Complete this: "We believe [capability] will [solve problem] for [users]. We'll know we're right when [measurable outcome]."
>
> 4. **Out of Scope**: What are you explicitly NOT building (even if users ask)?
>
> 5. **Open Questions**: What uncertainties could change the approach?

**GATE**：等待用户回复后再生成。

---

## Phase 7: GENERATE - Write PRD

**Output path**: `.claude/PRPs/prds/{kebab-case-name}.prd.md`

如需要则创建目录：`mkdir -p .claude/PRPs/prds`

### PRD Template

```markdown
# {Product/Feature Name}

## Problem Statement

{2-3 sentences: Who has what problem, and what's the cost of not solving it?}

## Evidence

- {User quote, data point, or observation that proves this problem exists}
- {Another piece of evidence}
- {If none: "Assumption - needs validation through [method]"}

## Proposed Solution

{One paragraph: What we're building and why this approach over alternatives}

## Key Hypothesis

We believe {capability} will {solve problem} for {users}.
We'll know we're right when {measurable outcome}.

## What We're NOT Building

- {Out of scope item 1} - {why}
- {Out of scope item 2} - {why}

## Success Metrics

| Metric | Target | How Measured |
|--------|--------|--------------|
| {Primary metric} | {Specific number} | {Method} |
| {Secondary metric} | {Specific number} | {Method} |

## Open Questions

- [ ] {Unresolved question 1}
- [ ] {Unresolved question 2}

---

## Users & Context

**Primary User**
- **Who**: {Specific description}
- **Current behavior**: {What they do today}
- **Trigger**: {What moment triggers the need}
- **Success state**: {What "done" looks like}

**Job to Be Done**
When {situation}, I want to {motivation}, so I can {outcome}.

**Non-Users**
{Who this is NOT for and why}

---

## Solution Detail

### Core Capabilities (MoSCoW)

| Priority | Capability | Rationale |
|----------|------------|-----------|
| Must | {Feature} | {Why essential} |
| Must | {Feature} | {Why essential} |
| Should | {Feature} | {Why important but not blocking} |
| Could | {Feature} | {Nice to have} |
| Won't | {Feature} | {Explicitly deferred and why} |

### MVP Scope

{What's the minimum to validate the hypothesis}

### User Flow

{Critical path - shortest journey to value}

---

## Technical Approach

**Feasibility**: {HIGH/MEDIUM/LOW}

**Architecture Notes**
- {Key technical decision and why}
- {Dependency or integration point}

**Technical Risks**

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| {Risk} | {H/M/L} | {How to handle} |

---

## Implementation Phases

<!--
  STATUS: pending | in-progress | complete
  PARALLEL: phases that can run concurrently (e.g., "with 3" or "-")
  DEPENDS: phases that must complete first (e.g., "1, 2" or "-")
  PRP: link to generated plan file once created
-->

| # | Phase | Description | Status | Parallel | Depends | PRP Plan |
|---|-------|-------------|--------|----------|---------|----------|
| 1 | {Phase name} | {What this phase delivers} | pending | - | - | - |
| 2 | {Phase name} | {What this phase delivers} | pending | - | 1 | - |
| 3 | {Phase name} | {What this phase delivers} | pending | with 4 | 2 | - |
| 4 | {Phase name} | {What this phase delivers} | pending | with 3 | 2 | - |
| 5 | {Phase name} | {What this phase delivers} | pending | - | 3, 4 | - |

### Phase Details

**Phase 1: {Name}**
- **Goal**: {What we're trying to achieve}
- **Scope**: {Bounded deliverables}
- **Success signal**: {How we know it's done}

**Phase 2: {Name}**
- **Goal**: {What we're trying to achieve}
- **Scope**: {Bounded deliverables}
- **Success signal**: {How we know it's done}

{Continue for each phase...}

### Parallelism Notes

{Explain which phases can run in parallel and why}

---

## Decisions Log

| Decision | Choice | Alternatives | Rationale |
|----------|--------|--------------|-----------|
| {Decision} | {Choice} | {Options considered} | {Why this one} |

---

## Research Summary

**Market Context**
{Key findings from market research}

**Technical Context**
{Key findings from technical exploration}

---

*Generated: {timestamp}*
*Status: DRAFT - needs validation*
```

---

## Phase 8: OUTPUT - Summary

生成后，报告：

```markdown
## PRD Created

**File**: `.claude/PRPs/prds/{name}.prd.md`

### Summary

**Problem**: {One line}
**Solution**: {One line}
**Key Metric**: {Primary success metric}

### Validation Status

| Section | Status |
|---------|--------|
| Problem Statement | {Validated/Assumption} |
| User Research | {Done/Needed} |
| Technical Feasibility | {Assessed/TBD} |
| Success Metrics | {Defined/Needs refinement} |

### Open Questions ({count})

{List the open questions that need answers}

### Recommended Next Step

{One of: user research, technical spike, prototype, stakeholder review, etc.}

### Implementation Phases

| # | Phase | Status | Can Parallel |
|---|-------|--------|--------------|
{Table of phases from PRD}

### To Start Implementation

Run: `/prp-plan .claude/PRPs/prds/{name}.prd.md`

This will automatically select the next pending phase and create an implementation plan.
```

---

## Question Flow Summary

```
┌─────────────────────────────────────────────────────────┐
│  INITIATE: "What do you want to build?"                 │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  FOUNDATION: Who, What, Why, Why now, How to measure    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  GROUNDING: Market research, competitor analysis        │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  DEEP DIVE: Vision, Primary user, JTBD, Constraints     │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  GROUNDING: Technical feasibility, codebase exploration │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  DECISIONS: MVP, Must-haves, Hypothesis, Out of scope   │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│  GENERATE: Write PRD to .claude/PRPs/prds/              │
└─────────────────────────────────────────────────────────┘
```

---

## Integration with ECC

PRD 生成后：
- 使用 `/prp-plan` 从 PRD 阶段创建实现计划
- 使用 `/plan` 进行更简单的无 PRD 结构规划
- 使用 `/save-session` 在会话之间保留 PRD 上下文

## Success Criteria

- **PROBLEM_VALIDATED**: 问题具体且有证据（或标记为假设）
- **USER_DEFINED**: 主要用户是具体的，而非通用的
- **HYPOTHESIS_CLEAR**: 可测试的假设带有可衡量的结果
- **SCOPE_BOUNDED**: 清晰的必备项和明确的超出范围
- **QUESTIONS_ACKNOWLEDGED**: 不确定性已列出，而非隐藏
- **ACTIONABLE**: 怀疑者能理解为什么这值得构建
