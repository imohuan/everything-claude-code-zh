---
name: product-capability
description: Translate PRD intent, roadmap asks, or product discussions into an implementation-ready capability plan that exposes constraints, invariants, interfaces, and unresolved decisions before multi-service work starts. Use when the user needs an ECC-native PRD-to-SRS lane instead of vague planning prose.
---

# Product Capability

此技能将产品意图转化为明确的工程约束。

当差距不是"我们应该构建什么？"而是"在实现开始之前必须确切什么是真的？"时使用它。

## 何时使用

- 存在 PRD、路线图项、讨论或创始人笔记，但实现约束仍然是隐式的
- 功能跨越多个服务、repo 或团队，在编码之前需要能力契约
- 产品意图清晰，但架构、数据、生命周期或策略影响仍然模糊
- 高级工程师在审查期间不断重述相同的隐藏假设
- 你需要一个可以在 harness 和会话间存活的可重用工件

## 规范工件

如果 repo 有持久的产品上下文文件，如 `PRODUCT.md`、`docs/product/` 或程序规范目录，在那里更新它。

如果尚不存在能力清单，使用以下模板创建一个：

- `docs/examples/product-capability-template.md`

目标不是创建另一个计划堆栈。目标是使隐藏的能力约束持久且可重用。

## 不可协商的规则

- 不要发明产品真相。明确标记未解决的问题。
- 将用户可见的承诺与实现细节分开。
- 指出什么是固定策略、什么是架构偏好、什么仍然开放。
- 如果请求与现有 repo 约束冲突，清楚地说出来，而不是掩饰它。
- 优先使用一个可重用的能力工件，而不是分散的临时笔记。

## 输入

只读取需要的内容：

1. 产品意图
   - issue、讨论、PRD、路线图笔记、创始人消息
2. 当前架构
   - 相关 repo 文档、契约、模式、路由、现有工作流
3. 现有能力上下文
   - `PRODUCT.md`、设计文档、RFC、迁移笔记、运营模型文档
4. 交付约束
   - 认证、计费、合规、推出、向后兼容、性能、审查策略

## 核心工作流

### 1. 重述能力

将请求压缩为一个精确的陈述：

- 用户或操作员是谁
- 此功能发布后存在什么新能力
- 什么结果因此改变

如果这个陈述很弱，实现将会偏离。

### 2. 解析能力约束

提取实现前必须成立的约束：

- 业务规则
- 范围边界
- 不变量
- 信任边界
- 数据所有权
- 生命周期转换
- 推出/迁移要求
- 失败和恢复期望

这些通常只存在于高级工程师记忆中的东西。

### 3. 定义实现面契约

生成 SRS 风格的能力计划，包括：

- 能力摘要
- 明确的非目标
- 参与者和表面
- 所需状态和转换
- 接口/输入/输出
- 数据模型影响
- 安全/计费/策略约束
- 可观察性和操作员要求
- 阻塞实现的开放问题

### 4. 转化为执行

以确切的手递结束：

- 准备好直接实现
- 需要先进行架构审查
- 需要先进行产品澄清

如果有用，指向下一个 ECC 原生通道：

- `project-flow-ops`
- `workspace-surface-audit`
- `api-connector-builder`
- `dashboard-builder`
- `tdd-workflow`
- `verification-loop`

## 输出格式

按以下顺序返回结果：

```text
CAPABILITY
- one-paragraph restatement

CONSTRAINTS
- fixed rules, invariants, and boundaries

IMPLEMENTATION CONTRACT
- actors
- surfaces
- states and transitions
- interface/data implications

NON-GOALS
- what this lane explicitly does not own

OPEN QUESTIONS
- blockers or product decisions still required

HANDOFF
- what should happen next and which ECC lane should take it
```

## 好的结果

- 产品意图现在足够具体，可以在 PR 中间不重新发现隐藏约束的情况下实现。
- 工程审查有一个持久的工件，而不是依赖记忆或 Slack 上下文。
- 生成的计划可在 Claude Code、Codex、Cursor、OpenCode 和 ECC 2.0 计划表面间重用。
